import mujoco
import numpy as np

from roborigo_rl_jax.terrain import PEAK, TERRAIN_TYPES, TerrainCourse


def test_static_course_contract():
    c = TerrainCourse()
    assert len(TERRAIN_TYPES) == len(set(TERRAIN_TYPES)) == 9
    assert c.origins.shape == (11, 9, 3)
    assert np.all(c.origins[0, :, 2] == 0)
    assert np.allclose(c.origins[0, 0], (-16, -20, 0))
    assert np.allclose(c.origins[0, -1], (16, -20, 0))
    assert c.hfield_count == 30  # rough and up/down slope only; prismatic terrain uses boxes
    assert len(c.geoms) < 2500
    assert c.describe()["level_10"] == PEAK
    assert not c.describe()["mixed"]


def test_difficulty_and_spawn_origins_scale():
    c = TerrainCourse()
    for kind in ("stairs", "slope"):
        col = TERRAIN_TYPES.index(kind)
        z1, z10 = c.origins[1, col, 2], c.origins[10, col, 2]
        assert z1 > 0 and z10 > z1
        assert np.isclose(z1 / z10, .1, atol=.02)
    for kind in ("stairs_inv", "slope_inv", "boxes", "rough", "stones", "pit", "flat"):
        assert c.origins[10, TERRAIN_TYPES.index(kind), 2] == 0


def test_course_xml_compiles_without_robot():
    c = TerrainCourse()
    m = mujoco.MjModel.from_xml_string(c.xml())
    assert m.nhfield == c.hfield_count
    assert np.all(np.isfinite(m.hfield_data))
    assert m.hfield_data.min() >= 0
    assert m.hfield_data.max() <= 1


def test_mjlab_subterrain_edge_rule():
    import jax.numpy as jnp
    from roborigo_rl_jax.sim import terrain_edge_reached

    origins = jnp.zeros((4, 2))
    xy = jnp.asarray([[1.89, 0.0], [1.91, 0.0], [0.0, -1.91], [2.5, 0.0]])
    steps = jnp.asarray([3, 3, 3, 2])
    reached = np.asarray(terrain_edge_reached(xy, origins, steps, 2.0))
    assert reached.tolist() == [False, True, True, False]
