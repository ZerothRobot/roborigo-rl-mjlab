# Copyright (c) 2026-2027 zh
"""内容：从集中参数创建独立的RoboRigo粗糙地形、平地及播放模式配置。"""

from copy import deepcopy

from mjlab.envs import ManagerBasedRlEnvCfg

from src.config.roborigo.roborigo_reference_supermimic_config import RoboRigoReferenceCfg

from ..go_supermimic_env_cfg import make_roborigo_supermimic_env_cfg


def resolve_roborigo_supermimic_cfg(
    robot_cfg: RoboRigoReferenceCfg | None = None, *, play: bool = False, terrain_mode: str | None = None,
) -> RoboRigoReferenceCfg:
    """覆盖完整任务参数；返回副本以便adapter与纯Tensor任务使用同一语义。"""
    cfg = deepcopy(robot_cfg) if robot_cfg is not None else RoboRigoReferenceCfg()
    if terrain_mode is not None:
        cfg.terrain.mode = terrain_mode
    if play:
        cfg.noise.add_noise = False
        cfg.terrain.curriculum = False
        cfg.teacher.exteroceptive_dropout = 0.0
    return cfg


def _make_env_cfg(play, robot_cfg, terrain_mode, terrain_map):
    cfg = resolve_roborigo_supermimic_cfg(robot_cfg, play=play, terrain_mode=terrain_mode)
    env_cfg = make_roborigo_supermimic_env_cfg(cfg, terrain_map=terrain_map)
    if play:
        # 播放持续运行，跌倒重置仍由adapter的任务终止判定负责。
        del env_cfg.terminations["time_out"]
    return env_cfg


def roborigo_rough_env_cfg(
    play: bool = False, *, robot_cfg: RoboRigoReferenceCfg | None = None, terrain_map=None,
) -> ManagerBasedRlEnvCfg:
    """创建保留完整固定连通地图的粗糙地形环境配置。"""
    return _make_env_cfg(play, robot_cfg, "rough", terrain_map)


def roborigo_flat_env_cfg(
    play: bool = False, *, robot_cfg: RoboRigoReferenceCfg | None = None, terrain_map=None,
) -> ManagerBasedRlEnvCfg:
    """创建平地配置，沿用同一套任务协议与名义控制参数。"""
    return _make_env_cfg(play, robot_cfg, "flat", terrain_map)
