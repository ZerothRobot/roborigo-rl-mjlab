# Copyright (c) 2026-2027 zh
"""内容：按任务标识选择任务包，合并各任务的训练模式并转发入口。"""

from __future__ import annotations

import importlib

TASK_PACKAGES = {
    "Unitree-Go2-SuperMimic": "src.tasks.locomotion.go2_supermimic",
    "RoboRigo-SuperMimic": "src.tasks.locomotion.roborigo_supermimic",
}
MODEL_PACKAGES = {
    "supermimic_proof_teacher_v2": "src.tasks.locomotion.go2_supermimic",
    "supermimic_roborigo_biped_v1": "src.tasks.locomotion.roborigo_supermimic",
}


def package_for(task_id: str) -> str:
    """外部边界只接受已登记的任务前缀。"""
    for prefix, package in TASK_PACKAGES.items():
        if task_id.startswith(prefix + "-"):
            return package
    raise ValueError(f"Unsupported task: {task_id}")


def task_modes() -> dict[str, str]:
    modes = {}
    for package in TASK_PACKAGES.values():
        modes.update(importlib.import_module(f"{package}.config.train_cfg").TASK_MODES)
    return modes


def module_for(task_id: str, name: str):
    return importlib.import_module(f"{package_for(task_id)}.{name}")


def train_main(task_id: str, arguments: list[str]) -> None:
    module_for(task_id, "cli").train_main(task_id, arguments)


def export_checkpoint_for_model(model_id: str, *args, **kwargs):
    package = MODEL_PACKAGES[model_id]
    return importlib.import_module(f"{package}.rl.checkpoints").export_checkpoint(*args, **kwargs)
