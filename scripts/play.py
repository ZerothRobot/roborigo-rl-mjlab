"""Script to play RL agent with RSL-RL."""

import inspect
import os
import sys
import threading
import traceback
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import TYPE_CHECKING, Literal

import torch
import tyro
import viser

from mjlab.envs import ManagerBasedRlEnv
from mjlab.rl import MjlabOnPolicyRunner, RslRlVecEnvWrapper
from mjlab.tasks.registry import list_tasks, load_env_cfg, load_rl_cfg, load_runner_cls
from mjlab.tasks.tracking.mdp import MotionCommandCfg
from mjlab.utils.os import get_wandb_checkpoint_path
from mjlab.utils.torch import configure_torch_backends
from mjlab.utils.wrappers import VideoRecorder
from mjlab.viewer import NativeMujocoViewer, ViserPlayViewer

if TYPE_CHECKING:
  from roborigo_rl_mjlab.baselines import Baseline


def load_checkpoint_into_runner(runner, resume_path: Path, device: str) -> None:
  """Load actor weights from ``resume_path`` into ``runner``.

  The bundled AMP runner follows the upstream rsl_rl API and exposes
  ``load(path, load_optimizer=True)``.  The regular mjlab runner exposes
  the newer ``load_cfg/strict/map_location`` API used below.  Keep play
  compatible with both runner implementations instead of passing the
  regular-runner kwargs to AMP's loader.
  """
  load_params = inspect.signature(runner.load).parameters
  if "load_cfg" in load_params:
    runner.load(
      str(resume_path), load_cfg={"actor": True}, strict=True, map_location=device
    )
  else:
    runner.load(str(resume_path), load_optimizer=False)


class SwitchablePolicy:
  """Policy callable whose checkpoint can be hot-swapped at runtime.

  The Viser baseline switcher reloads weights through :meth:`reload`.  The
  swap is triggered as a viewer action and therefore runs on the viewer's
  main-loop thread, never overlapping a sim step; the lock additionally
  makes direct reloads from other threads safe.
  """

  def __init__(self, runner, device: str):
    self._runner = runner
    self._device = device
    self._lock = threading.Lock()
    self._impl = runner.get_inference_policy(device=device)

  def __call__(self, obs) -> torch.Tensor:
    with self._lock:
      return self._impl(obs)

  def reload(self, resume_path: Path) -> None:
    """Load ``resume_path`` into the runner and swap the inference callable."""
    load_checkpoint_into_runner(self._runner, resume_path, self._device)
    impl = self._runner.get_inference_policy(device=self._device)
    with self._lock:
      self._impl = impl


