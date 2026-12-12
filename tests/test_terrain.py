import mujoco
import numpy as np

from roborigo_rl_jax import env
from roborigo_rl_jax.terrain import BASE_GRID, MAX_TERRAIN_LEVEL, PEAK, TERRAIN_FEATURE_DIM, TERRAIN_TYPES, TerrainCourse, clearance_target


def test_static_course_contract():
    c = TerrainCourse()
    assert len(TERRAIN_TYPES) == len(set(TERRAIN_TYPES)) == 7
    assert c.origins.shape == (11, 7, 3)
    assert c.height_maps.shape == (11, 7, c.n, c.n)
    assert np.all(c.origins[0, :, 2] == 0)
    assert np.allclose(c.origins[0, 0], (-12, -20, 0))
    assert np.allclose(c.origins[0, -1], (12, -20, 0))
    assert c.hfield_count == 30  # rough and up/down slope only; prismatic terrain uses boxes
    assert len(c.geoms) < 2500
    assert c.describe()["level_10"] == PEAK
    assert c.describe()["levels"] == MAX_TERRAIN_LEVEL == 5
    np.testing.assert_allclose(c.origins_for(10, 14), c.origins_for(5, 14))
    assert not c.describe()["mixed"]


def test_difficulty_and_spawn_origins_scale():
    c = TerrainCourse()
    for kind in ("stairs", "slope"):
        col = TERRAIN_TYPES.index(kind)
        z1, z10 = c.origins[1, col, 2], c.origins[10, col, 2]
        assert z1 > 0 and z10 > z1
        assert np.isclose(z1 / z10, .1, atol=.02)
    for kind in ("stairs_inv", "slope_inv", "boxes", "rough", "flat"):
        assert c.origins[10, TERRAIN_TYPES.index(kind), 2] == 0


def test_clearance_target_tracks_local_obstacle_height():
    import jax.numpy as jnp

    current = jnp.asarray([0, 0, 0, 0, .1, .2])
    ahead = jnp.asarray([0, .10, .08, .03, .05, .15])
    target = np.asarray(clearance_target(current, ahead))
    np.testing.assert_allclose(target, [.04, .14, .12, .07, .04, .04], rtol=1e-6)


def test_swing_target_uses_support_foot_reference():
    import jax.numpy as jnp
    from roborigo_rl_jax.sim import Sim

    sim = Sim.__new__(Sim)
    sim.support_height = lambda xy, origin: jnp.where(xy[..., 0] >= 0, .1, 0.0)
    base_xy = jnp.asarray([[-.2, 0]])
    foot_xy = jnp.asarray([[[-.1, 0], [.1, 0]]])
    foot_z = jnp.asarray([[0, .2]])
    foot_v = jnp.asarray([[[0, 0, 0], [1, 0, 0]]], jnp.float32)
    foot_h, target = sim.swing_geometry(base_xy, foot_xy, foot_z, foot_v, jnp.zeros((1, 3)))
    np.testing.assert_allclose(np.asarray(foot_h), [[0, .2]], atol=1e-6)
    base = float(env.FOOT_CLEARANCE)
    np.testing.assert_allclose(np.asarray(target), [[base, base + .10]], atol=1e-6)


def test_course_xml_compiles_without_robot():
    c = TerrainCourse()
    m = mujoco.MjModel.from_xml_string(c.xml())
    assert m.nhfield == c.hfield_count
    assert np.all(np.isfinite(m.hfield_data))
    assert m.hfield_data.min() >= 0
    assert m.hfield_data.max() <= 1


def test_local_support_height_sampling():
    import jax.numpy as jnp
    from roborigo_rl_jax.sim import Sim

    c = TerrainCourse()
    sim = Sim.__new__(Sim)
    sim.course = c
    for kind in ("stairs", "slope"):
        origin = c.origins[10, TERRAIN_TYPES.index(kind)]
        xy = jnp.asarray(origin[:2])
        z = sim.support_height(xy, jnp.asarray(origin))
        assert np.isclose(float(z), float(origin[2]), atol=1e-6)
    origins = jnp.asarray(c.origins[[0, 0], [0, -1]])
    xy = jnp.broadcast_to(origins[None, :, None, :2], (1, 2, 4, 2))
    z = sim.support_height(xy, origins[None, :, None, :])
    assert z.shape == (1, 2, 4) and np.all(np.asarray(z) == 0)


def test_privileged_base_scan_tracks_local_geometry():
    import jax.numpy as jnp
    from roborigo_rl_jax.sim import Sim

    c = TerrainCourse()
    sim = Sim.__new__(Sim)
    sim.course = c
    assert TERRAIN_FEATURE_DIM == 220
    R = jnp.eye(3)
    foot_R = jnp.broadcast_to(R, (2, 3, 3))
    for kind, rising in (("stairs", False), ("stairs_inv", True)):
        origin = c.origins[10, TERRAIN_TYPES.index(kind)]
        edges = np.flatnonzero(np.diff(c.height_maps[10, TERRAIN_TYPES.index(kind), c.n // 2]) != 0)
        assert edges.size
        edge_x = (edges[edges.size // 2] + .5 - c.n // 2) * c.grid_step
        feet = jnp.broadcast_to(jnp.asarray(origin + np.array([edge_x, 0, 0])), (2, 3))
        scan = sim.terrain_features(jnp.asarray(origin), R, feet, foot_R, jnp.asarray(origin))
        assert scan.shape == (TERRAIN_FEATURE_DIM,)
        assert np.isclose(float(scan[0]), 0.0, atol=1e-6)
        assert np.isclose(float(scan[1 + BASE_GRID.shape[0] // 2]), 0.0, atol=1e-6)
        assert float(scan.max() if rising else scan.min()) != 0.0
        assert float(jnp.max(jnp.abs(scan[-30:]))) > 0.0  # sole scans independently expose the riser under the feet
    origin = c.origins[10, TERRAIN_TYPES.index("flat")]
    feet = jnp.broadcast_to(jnp.asarray(origin), (2, 3))
    scan = sim.terrain_features(jnp.asarray(origin), R, feet, foot_R, jnp.asarray(origin))
    assert np.allclose(np.asarray(scan), 0.0)


def test_mjlab_subterrain_edge_rule():
    import jax.numpy as jnp
    from roborigo_rl_jax.sim import terrain_edge_reached

    origins = jnp.zeros((4, 2))
    xy = jnp.asarray([[1.89, 0.0], [1.91, 0.0], [0.0, -1.91], [2.5, 0.0]])
    steps = jnp.asarray([3, 3, 3, 2])
    reached = np.asarray(terrain_edge_reached(xy, origins, steps, 2.0))
    assert reached.tolist() == [False, True, True, False]
