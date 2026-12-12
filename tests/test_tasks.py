"""The two training tasks: flat and rough share every field except the terrain ones."""
import dataclasses

import pytest

from roborigo_rl_jax.tasks import apply_task
from roborigo_rl_jax.train import Config


def test_flat_has_no_terrain_and_rough_has_the_course():
    flat = apply_task(dataclasses.replace(Config(), task="flat"))
    rough = apply_task(dataclasses.replace(Config(), task="rough"))
    assert flat.terrain == 0 and rough.terrain == 1


def test_tasks_share_everything_besides_terrain():
    flat = dataclasses.asdict(apply_task(dataclasses.replace(Config(), task="flat")))
    rough = dataclasses.asdict(apply_task(dataclasses.replace(Config(), task="rough")))
    shared = {k for k in flat if k not in ("task", "terrain")}
    assert all(flat[k] == rough[k] for k in shared)
    assert set(flat) - shared == {"task", "terrain"}


def test_empty_task_keeps_explicit_flags():
    cfg = apply_task(dataclasses.replace(Config(), terrain=1, task=""))
    assert cfg.terrain == 1


def test_unknown_task_is_rejected():
    with pytest.raises(SystemExit):
        apply_task(dataclasses.replace(Config(), task="stairs"))