class DefaultViserPlayViewer(ViserPlayViewer):
  """Viser playback with collision geometry hidden and baseline switching."""

  def __init__(
    self,
    env: ManagerBasedRlEnv,
    policy,
    *,
    baselines: "list[Baseline] | None" = None,
    active_baseline: "Baseline | None" = None,
    initial_checkpoint: Path | None = None,
    **kwargs,
  ) -> None:
    super().__init__(env, policy, **kwargs)
    self._baselines: "list[Baseline]" = list(baselines or [])
    self._active_baseline = active_baseline
    self._initial_checkpoint = initial_checkpoint
    self._baseline_dropdown = None
    self._baseline_info = None

  def setup(self) -> None:
    super().setup()
    # MuJoCo collision geoms are conventionally in group 0.  Viser's generic
    # default shows groups 0-2, which makes collision shells obscure the robot.
    # Inertial visualizations are not created by ViserMujocoScene.
    self._scene.geom_groups_visible[0] = False
    self._scene.show_contact_points = False
    self._scene.show_contact_forces = False
    self._scene._sync_visibilities()
    if self._baselines and isinstance(self.policy, SwitchablePolicy):
      self._setup_baseline_gui()

  def _setup_baseline_gui(self) -> None:
    """Baselines folder: dropdown + load button for SOTA checkpoints."""
    titles = [baseline.title for baseline in self._baselines]
    with self._server.gui.add_folder("Baselines"):
      self._baseline_dropdown = self._server.gui.add_dropdown(
        "SOTA Checkpoint",
        options=titles,
        initial_value=(
          self._active_baseline.title
          if self._active_baseline is not None
          else titles[0]
        ),
        hint="已收藏的 Roborigo SOTA 检查点；选择后点击 Load 热切换，无需重启。",
      )
      self._baseline_info = self._server.gui.add_html(self._baseline_status_html())
      load_button = self._server.gui.add_button("Load", icon=viser.Icon.UPLOAD)

      @load_button.on_click
      def _(_) -> None:
        baseline = next(
          (
            b
            for b in self._baselines
            if b.title == self._baseline_dropdown.value
          ),
          None,
        )
        if baseline is not None:
          # Hand the (potentially slow) reload to the main-loop thread so it
          # cannot race a sim step.
          self.request_action("LOAD_BASELINE", ("load_baseline", baseline))

  def _handle_custom_action(self, action, payload) -> bool:
    if not (
      isinstance(payload, tuple) and len(payload) == 2 and payload[0] == "load_baseline"
    ):
      return False
    del action
    self._load_baseline(payload[1])
    return True

  def _load_baseline(self, baseline) -> None:
    policy = self.policy
    if not isinstance(policy, SwitchablePolicy):
      return
    if not baseline.path.exists():
      print(f"[ERROR]: Baseline checkpoint missing: {baseline.path}")
      if self._baseline_info is not None:
        self._baseline_info.content = self._baseline_status_html(
          "<br/><span style='color:#e74c3c;'>检查点文件不存在，保留上一个策略。</span>"
        )
      return
    try:
      policy.reload(baseline.path)
    except Exception:
      print(
        f"[ERROR]: Failed to load baseline '{baseline.key}':\n"
        f"{traceback.format_exc()}"
      )
      if self._baseline_info is not None:
        self._baseline_info.content = self._baseline_status_html(
          "<br/><span style='color:#e74c3c;'>加载失败，保留上一个策略。</span>"
        )
      return
    # Fresh episode for the new policy; main-loop thread, same as the Reset
    # button, so this cannot race the sim.
    self.reset_environment()
    self._active_baseline = baseline
    if self._baseline_dropdown is not None:
      self._baseline_dropdown.value = baseline.title
    if self._baseline_info is not None:
      self._baseline_info.content = self._baseline_status_html()
    print(f"[INFO]: Switched to baseline '{baseline.key}' -> {baseline.checkpoint}")

  def _baseline_status_html(self, extra: str = "") -> str:
    baseline = self._active_baseline
    if baseline is not None:
      heading = (
        f"<strong>{baseline.title}</strong>"
        + (f" (iter {baseline.iteration})" if baseline.iteration else "")
      )
      detail = f"{baseline.description}<br/><code>{baseline.checkpoint}</code>"
      if baseline.log_path:
        detail += f"<br/><span style='color:#888;'>log: {baseline.log_path}</span>"
    elif self._initial_checkpoint is not None:
      heading = "<strong>自定义检查点</strong>"
      detail = f"<code>{self._initial_checkpoint.name}</code>（不在 baseline 注册表中）"
    else:
      heading, detail = "<strong>未知策略</strong>", ""
    return (
      "<div style='font-size:0.85em;line-height:1.3;padding:0 1em 0.5em 1em;'>"
      f"{heading}<br/>{detail}{extra}</div>"
    )


@dataclass(frozen=True)
class PlayConfig:
  agent: Literal["zero", "random", "trained"] = "trained"
  checkpoint_file: str | None = None
  motion_file: str | None = None
  registry_name: str | None = None
  wandb_run_path: str | None = None
  num_envs: int | None = None
  device: str | None = None
  video: bool = False
  video_length: int = 200
  video_height: int | None = None
  video_width: int | None = None
  camera: int | str | None = None
  viewer: Literal["auto", "native", "viser"] = "auto"
  no_terminations: bool = False
  """Disable all termination conditions (useful for viewing motions with dummy agents)."""

  # Internal flag used by demo script.
  _demo_mode: tyro.conf.Suppress[bool] = False


