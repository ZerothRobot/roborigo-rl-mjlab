from __future__ import annotations
import math
import numpy as np
import os
import torch
from collections.abc import Sequence
from tqdm import tqdm

import mjlab.utils.lab_api.math as math_utils


DEFAULT_AMP_LABEL_NAMES = ("walk", "run", "turn", "side", "stand", "getup")


class AMPLoader:
    def __init__(self, motion_file: str | Sequence[str],
                 body_names: Sequence[str],
                 anchor_name: str,
                 all_body_names: Sequence[str],
                 device: str = "cuda:0",
                 motion_labels: Sequence[str] | None = None,
                 label_names: Sequence[str] = DEFAULT_AMP_LABEL_NAMES,
                 transition_dt: float | None = None,
                 motion_weights: Sequence[float] | None = None):
        """Load AMP motion data.

        Args:
            motion_file: One or more .npz files / directories of .npz files.
                Entries are concatenated in the order given, files sorted
                within each entry, so per-file label/weight tuples stay
                deterministic as clips are added.
            body_names: Names of the target bodies to track.
            anchor_name: Name of the anchor (root) body.
            all_body_names: Ordered list of *all* body names in the model.
                The index of each name in this list must match the body
                dimension in the .npz arrays.
            device: Torch device.
            motion_labels: Optional style label per motion file (aligned with
                the discovery order). Enables label-conditioned
                expert sampling for the discriminator.
            label_names: The fixed label vocabulary.
            transition_dt: Expert transition time step. Frames are linearly
                interpolated in continuous time so each (s, s') pair spans
                exactly this interval; when None, the raw file frame step
                (1/fps) is used.
            motion_weights: Optional sampling weight per motion file (aligned
                with the discovery order). When None, all motions are
                sampled uniformly within their label.
        """
        assert os.path.exists(motion_file) if isinstance(motion_file, str) else True, \
            f"Invalid path: {motion_file}"
        self.device = device
        self.transition_dt = transition_dt

        # resolve name -> index
        # 默认按整机 body 顺序解析（旧数据 body 维与整机一致）；若 .npz 自带
        # `body_names`（新数据只导出 amp 子集），则在该文件的 body 顺序内解析。
        all_names_list = list(all_body_names)
        self._body_names = tuple(body_names)
        self._anchor_name = anchor_name
        self._body_indexes = [all_names_list.index(n) for n in body_names]
        self._anchor_indexes = all_names_list.index(anchor_name)
        self._num_bodies = len(self._body_indexes)

        # 收集所有路径（单路径保持向后兼容）
        paths = [motion_file] if isinstance(motion_file, str) else list(motion_file)
        motion_names = []
        motion_files = []
        for path in paths:
            assert os.path.exists(path), f"Invalid path: {path}"
            if os.path.isfile(path):
                # 单个文件的情况
                motion_names.append(os.path.splitext(os.path.basename(path))[0])
                motion_files.append(path)
            elif os.path.isdir(path):
                # 文件夹的情况：递归查找所有子目录下的 .npz 文件
                dir_names = []
                dir_files = []
                for root, _dirs, files in os.walk(path):
                    for filename in sorted(files):
                        if filename.endswith('.npz'):
                            dir_names.append(os.path.splitext(filename)[0])
                            dir_files.append(os.path.join(root, filename))
                dir_files, dir_names = (zip(*sorted(zip(dir_files, dir_names))) if dir_files else ([], []))
                motion_files.extend(dir_files)
                motion_names.extend(dir_names)
            else:
                raise ValueError(f"Path is neither a file nor a directory: {path}")
        assert len(motion_files) > 0, f"No npz files found in: {paths}"
        
        # 存储所有motion的数据列表
        self.motion_names = motion_names
        self._body_pos_b_list = []
        self._body_quat_b_list = []
        self._body_ori_b_list = []
        self._body_lin_vel_b_list = []
        self._body_ang_vel_b_list = []
        # Per-file frame step: walking clips (30/50/100 fps) and RoboRigo get-up
        # clips (50 fps) may coexist in one multi-path load.
        self._frame_dt_list = []
        
        # 处理每个motion文件
        for motion_idx, (motion_name, motion_path) in enumerate(zip(motion_names, motion_files)):
            print(f"Processing motion {motion_idx+1}/{len(motion_files)}: {motion_name}")
            data = np.load(motion_path)
            
            if motion_idx == 0:
                self.fps = data["fps"]
            file_fps = float(np.asarray(data["fps"]).reshape(-1)[0])
            if not np.isfinite(file_fps) or file_fps <= 0.0:
                raise ValueError(f"Motion {motion_name} has invalid fps={file_fps}")
            self._frame_dt_list.append(1.0 / file_fps)
            
            _dof_pos = torch.tensor(data["joint_pos"], dtype=torch.float32, device=device)
            _dof_vel = torch.tensor(data["joint_vel"], dtype=torch.float32, device=device)
            _body_pos_w = torch.tensor(data["body_pos_w"], dtype=torch.float32, device=device)
            _body_quat_w = torch.tensor(data["body_quat_w"], dtype=torch.float32, device=device)
            _body_lin_vel_w = torch.tensor(data["body_lin_vel_w"], dtype=torch.float32, device=device)
            _body_ang_vel_w = torch.tensor(data["body_ang_vel_w"], dtype=torch.float32, device=device)
            
            time_step_total = _dof_pos.shape[0]

            # 每个文件单独解析 body 索引：新数据只导出 amp 子集 body，旧数据为整机 body。
            body_indexes, anchor_index = self._resolve_indexes(data, motion_name)

            # 为当前motion初始化存储
            _body_pos_b = torch.zeros((time_step_total, self._num_bodies, 3), dtype=torch.float32, device=device)
            _body_quat_b = torch.zeros((time_step_total, self._num_bodies, 4), dtype=torch.float32, device=device)
            _body_ori_b = torch.zeros((time_step_total, self._num_bodies, 6), dtype=torch.float32, device=device)
            _body_lin_vel_b = torch.zeros((time_step_total, self._num_bodies, 3), dtype=torch.float32, device=device)
            _body_ang_vel_b = torch.zeros((time_step_total, self._num_bodies, 3), dtype=torch.float32, device=device)
            
            # 处理所有帧
            for frame_idx in tqdm(range(time_step_total), desc=f"Preloading AMP data for {motion_name}"):
                # 获取当前帧的anchor和body数据
                tgt_anchor_pos_w = _body_pos_w[frame_idx, anchor_index, :].squeeze().unsqueeze(0).repeat(self._num_bodies, 1)
                tgt_anchor_quat_w = _body_quat_w[frame_idx, anchor_index, :].squeeze().unsqueeze(0).repeat(self._num_bodies, 1)
                tgt_body_pos_w = _body_pos_w[frame_idx, body_indexes, :]
                tgt_body_quat_w = _body_quat_w[frame_idx, body_indexes, :]
                tgt_body_lin_vel_w = _body_lin_vel_w[frame_idx, body_indexes, :]
                tgt_body_ang_vel_w = _body_ang_vel_w[frame_idx, body_indexes, :]

                # 计算body相对于anchor的位置和姿态 (局部坐标系)
                tgt_robot_body_pos_b, tgt_robot_body_quat_b = (
                    math_utils.subtract_frame_transforms(
                        tgt_anchor_pos_w,
                        tgt_anchor_quat_w,
                        tgt_body_pos_w,
                        tgt_body_quat_w,
                    )
                )

                # 将姿态四元数转换为旋转矩阵的前两列
                mat = math_utils.matrix_from_quat(tgt_robot_body_quat_b)
                tgt_robot_body_ori_b = mat[..., :, :2].reshape(self._num_bodies, 6)

                # 将速度转换到每个body自己的局部坐标系
                tgt_body_lin_vel_b = math_utils.quat_apply_inverse(
                    tgt_body_quat_w,
                    tgt_body_lin_vel_w,
                )

                tgt_body_ang_vel_b = math_utils.quat_apply_inverse(
                    tgt_body_quat_w,
                    tgt_body_ang_vel_w,
                )

                # 存储当前帧的局部坐标系数据
                _body_pos_b[frame_idx] = tgt_robot_body_pos_b
                _body_quat_b[frame_idx] = tgt_robot_body_quat_b
                _body_ori_b[frame_idx] = tgt_robot_body_ori_b
                _body_lin_vel_b[frame_idx] = tgt_body_lin_vel_b
                _body_ang_vel_b[frame_idx] = tgt_body_ang_vel_b
            
            # 将当前motion的数据添加到列表
            self._body_pos_b_list.append(_body_pos_b)
            self._body_quat_b_list.append(_body_quat_b)
            self._body_ori_b_list.append(_body_ori_b)
            self._body_lin_vel_b_list.append(_body_lin_vel_b)
            self._body_ang_vel_b_list.append(_body_ang_vel_b)
        
        # 为了向后兼容，使用第一个motion的数据作为默认值
        self.time_step_total = self._body_pos_b_list[0].shape[0]
        self.motion_total_time = self.time_step_total / self.fps
        self._body_pos_b = self._body_pos_b_list[0]
        self._body_quat_b = self._body_quat_b_list[0]
        self._body_ori_b = self._body_ori_b_list[0]
        self._body_lin_vel_b = self._body_lin_vel_b_list[0]
        self._body_ang_vel_b = self._body_ang_vel_b_list[0]

        # Frame step of the first file, kept for the default-motion API.
        self._frame_dt = self._frame_dt_list[0]
        # Expert transition interval: continuous-time sampling aligns each
        # (s, s') pair to the policy step even when the dataset fps differs
        # (DroidUpE1 recipe: interpolate to dt=0.02s instead of feeding raw
        # 30fps frames as 20ms transitions).
        if self.transition_dt is None:
            self.transition_dt = self._frame_dt

        # Sampling weight per motion file; uniform when not provided.
        if motion_weights is not None:
            if len(motion_weights) != len(motion_files):
                raise ValueError(
                    f"amp_motion_weights has {len(motion_weights)} entries but "
                    f"{len(motion_files)} motions were discovered: "
                    f"{self.motion_names}."
                )
            weights = torch.tensor(motion_weights, dtype=torch.float32, device=device)
            if not torch.isfinite(weights).all() or torch.any(weights < 0.0) or weights.sum() <= 0.0:
                raise ValueError("amp_motion_weights must be finite, non-negative with a positive sum.")
            self._motion_weights = weights / weights.sum()
        else:
            self._motion_weights = None

        # Label conditioning (optional).
        # An explicit None (e.g. from a runner cfg passing `or None`) falls
        # back to the default vocabulary rather than overriding it.
        if label_names is None:
            label_names = DEFAULT_AMP_LABEL_NAMES
        self.label_names = tuple(label_names)
        self._label_to_name = {name: i for i, name in enumerate(self.label_names)}
        self.motion_label_ids: torch.Tensor | None = None
        self._label_to_motion_ids: dict[int, torch.Tensor] = {}
        if motion_labels is not None:
            if len(motion_labels) != len(self.motion_names):
                raise ValueError(
                    f"amp_motion_labels has {len(motion_labels)} entries but "
                    f"{len(self.motion_names)} motions were discovered: "
                    f"{self.motion_names}."
                )
            unknown = sorted(set(motion_labels) - set(self.label_names))
            if unknown:
                raise ValueError(f"Unknown motion labels {unknown}; expected {self.label_names}.")
            self.motion_label_ids = torch.tensor(
                [self._label_to_name[l] for l in motion_labels],
                dtype=torch.long, device=device,
            )
            for label_id in range(len(self.label_names)):
                ids = (self.motion_label_ids == label_id).nonzero(as_tuple=False).flatten()
                if len(ids) > 0:
                    self._label_to_motion_ids[label_id] = ids
            # Audit table: name -> label -> weight, so an index misalignment
            # between the file list and the label/weight tuples is visible at
            # load time rather than as silent label pollution.
            print("AMP motion table (discovery order):")
            for i, name in enumerate(self.motion_names):
                w = "-" if motion_weights is None else f"{motion_weights[i]:g}"
                fps = 1.0 / self._frame_dt_list[i]
                print(
                    f"  [{i:2d}] {name:32s} label={motion_labels[i]:8s} "
                    f"weight={w} fps={fps:g}"
                )

    def _resolve_indexes(self, data, motion_name: str) -> tuple[list[int], int]:
        """解析单个 motion 文件内的 body 索引。

        数据自带 ``body_names`` 时按该文件的 body 顺序解析（新全向数据只导出
        amp 子集 body）；否则沿用整机 body 顺序（旧数据与恢复动作数据）。
        """
        if "body_names" not in data:
            return self._body_indexes, self._anchor_indexes
        file_names = [str(n) for n in data["body_names"]]
        missing = [n for n in (*self._body_names, self._anchor_name) if n not in file_names]
        if missing:
            raise ValueError(f"Motion {motion_name} lacks body names {missing}; file has {file_names}.")
        body_indexes = [file_names.index(n) for n in self._body_names]
        return body_indexes, file_names.index(self._anchor_name)

    @property
    def label_dim(self) -> int:
        return len(self.label_names)

    def labels_to_one_hot(self, label_ids: torch.Tensor) -> torch.Tensor:
        return torch.nn.functional.one_hot(label_ids.long(), num_classes=self.label_dim).float()

    @property
    def observation_dim(self) -> int:
        num_bodies = len(self._body_indexes)
        obs_dim = (3 + 6 + 3 + 3) * num_bodies  # pos, mat[:,:2], lin_vel, ang_vel
        return obs_dim

    def _interp_frames(self, motion_idx: int, times: torch.Tensor) -> torch.Tensor:
        """Linearly interpolate every feature of one motion at given times.

        Returns the concatenated (batch, obs_dim) discriminator state.
        """
        features = (
            self._body_pos_b_list[motion_idx],
            self._body_ori_b_list[motion_idx],
            self._body_lin_vel_b_list[motion_idx],
            self._body_ang_vel_b_list[motion_idx],
        )
        num_frames = features[0].shape[0]
        frame_dt = self._frame_dt_list[motion_idx]
        frame_position = torch.clamp(times / frame_dt, min=0.0, max=float(num_frames - 1))
        low = torch.floor(frame_position).long()
        high = torch.clamp(low + 1, max=num_frames - 1)
        blend = (frame_position - low).reshape(-1, 1, 1)
        parts = []
        for feat in features:
            parts.append(torch.lerp(feat[low], feat[high], blend).reshape(times.shape[0], -1))
        return torch.cat(parts, dim=-1)

    def _sample_times(self, motion_idx: int, batch_size: int) -> torch.Tensor:
        """Random start times leaving room for a full transition_dt span."""
        num_frames = self._body_pos_b_list[motion_idx].shape[0]
        frame_dt = self._frame_dt_list[motion_idx]
        available = max((num_frames - 1) * frame_dt - self.transition_dt, 0.0)
        return torch.rand(batch_size, device=self.device) * available

    def _sample_label_motion_ids(self, label_ids: torch.Tensor) -> torch.Tensor:
        """Pick a random motion among those matching each sample's label."""
        out = torch.empty_like(label_ids, dtype=torch.long)
        for label_id, motion_ids in self._label_to_motion_ids.items():
            mask = label_ids == label_id
            count = int(mask.sum())
            if count == 0:
                continue
            if self._motion_weights is not None:
                choice = torch.multinomial(
                    self._motion_weights[motion_ids], num_samples=count, replacement=True
                ).reshape(-1)
            else:
                choice = torch.randint(0, len(motion_ids), (count,), device=label_ids.device)
            out[mask] = motion_ids[choice]
        if (label_ids.unsqueeze(1) == self.motion_label_ids.unsqueeze(0)).any(dim=1).logical_not().any():
            missing = sorted(set(label_ids.tolist()) - set(self._label_to_motion_ids.keys()))
            names = [self.label_names[i] for i in missing]
            raise RuntimeError(f"No motion has label(s) {names}; check amp_motion_labels.")
        return out

    def feed_forward_generator(self, num_mini_batch, mini_batch_size, motion_label_ids=None):
        num_motions = len(self._body_pos_b_list)

        for batch_idx in range(num_mini_batch):
            if motion_label_ids is not None:
                # Label-conditioned sampling: each expert transition matches the
                # style label of the corresponding policy transition.
                assert self.motion_label_ids is not None, (
                    "Label-conditioned sampling requires motion_labels at load time."
                )
                label_ids = motion_label_ids.to(self._body_pos_b.device).long()
                motion_choice = self._sample_label_motion_ids(label_ids)
                s = torch.empty(mini_batch_size, self.observation_dim, device=self.device)
                s_next = torch.empty_like(s)
                for motion_idx in motion_choice.unique().tolist():
                    mask = motion_choice == motion_idx
                    times = self._sample_times(motion_idx, int(mask.sum()))
                    s[mask] = self._interp_frames(motion_idx, times)
                    s_next[mask] = self._interp_frames(motion_idx, times + self.transition_dt)
                yield s, s_next
                continue

            # 无标签时按权重（或顺序轮换）选择motion文件
            if self._motion_weights is not None:
                motion_idx = int(torch.multinomial(self._motion_weights, 1).item())
            else:
                motion_idx = batch_idx % num_motions

            times = self._sample_times(motion_idx, mini_batch_size)
            s = self._interp_frames(motion_idx, times)
            s_next = self._interp_frames(motion_idx, times + self.transition_dt)
            yield s, s_next
