# Copyright (c) 2026-2027 zh
"""内容：导出 RoboRigo 高程图教师策略训练器和真实环境适配器。"""

from .runner import RoboRigoSuperMimicRunner, make_roborigo_supermimic_runner
from .transition_adapter import RoboRigoTransitionAdapter, make_roborigo_supermimic_env

__all__ = ["RoboRigoSuperMimicRunner", "make_roborigo_supermimic_runner", "RoboRigoTransitionAdapter", "make_roborigo_supermimic_env"]