def run_play(task_id: str, cfg: PlayConfig, baseline: "Baseline | None" = None):
  configure_torch_backends()

  device = cfg.device or ("cuda:0" if torch.cuda.is_available() else "cpu")

  env_cfg = load_env_cfg(task_id, play=True)
  agent_cfg = load_rl_cfg(task_id)

  DUMMY_MODE = cfg.agent in {"zero", "random"}
  TRAINED_MODE = not DUMMY_MODE

  if baseline is not None and baseline.task_id != task_id:
    raise ValueError(
      f"Baseline '{baseline.key}' plays with task '{baseline.task_id}', "
      f"but play was launched with '{task_id}'."
    )

  # Disable terminations if requested (useful for viewing motions).
  if cfg.no_terminations:
    env_cfg.terminations = {}
    print("[INFO]: Terminations disabled")

  # Check if this is a tracking task by checking for motion command.
  is_tracking_task = "motion" in env_cfg.commands and isinstance(
    env_cfg.commands["motion"], MotionCommandCfg
  )

  if is_tracking_task and cfg._demo_mode:
    # Demo mode: use uniform sampling to see more diversity with num_envs > 1.
    motion_cmd = env_cfg.commands["motion"]
    assert isinstance(motion_cmd, MotionCommandCfg)
    motion_cmd.sampling_mode = "uniform"

  if is_tracking_task:
    motion_cmd = env_cfg.commands["motion"]
    assert isinstance(motion_cmd, MotionCommandCfg)

    # Check for local motion file first (works for both dummy and trained modes).
    if cfg.motion_file is not None and Path(cfg.motion_file).exists():
      print(f"[INFO]: Using local motion file: {cfg.motion_file}")
      motion_cmd.motion_file = cfg.motion_file
    elif baseline is not None and baseline.motion_file is not None:
      if not Path(baseline.motion_file).exists():
        raise FileNotFoundError(
          f"Baseline motion file not found: {baseline.motion_file}"
        )
      print(f"[INFO]: Using baseline motion file: {baseline.motion_file}")
      motion_cmd.motion_file = baseline.motion_file
    elif DUMMY_MODE:
      if not cfg.registry_name:
        raise ValueError(
          "Tracking tasks require either:\n"
          "  --motion-file /path/to/motion.npz (local file)\n"
          "  --registry-name your-org/motions/motion-name (download from WandB)"
        )
  log_dir: Path | None = None
  resume_path: Path | None = None
  if TRAINED_MODE:
    log_root_path = (Path("logs") / "rsl_rl" / agent_cfg.experiment_name).resolve()
    if baseline is not None:
      if cfg.checkpoint_file is not None:
        raise ValueError(
          "--baseline and --checkpoint-file are mutually exclusive; drop one of them."
        )
      resume_path = baseline.path
      if not resume_path.exists():
        raise FileNotFoundError(f"Baseline checkpoint missing: {resume_path}")
      print(
        f"[INFO]: Baseline '{baseline.key}' ({baseline.title}): {resume_path.name}"
      )
    elif cfg.checkpoint_file is not None:
      resume_path = Path(cfg.checkpoint_file)
      if not resume_path.exists():
        raise FileNotFoundError(f"Checkpoint file not found: {resume_path}")
      print(f"[INFO]: Loading checkpoint: {resume_path.name}")
    else:
      if cfg.wandb_run_path is None:
        raise ValueError(
          "`wandb_run_path` is required when `checkpoint_file` is not provided."
        )
      resume_path, was_cached = get_wandb_checkpoint_path(
        log_root_path, Path(cfg.wandb_run_path)
      )
      # Extract run_id and checkpoint name from path for display.
      run_id = resume_path.parent.name
      checkpoint_name = resume_path.name
      cached_str = "cached" if was_cached else "downloaded"
      print(
        f"[INFO]: Loading checkpoint: {checkpoint_name} (run: {run_id}, {cached_str})"
      )
    log_dir = resume_path.parent

  if cfg.num_envs is not None:
    env_cfg.scene.num_envs = cfg.num_envs
  if cfg.video_height is not None:
    env_cfg.viewer.height = cfg.video_height
  if cfg.video_width is not None:
    env_cfg.viewer.width = cfg.video_width

  render_mode = "rgb_array" if (TRAINED_MODE and cfg.video) else None
  if cfg.video and DUMMY_MODE:
    print(
      "[WARN] Video recording with dummy agents is disabled (no checkpoint/log_dir)."
    )
  env = ManagerBasedRlEnv(cfg=env_cfg, device=device, render_mode=render_mode)

  if TRAINED_MODE and cfg.video:
    print("[INFO] Recording videos during play")
    assert log_dir is not None  # log_dir is set in TRAINED_MODE block
    env = VideoRecorder(
      env,
      video_folder=log_dir / "videos" / "play",
      step_trigger=lambda step: step == 0,
      video_length=cfg.video_length,
      disable_logger=True,
    )

  env = RslRlVecEnvWrapper(env, clip_actions=agent_cfg.clip_actions)
  if DUMMY_MODE:
    action_shape: tuple[int, ...] = env.unwrapped.action_space.shape
    if cfg.agent == "zero":

      class PolicyZero:
        def __call__(self, obs) -> torch.Tensor:
          del obs
          return torch.zeros(action_shape, device=env.unwrapped.device)

      policy = PolicyZero()
    else:

      class PolicyRandom:
        def __call__(self, obs) -> torch.Tensor:
          del obs
          return 2 * torch.rand(action_shape, device=env.unwrapped.device) - 1

      policy = PolicyRandom()
  else:
    runner_cls = load_runner_cls(task_id) or MjlabOnPolicyRunner
    runner_cfg = asdict(agent_cfg)
    # A checkpoint trained with obs normalization carries its normalizer
    # state. Playing it with a registry cfg that has normalization off
    # would feed raw obs to a policy trained on normalized obs, so match
    # the runner to the checkpoint.
    ckpt_state = torch.load(resume_path, map_location="cpu", weights_only=False)
    if "obs_norm_state_dict" in ckpt_state:
      runner_cfg["actor"]["obs_normalization"] = True
      runner_cfg["critic"]["obs_normalization"] = True
      print(
        "[INFO]: Checkpoint carries obs normalizer state; "
        "enabled obs_normalization for play"
      )
    runner = runner_cls(env, runner_cfg, device=device)
    load_checkpoint_into_runner(runner, resume_path, device)
    policy = SwitchablePolicy(runner, device)

  # Handle "auto" viewer selection.
  if cfg.viewer == "auto":
    has_display = bool(os.environ.get("DISPLAY") or os.environ.get("WAYLAND_DISPLAY"))
    resolved_viewer = "native" if has_display else "viser"
    del has_display
  else:
    resolved_viewer = cfg.viewer

  if resolved_viewer == "native":
    NativeMujocoViewer(env, policy).run()
  elif resolved_viewer == "viser":
    from roborigo_rl_mjlab.baselines import baselines_for_task

    task_baselines = (
      baselines_for_task(task_id) if isinstance(policy, SwitchablePolicy) else []
    )
    DefaultViserPlayViewer(
      env,
      policy,
      baselines=task_baselines,
      active_baseline=baseline,
      initial_checkpoint=resume_path,
    ).run()
  else:
    raise RuntimeError(f"Unsupported viewer backend: {resolved_viewer}")

  env.close()


def _extract_baseline_flags(argv: list[str]) -> tuple[str | None, bool, list[str]]:
  """Pop ``--baseline``/``--list-baselines`` ahead of the two-pass task parse.

  Stripping them early lets the task id be omitted entirely: with
  ``--baseline`` given, the task is derived from the registry entry and
  injected as the first positional argument.
  """
  baseline_key: str | None = None
  list_baselines = False
  rest: list[str] = []
  i = 0
  while i < len(argv):
    token = argv[i]
    if token == "--baseline" and i + 1 < len(argv):
      baseline_key = argv[i + 1]
      i += 2
      continue
    if token.startswith("--baseline="):
      baseline_key = token.split("=", 1)[1]
      i += 1
      continue
    if token == "--list-baselines":
      list_baselines = True
      i += 1
      continue
    rest.append(token)
    i += 1
  return baseline_key, list_baselines, rest


def print_baselines() -> None:
  from roborigo_rl_mjlab.baselines import iter_baselines

  print("Registered baselines (priority order):")
  for baseline in iter_baselines():
    iteration = (
      f" (iter {baseline.iteration})" if baseline.iteration is not None else ""
    )
    print(f"\n  {baseline.key}")
    print(f"    title : {baseline.title}")
    print(f"    task  : {baseline.task_id}")
    print(f"    model : {baseline.checkpoint}{iteration}")
    if baseline.log_path:
      print(f"    log   : {baseline.log_path}")
    if baseline.description:
      print(f"    note  : {baseline.description}")
  print("\nUsage:")
  print("  python scripts/play.py --baseline <key> --viewer viser")
  print("  python scripts/play.py <TASK_ID> --baseline <key> --viewer viser")


def main():
  # Baseline flags are handled first so they work with or without a task id.
  from roborigo_rl_mjlab.baselines import resolve_baseline

  baseline_key, list_baselines, argv_rest = _extract_baseline_flags(sys.argv[1:])
  if list_baselines:
    print_baselines()
    return

  # Parse first argument to choose the task.
  # Import tasks to populate the registry.
  import mjlab.tasks  # noqa: F401
  import roborigo_rl_mjlab.tasks

  baseline = resolve_baseline(baseline_key) if baseline_key is not None else None
  if baseline is not None and (not argv_rest or argv_rest[0].startswith("-")):
    # No task given: derive it from the baseline entry.
    argv_rest = [baseline.task_id, *argv_rest]

  all_tasks = list_tasks()
  chosen_task, remaining_args = tyro.cli(
    tyro.extras.literal_type_from_choices(all_tasks),
    args=argv_rest,
    add_help=False,
    return_unknown_args=True,
    config=mjlab.TYRO_FLAGS,
  )

  # Parse the rest of the arguments + allow overriding env_cfg and agent_cfg.
  agent_cfg = load_rl_cfg(chosen_task)

  args = tyro.cli(
    PlayConfig,
    args=remaining_args,
    default=PlayConfig(),
    prog=sys.argv[0] + f" {chosen_task}",
    config=mjlab.TYRO_FLAGS,
  )
  del remaining_args, agent_cfg

  run_play(chosen_task, args, baseline)


if __name__ == "__main__":
  main()
