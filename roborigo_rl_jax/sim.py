"""RoboRigo simulation on MuJoCo Warp through MJX: N independent worlds, one jitted function per policy step.

The scene retains the authoritative RoboRigo bodies, inertials, joints, limits, native visual meshes and native collision meshes.
Imagined clearances use the vertices of MuJoCo's exact compiled convex hulls, not the dense visual tessellation or separately simplified
geometry. Foot collisions use condim 3, priority 1 and the authoritative nominal friction 1.0, while other colliders use condim 1.
RoboRigo RL JAX adds one position actuator per joint (measured kp/kd, effort range and armature), a ground plane, 5 ms implicitfast Newton
integration and the reference domain randomization.

A step keeps RoboRigo RL JAX's sequence unchanged: noisy joint target, four physics substeps, rewards/termination, selective reset from motion
banks, command tick and pushes, then the four-frame observation update.
"""

from __future__ import annotations

import glob
import os
from typing import NamedTuple

import jax
import jax.numpy as jnp
import mujoco
import numpy as np
import warp as wp
from mujoco import mjx

from . import amp, env, resets
from .kin import Kinematics
from .rot import axis_angle_to_mat, mm3, mv3, quat_to_mat, tr3
from .terrain import BASE_GRID, FOOT_CENTER, FOOT_GRID, TERRAIN_FEATURE_DIM, TERRAIN_TYPES, TerrainCourse, clearance_target

XML = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "roborigo", "roborigo.xml")
wp.config.log_level = wp.LOG_WARNING
WORLD_FIELDS = ("body_ipos", "body_mass", "body_inertia", "geom_friction", "dof_armature", "dof_damping",
                "actuator_gainprm", "actuator_biasprm", "actuator_forcerange")  # model fields that differ between envs
DIVERGED = 1e3  # |qvel| beyond this counts as a physics failure
NCONMAX, NJMAX = 64, 640  # contact and constraint pools per world
WALK_DIR = "data/roborigo/gait"
FLOOR_DIR = "data/roborigo/recovery"
BANK_ROOT_Z_OFFSET = env.DEFAULT_HEIGHT - 0.3617  # preserve gait flight phases while retargeting the old bank to the new leg geometry


def terrain_edge_reached(xy, origin, episode_length, half_size, threshold_fraction=.95):
    """mjlab-style successful sub-terrain traversal; never fires on the first two steps."""
    displacement = jnp.abs(xy - origin)
    return ((episode_length > 2) &
            ((displacement[:, 0] > half_size * threshold_fraction) |
             (displacement[:, 1] > half_size * threshold_fraction)))


def contact_budget(num_envs: int, nconmax: int, nccdmax: int = 0):
    """Global ordinary/CCD contact capacities; nccdmax=0 preserves Warp's default naccdmax=naconmax."""
    if num_envs <= 0 or nconmax <= 0:
        raise ValueError("num_envs and nconmax must be positive")
    if nccdmax < 0 or nccdmax > nconmax:
        raise ValueError("nccdmax must be in [0, nconmax]")
    return num_envs * nconmax, num_envs * (nccdmax or nconmax)


def build_scene(iterations: int = 10, ls_iterations: int = 20, ccd_iterations: int = 50, course: TerrainCourse | None = None) -> mujoco.MjModel:
    """The compiled scene: floor plus RoboRigo, optionally with a static terrain-course grid."""
    world = mujoco.MjSpec.from_string(course.xml()) if course is not None else mujoco.MjSpec()
    world.copy_during_attach = True
    o = world.option
    o.timestep, o.iterations, o.ls_iterations, o.ccd_iterations = env.SIM_DT, iterations, ls_iterations, ccd_iterations
    o.integrator = mujoco.mjtIntegrator.mjINT_IMPLICITFAST
    o.cone = mujoco.mjtCone.mjCONE_PYRAMIDAL
    if course is None:
        world.worldbody.add_geom(name="floor", type=mujoco.mjtGeom.mjGEOM_PLANE, size=[0, 0, 0.01])
    robot = mujoco.MjSpec.from_file(XML)
    for s in list(robot.sensors):
        robot.delete(s)
    for g in robot.geoms:
        if not g.name.endswith("_collision"):
            continue
        if "_foot" in g.name:
            g.condim, g.priority, g.friction = 3, 1, [1.0, g.friction[1], g.friction[2]]
        else:
            g.condim = 1
    for i, name in enumerate(env.DOF):
        j = robot.joint(f"{name}_joint")
        j.armature = float(env.ARMATURE[i])
        a = robot.add_actuator(name=name, target=f"{name}_joint")
        a.trntype = mujoco.mjtTrn.mjTRN_JOINT
        a.dyntype, a.gaintype, a.biastype = mujoco.mjtDyn.mjDYN_NONE, mujoco.mjtGain.mjGAIN_FIXED, mujoco.mjtBias.mjBIAS_AFFINE
        a.gainprm[0], a.biasprm[1], a.biasprm[2] = float(env.KP[i]), -float(env.KP[i]), -float(env.KD[i])
        a.inheritrange, a.ctrllimited = 0.0, False
        a.forcelimited, a.forcerange = True, [-float(env.EFFORT[i]), float(env.EFFORT[i])]
    world.attach(robot, frame=world.worldbody.add_frame(), prefix="robot_")
    return world.compile()


def native_hull_vertices(m: mujoco.MjModel, k: int) -> np.ndarray:
    """Exact vertices of MuJoCo's compiled collision hull for mesh k (indices are local to the original dense mesh)."""
    first, last = int(m.mesh_polyadr[k]), int(m.mesh_polyadr[k] + m.mesh_polynum[k])
    ids = []
    for p in range(first, last):
        a, n = int(m.mesh_polyvertadr[p]), int(m.mesh_polyvertnum[p])
        ids.append(np.asarray(m.mesh_polyvert[a:a + n], np.int32))
    if not ids:
        raise ValueError(f"mesh {m.mesh(k).name} has no compiled collision hull")
    unique = np.unique(np.concatenate(ids))
    return np.asarray(m.mesh_vert[int(m.mesh_vertadr[k]) + unique], np.float32)


def collider_points(m: mujoco.MjModel, geoms, frames):
    """Reduce colliders to points with a radius. A sphere is its center, a capsule/cylinder its end centers, a box its bottom corners and
    a mesh the exact unique vertices of MuJoCo's compiled native collision hull (radius 0). Dense visual-only vertices are not evaluated.
    Returns points in body frames, each point's index in `frames`, and radii."""
    local, frame, radius = [], [], []
    for g in geoms:
        R = np.asarray(quat_to_mat(np.asarray(m.geom_quat[g], np.float32)))
        kind, size, pos = int(m.geom_type[g]), m.geom_size[g], m.geom_pos[g]
        if kind == mujoco.mjtGeom.mjGEOM_SPHERE:
            pts, r = [pos], size[0]
        elif kind in (mujoco.mjtGeom.mjGEOM_CAPSULE, mujoco.mjtGeom.mjGEOM_CYLINDER):  # a cylinder as the capsule of its axis
            pts, r = [pos + s * size[1] * R[:, 2] for s in (1, -1)], size[0]
        elif kind == mujoco.mjtGeom.mjGEOM_BOX:
            pts, r = [pos + R @ (np.asarray([sx, sy, -1.0]) * size) for sx in (1, -1) for sy in (1, -1)], 0.0
        elif kind == mujoco.mjtGeom.mjGEOM_MESH:
            k = int(m.geom_dataid[g])
            vertices = native_hull_vertices(m, k)
            pts, r = [pos + R @ v for v in vertices], 0.0
        else:
            raise ValueError(f"collider geom {m.geom(g).name} has unsupported type {kind}")
        local += pts
        frame += [frames.index(int(m.geom_bodyid[g]))] * len(pts)
        radius += [float(r)] * len(pts)
    return np.asarray(local, np.float32), np.asarray(frame), np.asarray(radius, np.float32)


class VelKinematics(Kinematics):
    """Forward kinematics with velocities: world poses, the world linear velocities of the body origins and the angular velocities of
    the requested bodies (every hinge sits at its body's origin, which Kinematics checks)."""

    def forward_vel(self, p, R, v, w, q, qd):
        P, Rs, V, W = {1: p}, {1: R}, {1: v}, {1: w}
        for b in self.order:
            par = self.parent[b]
            P[b] = P[par] + mv3(Rs[par], self.pos[b])
            Rb = mm3(Rs[par], self.rot[b])
            V[b] = V[par] + jnp.cross(W[par], P[b] - P[par])
            if self.col[b] < 0:
                Rs[b], W[b] = Rb, W[par]
            else:
                Rs[b] = mm3(Rb, axis_angle_to_mat(self.axis[b], q[..., self.col[b]]))
                W[b] = W[par] + mv3(Rb, self.axis[b]) * qd[..., self.col[b], None]
        st = lambda d, ax: jnp.stack([d[b] for b in self.out], ax)  # noqa: E731
        return st(P, -2), st(Rs, -3), st(V, -2), st(W, -2)


class World(NamedTuple):
    body_ipos: jax.Array  # (N, nbody, 3)
    body_mass: jax.Array  # (N, nbody)
    body_inertia: jax.Array  # (N, nbody, 3)
    geom_friction: jax.Array  # (N, ngeom, 3)
    dof_armature: jax.Array  # (N, nv)
    dof_damping: jax.Array  # (N, nv)
    actuator_gainprm: jax.Array  # (N, nu, 10)
    actuator_biasprm: jax.Array  # (N, nu, 10)
    actuator_forcerange: jax.Array  # (N, nu, 2)
    act: env.ActuatorParams
    bias: jax.Array  # (N, J) encoder bias
    imu_tilt: jax.Array  # (N, 3) constant IMU mounting tilt, base frame
    gyro_bias: jax.Array  # (N, 3) constant gyro bias
    rand: jax.Array  # (N, 8) mass, inertia, armature, motor, Fs, Fd, kp and kd scales
    obs_delay: jax.Array  # (N,) observation packet delay in policy steps (fractional), sampled once per world
    act_delay: jax.Array  # (N,) executed-action delay in policy steps (fractional), sampled once per world
    soft_scale: jax.Array  # (N,) share of each joint's range usable in this episode, relative to SOFT_LIMIT
    model: mjx.Model
    walk: dict  # reset frames of the walking and running clips
    floor: dict  # reset frames of the get-up clips in which the robot is not up


class State(NamedTuple):
    data: mjx.Data
    world: World
    obs: jax.Array  # (N, OBS_DIM) actor observation history (with noise)
    raw_frame: jax.Array  # (N, FRAME_DIM) latest undelayed packet, kept separately from the delayed history
    raw_frame_prev: jax.Array  # (N, FRAME_DIM) preceding undelayed packet for the 40 ms case
    a_last: jax.Array  # (N, J) last raw action (zero after a reset)
    a_last_prev: jax.Array  # (N, J) preceding raw action for the 40 ms case
    a_ode: jax.Array  # (N, J) last action without exploration noise (the ODE actor integrates from it)
    cmd: env.Cmd
    c_obs: jax.Array  # (N, 3) the command in the current observation
    terrain_origin: jax.Array  # (N, 3) static-course reset origin; zeros on flat
    terrain_level: jax.Array  # (N,) independent mjlab-style curriculum row per environment
    terrain_type: jax.Array  # (N,) fixed terrain column per environment
    t: jax.Array  # (N,) episode counter
    was_up: jax.Array  # (N,) the robot has been up in this episode (it started up, or has risen since)
    down: jax.Array  # (N,) the episode started with the robot not up (a get-up start)
    push_t: jax.Array  # (N,) steps since the last push or reset
    push_at: jax.Array  # (N,) push interval in steps
    footstep: env.FootstepState  # current per-foot peak height, air time and previous contact
    ep_sums: jax.Array  # (N, len(TERMS)) running episode sums of the weighted terms
    key: jax.Array


class Transition(NamedTuple):
    qpos: jax.Array
    qvel: jax.Array
    target: jax.Array  # (N, J) joint target of the PD law
    qpos1: jax.Array
    qvel1: jax.Array
    reward: jax.Array
    terminated: jax.Array
    truncated: jax.Array
    diverged: jax.Array
    parts: jax.Array  # (N, len(TERMS)) the reward's weighted terms
    contact: jax.Array  # (N, 2) foot-ground contact after the last substep
    clearance: jax.Array  # (N, k) termination colliders over the floor (imagination's termination geometry)
    stats: dict


class View(NamedTuple):
    kin: env.Kin
    height: jax.Array  # (N,) absolute pelvis height; world-model/critic input semantics stay unchanged
    soles: jax.Array  # (N, k) absolute sole heights; world-model input semantics stay unchanged
    clearance: jax.Array  # (N, k) absolute termination-collider heights
    reward_soles: jax.Array  # (N, k) sole heights above the local support surface
    reward_clearance: jax.Array  # (N, k) termination-collider heights above the local support surface
    swing_target: jax.Array  # (N, 2) base clearance plus the positive local rise ahead of each foot
    terrain: jax.Array  # (..., TERRAIN_FEATURE_DIM) privileged world-model/critic height scan; never an actor input


def unflatten(qpos, qvel):
    """MuJoCo's (qpos, qvel) -> S = (p, R, v, w, q, qd) with world-frame w (MuJoCo's free-joint angular velocity is in the body frame)."""
    R = quat_to_mat(qpos[..., 3:7])
    return qpos[..., :3], R, qvel[..., :3], mv3(R, qvel[..., 3:6]), qpos[..., 7:], qvel[..., 6:]


def load_bank(directory: str):
    """Every frame of the walking clips in `directory` (npz of tools/convert_motions.py, quaternions x, y, z, w): pelvis height, quaternion
    (w, x, y, z), world velocities, joints. Resets draw uniformly over all frames of all clips."""
    files = sorted(glob.glob(os.path.join(directory, "*.npz")))
    assert files, f"no clips in {directory} (bash tools/download_data.sh)"
    cols = {k: [] for k in ("z", "quat", "v", "w", "q", "qd")}
    for f in files:
        d = np.load(f)
        assert int(d["fps"]) == 50, f
        assert d["dof_pos"].shape[1] == env.J, f
        q = d["root_quat"]
        for k, a in (("z", d["root_pos"][:, 2]), ("quat", np.concatenate([q[:, 3:], q[:, :3]], -1)), ("v", d["root_lin_vel"]), ("w", d["root_ang_vel"]),
                     ("q", d["dof_pos"]), ("qd", d["dof_vel"])):  # fmt: skip
            cols[k].append(a)
    return {k: jnp.asarray(np.concatenate(v, 0), jnp.float32) for k, v in cols.items()}


class Sim:
    def __init__(self, num_envs: int = 4096, nconmax: int = NCONMAX, njmax: int = NJMAX, walk_dir: str = WALK_DIR,
                 floor_dir: str = FLOOR_DIR, random_start: bool = True, seed: int = 0, reset_floor: float = 0.2,
                 prob_shove: float = 0.0, push: bool = True, physics: bool = True, nccdmax: int = 0, terrain: bool = False):  # fmt: skip
        """physics=False: everything but MuJoCo Warp's model and data (no GPU): the scene, kinematics, reset banks and `_fresh`, for
        checks on the CPU. nccdmax is a per-world CCD budget; zero preserves the original naccdmax=naconmax allocation."""
        self.N, self.random_start, self.seed = num_envs, random_start, seed
        self.naconmax, self.naccdmax = contact_budget(num_envs, nconmax, nccdmax)
        self.reset_floor, self.prob_shove, self.push = reset_floor, prob_shove, push
        self.course = TerrainCourse() if terrain else None
        self.terrain_dim = TERRAIN_FEATURE_DIM if self.course is not None else 0
        self.m = m = build_scene(course=self.course)
        self.terrain_specs = self.course.geoms if self.course is not None else []
        assert m.nu == env.J and m.nq == 7 + env.J
        assert tuple(m.joint(m.actuator_trnid[i, 0]).name.removeprefix("robot_").removesuffix("_joint") for i in range(m.nu)) == env.DOF
        self.qa, self.va = np.arange(7, 7 + env.J), np.arange(6, 6 + env.J)
        rng = m.jnt_range[1:]
        mid, half = rng.mean(-1), (rng[:, 1] - rng[:, 0]) / 2 * env.SOFT_LIMIT
        self.q_mid, self.q_half = mid.astype(np.float32), half.astype(np.float32)
        self.q_soft = np.stack([mid - half, mid + half], -1).astype(np.float32)
        self.joint_side = np.asarray([-1 if "left_" in n else (1 if "right_" in n else 0) for n in env.DOF], np.float32)
        self.side_index = np.where(self.joint_side < 0, 0, np.where(self.joint_side > 0, 1, 2)).astype(np.int32)
        self.torso = m.body("robot_torso_link").id
        # per-link / per-joint amplitudes for the elementwise terms of the model randomization
        def _amp(names, table, default):
            out = np.full(len(names), default, np.float32)
            for i, n in enumerate(names):
                for key, val in table.items():
                    if key in n:
                        out[i] = val
            return out

        bodies = [m.body(i).name for i in range(m.nbody)]
        acted = [m.joint(int(m.actuator_trnid[i, 0])).name for i in range(m.nu)]  # njnt includes the floating root
        self.mass_amp = _amp(bodies, env.MASS_SCALE_LINK_BODY, env.MASS_SCALE_LINK)
        self.inertia_amp = _amp(bodies, env.INERTIA_SCALE_LINK_BODY, env.INERTIA_SCALE_LINK)
        self.com_amp = np.repeat(_amp(bodies, env.COM_SCALE_LINK_BODY, env.COM_SCALE_LINK)[:, None], 3, 1)
        self.com_amp[self.torso] = np.asarray(env.TORSO_COM, np.float32)
        self.kp_amp = _amp(acted, {}, env.KP_SCALE_LINK)
        self.effort_amp = _amp(acted, {}, env.EFFORT_SCALE_LINK)
        for a in (self.mass_amp, self.inertia_amp, self.com_amp):  # the world body (index 0) carries no mass
            a[0] = 0.0
        feet = [m.body(f"robot_{s}_ankle_roll_link").id for s in ("left", "right")]
        self.foot_geoms = np.asarray([g for g in range(m.ngeom) if m.geom_bodyid[g] in feet and m.geom_contype[g] > 0])
        assert len(self.foot_geoms) == env.N_FOOT_GEOMS
        tb = [m.body(f"robot_{b}").id for b in env.TERMINATION_BODIES]
        self.term_geoms = np.asarray([g for g in range(m.ngeom) if m.geom_bodyid[g] in tb and m.geom_contype[g] > 0])
        assert len(set(int(m.geom_bodyid[g]) for g in self.term_geoms)) == len(tb), "every termination body carries a collision geom"
        # frames of the forward kinematics: the torso, the two ankle-roll links, then the termination bodies
        frames = [self.torso] + feet + tb
        self.kin = VelKinematics(m, [m.body(b).name for b in frames])
        self.site_off = np.stack([m.site_pos[m.site(f"robot_{s}_foot").id] for s in ("left", "right")]).astype(np.float32)
        self.sole_local, self.sole_frame, self.sole_radius = collider_points(m, self.foot_geoms, frames)
        self.foot_point_counts = [len(collider_points(m, [g], frames)[0]) for g in self.foot_geoms]
        self.coll_local, self.coll_frame, self.coll_radius = collider_points(m, self.term_geoms, frames)
        self.kin_amp = Kinematics(m, [f"robot_{b}" for b in amp.KEY_BODIES])
        # contact decoding: which foot (0 / 1) a geom belongs to, the termination geoms, the floor, the robot's geoms
        self.foot_side = np.full(m.ngeom, -1, np.int32)
        for g in self.foot_geoms:
            self.foot_side[g] = feet.index(int(m.geom_bodyid[g]))
        self.is_term = np.isin(np.arange(m.ngeom), self.term_geoms)
        self.floor_id = m.geom("floor").id
        self.terrain_geoms = np.asarray([g for g in range(m.ngeom) if m.geom(g).name.startswith("terrain_")], np.int32)
        assert len(self.terrain_geoms) == len(self.terrain_specs)
        self.ground_geom = np.isin(np.arange(m.ngeom), np.concatenate(([self.floor_id], self.terrain_geoms)))
        self.terrain_geom = np.isin(np.arange(m.ngeom), self.terrain_geoms)
        self.robot_geom = np.asarray([m.body(int(m.geom_bodyid[g])).name.startswith("robot_") for g in range(m.ngeom)])
        self.walk = load_bank(walk_dir)
        self.floor = resets.load(floor_dir, "floor", env.UP_HEIGHT, env.UP_TILT) if reset_floor > 0 else resets.empty(env.J)
        if not physics:
            return
        self.mx = mjx.put_model(m, impl="warp")
        # the solver budget (10 iterations, 20 line-search iterations) often runs out; MuJoCo Warp would print a warning per step. Those
        # two warnings are off; the overflow warnings of the contact and constraint pools stay on.
        import mujoco_warp as mjw

        quiet = int(self.mx.opt._impl.warn_overflow) & ~int(mjw.OverflowType.ITERATIONS) & ~int(mjw.OverflowType.LS_ITERATIONS)
        self.mx = self.mx.tree_replace({"opt._impl.warn_overflow": quiet})
        self.dx = mjx.make_data(m, impl="warp", naconmax=self.naconmax, naccdmax=self.naccdmax, njmax=njmax)
        self.axes = jax.tree.map(lambda _: None, self.mx).tree_replace({k: 0 for k in WORLD_FIELDS})

    # ------------------------------------------------------------------ geometry shared with imagination
    def support_height(self, xy, terrain_origin):
        """Bilinear static-course height under xy; flat worlds remain exactly zero.

        terrain_origin may have one fewer leading axis than xy (one origin broadcast over collider points).
        """
        if self.course is None:
            return jnp.zeros(xy.shape[:-1], jnp.float32)
        c = self.course
        level = jnp.clip(jnp.rint((terrain_origin[..., 1] + 5 * c.cell_size) / c.cell_size).astype(jnp.int32), 0, 10)
        col = jnp.clip(jnp.rint(terrain_origin[..., 0] / c.cell_size + (len(TERRAIN_TYPES) - 1) / 2).astype(jnp.int32),
                       0, len(TERRAIN_TYPES) - 1)
        uv = jnp.clip((xy - terrain_origin[..., :2] + c.half) / c.grid_step, 0, c.n - 1)
        lo = jnp.floor(uv).astype(jnp.int32)
        hi = jnp.minimum(lo + 1, c.n - 1)
        frac = uv - lo
        maps = jnp.asarray(c.height_maps)

        def at(iy, ix):
            return maps[level, col, iy, ix]

        z0 = at(lo[..., 1], lo[..., 0]) * (1 - frac[..., 0]) + at(lo[..., 1], hi[..., 0]) * frac[..., 0]
        z1 = at(hi[..., 1], lo[..., 0]) * (1 - frac[..., 0]) + at(hi[..., 1], hi[..., 0]) * frac[..., 0]
        return z0 * (1 - frac[..., 1]) + z1 * frac[..., 1]

    def swing_geometry(self, base_xy, foot_xy, foot_z, foot_v, terrain_origin):
        """Support-foot reference and reward-only look-ahead target, shared by simulation and imagination."""
        origins = terrain_origin[..., None, :]
        under = self.support_height(foot_xy, origins)
        local_h = foot_z - under
        own_contact = jax.nn.sigmoid((env.FOOT_CONTACT_H - local_h) / env.FOOT_CONTACT_SOFT) > .5
        other_contact = jnp.roll(own_contact, 1, axis=-1)
        other_under = jnp.roll(under, 1, axis=-1)
        base_support = self.support_height(base_xy, terrain_origin)
        reference = jnp.where(own_contact, under, jnp.where(other_contact, other_under, base_support[..., None]))
        speed = jnp.linalg.norm(foot_v[..., :2], axis=-1)
        direction = foot_v[..., :2] / jnp.maximum(speed[..., None], 1e-6)
        near = self.support_height(foot_xy + .12 * direction, origins)
        middle = self.support_height(foot_xy + .24 * direction, origins)
        far = self.support_height(foot_xy + .36 * direction, origins)
        ahead = jnp.maximum(jnp.maximum(near, middle), far)
        return foot_z - reference, clearance_target(reference, ahead, base=env.FOOT_CLEARANCE)

    def terrain_features(self, p, R, foot_p, foot_R, terrain_origin):
        """Privileged base/sole geometry: base clearance, a dense base scan, and each sole's centre clearance and local shape."""
        def yaw2(A):
            yaw = jnp.arctan2(A[..., 1, 0], A[..., 0, 0])
            c, s = jnp.cos(yaw), jnp.sin(yaw)
            return jnp.stack((c, -s, s, c), axis=-1).reshape(*yaw.shape, 2, 2)

        base = self.support_height(p[..., :2], terrain_origin)
        base_points = p[..., :2][..., None, :] + jnp.einsum("...ij,gj->...gi", yaw2(R), BASE_GRID)
        base_scan = jnp.clip(self.support_height(base_points, terrain_origin[..., None, :]) - base[..., None], -.3, .3)

        foot_points = foot_p[..., :2][..., None, :] + jnp.einsum("...ij,gj->...gi", yaw2(foot_R), FOOT_GRID)
        foot_h = self.support_height(foot_points, terrain_origin[..., None, None, :])
        centre_h = foot_h[..., FOOT_CENTER]
        foot_clearance = foot_p[..., 2] - centre_h
        sole_shape = jnp.clip(foot_h - centre_h[..., None], -.3, .3).reshape(*foot_h.shape[:-2], -1)
        return jnp.concatenate(((p[..., 2] - base)[..., None], base_scan, foot_clearance, sole_shape), -1)

    def view_state(self, S, terrain_origin=None, with_terrain=False) -> View:
        p, R, v, w, q, qd = S
        P, Rs, V, W = self.kin.forward_vel(p, R, v, w, q, qd)
        foot_v = V[..., 1:3, :] + jnp.cross(W[..., 1:3, :], mv3(Rs[..., 1:3, :, :], self.site_off))
        foot_site = P[..., 1:3, :] + mv3(Rs[..., 1:3, :, :], self.site_off)
        foot_p = jnp.einsum("...ji,...fj->...fi", R, foot_site - p[..., None, :])
        foot_up = -Rs[..., 1:3, :, 2]

        def points(local, frame):
            return P[..., frame, :] + mv3(Rs[..., frame, :, :], local)

        sole_pts = points(self.sole_local, self.sole_frame)
        coll_pts = points(self.coll_local, self.coll_frame)
        soles = sole_pts[..., 2] - self.sole_radius
        clearance = coll_pts[..., 2] - self.coll_radius
        # Flat task: the floor is the only support surface, so every terrain query is skipped.
        flat = terrain_origin is None or self.course is None
        if flat:
            base_h, reward_soles, reward_clearance = p[..., 2], soles, clearance
        else:
            base_h = p[..., 2] - self.support_height(p[..., :2], terrain_origin)
            reward_soles = soles - self.support_height(sole_pts[..., :2], terrain_origin[..., None, :])
            reward_clearance = clearance - self.support_height(coll_pts[..., :2], terrain_origin[..., None, :])
        n = self.foot_point_counts[0]
        foot_z = jnp.stack([soles[..., :n].min(-1), soles[..., n:].min(-1)], -1)
        foot_xy = P[..., 1:3, :2]
        if flat:
            foot_h = foot_z
            swing_target = jnp.full(foot_z.shape, env.FOOT_CLEARANCE, jnp.float32)
        else:
            foot_h, swing_target = self.swing_geometry(p[..., :2], foot_xy, foot_z, foot_v, terrain_origin)
        kin = env.Kin(Rs[..., 0, :, :], V[..., 0, :], W[..., 0, :], foot_v, foot_h, base_h, foot_p, foot_up)
        if with_terrain and not flat and self.terrain_dim:
            terrain = self.terrain_features(p, R, P[..., 1:3, :], Rs[..., 1:3, :, :], terrain_origin)
        else:
            terrain = jnp.zeros((*p.shape[:-1], self.terrain_dim), jnp.float32)
        return View(kin, p[..., 2], soles, clearance, reward_soles, reward_clearance, swing_target, terrain)

    def soft_contact(self, soles):
        """(N, 2) soft foot-ground contact of the imagined states: the lowest sole point of each foot near the floor."""
        n = self.foot_point_counts[0]
        assert sum(self.foot_point_counts) == soles.shape[-1]
        low = jnp.stack([soles[..., :n].min(-1), soles[..., n:].min(-1)], -1)
        return jax.nn.sigmoid((env.FOOT_CONTACT_H - low) / env.FOOT_CONTACT_SOFT)

    def key_positions(self, p, R, q):
        """World positions (.., 4, 3) of the motion prior's key bodies (amp.KEY_BODIES)."""
        return self.kin_amp.forward(p, R, q)[0]

    def context(self, s: State):
        """(N, 14) dynamics context: foot friction, torso CoM offset, eight scales and normalized observation/action delays."""
        m, w = self.m, s.world
        delays = jnp.stack((w.obs_delay / env.OBS_DELAY_STEPS[1], w.act_delay / env.ACT_DELAY_STEPS[1]), -1).astype(jnp.float32)
        return jnp.concatenate((w.geom_friction[:, self.foot_geoms[0], :1], w.body_ipos[:, self.torso] - m.body_ipos[self.torso], w.rand, delays), -1)

    def set_terrain(self, s: State, level) -> State:
        """Set course rows for evaluation/initialization; episodes then advance independently."""
        if self.course is None:
            return s
        levels = jnp.broadcast_to(jnp.clip(jnp.asarray(level, jnp.int32), 0, 10), (self.N,))
        types = jnp.arange(self.N, dtype=jnp.int32) % len(TERRAIN_TYPES)
        origins = jnp.asarray(self.course.origins)[levels, types]
        return s._replace(terrain_origin=origins, terrain_level=levels, terrain_type=types)

    # ------------------------------------------------------------------ setup
    def world(self, key) -> World:
        m, N = self.m, self.N
        keys = jax.random.split(key, 23)
        k_mu, k_b, k_lcom = keys[:3]
        k_lm, k_li = keys[13], keys[14]
        k_kp, k_kd, k_eff, k_dmp, k_imu, k_gb = keys[15:21]
        k_bj, k_soft = keys[21], keys[22]
        tile = lambda x: jnp.tile(jnp.asarray(x, jnp.float32)[None], (N,) + (1,) * np.ndim(x))  # noqa: E731
        scale = lambda k, bounds: jax.random.uniform(k, (N, 1), minval=bounds[0], maxval=bounds[1])  # noqa: E731
        unit = lambda k, shape: jax.random.uniform(k, shape, minval=-1.0, maxval=1.0)  # noqa: E731
        mass = scale(keys[3], env.MASS_SCALE)
        inertia = scale(keys[4], env.INERTIA_SCALE)
        armature = scale(keys[5], env.ARMATURE_SCALE)
        motor = scale(keys[6], env.MOTOR_SCALE)
        fs_scale = scale(keys[7], env.STATIC_FRICTION_SCALE)
        fd_scale = scale(keys[8], env.DYNAMIC_FRICTION_SCALE)
        kp_scale = scale(keys[9], env.KP_SCALE)
        kd_scale = scale(keys[10], env.KD_SCALE)
        link_mass = 1.0 + unit(k_lm, (N, m.nbody)) * self.mass_amp[None]
        link_inertia = 1.0 + unit(k_li, (N, m.nbody)) * self.inertia_amp[None]
        # One friction sample per environment, shared by both feet for the getup-fresh continuation baseline.
        mu = jax.random.uniform(k_mu, (N, 1), minval=env.FOOT_FRICTION[0], maxval=env.FOOT_FRICTION[1])
        fr = tile(m.geom_friction).at[:, self.foot_geoms, 0].set(mu)
        com = unit(k_lcom, (N, m.nbody, 3)) * self.com_amp[None]
        ipos = tile(m.body_ipos) + com
        # encoder zero: a limb-wide term (an arm or leg re-zeroed together) plus an independent per-joint term
        side = jnp.asarray(self.side_index)
        side_bias = jax.random.uniform(k_b, (N, 3), minval=-env.ENCODER_BIAS_SIDE, maxval=env.ENCODER_BIAS_SIDE)
        bias = jnp.take(side_bias, side, axis=1) + jax.random.uniform(k_bj, (N, env.J), minval=-env.ENCODER_BIAS_JOINT,
                                                                    maxval=env.ENCODER_BIAS_JOINT)
        body_mass = tile(m.body_mass) * (mass * link_mass)
        body_inertia = tile(m.body_inertia) * (inertia * link_inertia)[..., None]
        dof_armature = tile(m.dof_armature).at[:, self.va].set(jnp.asarray(env.ARMATURE)[None] * armature)
        damp = jnp.asarray(m.dof_damping, jnp.float32)[self.va][None] * (1.0 + unit(k_dmp, (N, env.J)) * env.DAMPING_SCALE_LINK)
        dof_damping = tile(m.dof_damping).at[:, self.va].set(damp)
        kp = jnp.asarray(env.KP)[None] * kp_scale * (1.0 + unit(k_kp, (N, env.J)) * self.kp_amp[None])
        kd = jnp.asarray(env.KD)[None] * kd_scale * (1.0 + unit(k_kd, (N, env.J)) * self.kp_amp[None])
        effort = jnp.asarray(env.EFFORT)[None] * motor * (1.0 + unit(k_eff, (N, env.J)) * self.effort_amp[None])
        fs, fd = jnp.asarray(env.FS)[None] * fs_scale, jnp.asarray(env.FD)[None] * fd_scale
        gainprm = tile(m.actuator_gainprm).at[:, :, 0].set(kp)
        biasprm = tile(m.actuator_biasprm).at[:, :, 1].set(-kp).at[:, :, 2].set(-kd)
        forcerange = jnp.stack((-effort, effort), -1)
        act = env.ActuatorParams(kp, kd, effort, fs, fd)
        rand = jnp.concatenate((mass, inertia, armature, motor, fs_scale, fd_scale, kp_scale, kd_scale), -1)
        obs_delay = jax.random.uniform(keys[11], (N,), minval=float(env.OBS_DELAY_STEPS[0]), maxval=float(env.OBS_DELAY_STEPS[1]))
        act_delay = jax.random.uniform(keys[12], (N,), minval=float(env.ACT_DELAY_STEPS[0]), maxval=float(env.ACT_DELAY_STEPS[1]))
        soft_scale = jax.random.uniform(k_soft, (N,), minval=env.SOFT_LIMIT_RANGE[0], maxval=env.SOFT_LIMIT_RANGE[1]) / env.SOFT_LIMIT
        imu_tilt = unit(k_imu, (N, 3)) * env.IMU_TILT
        gyro_bias = unit(k_gb, (N, 3)) * env.GYRO_BIAS
        return World(body_ipos=ipos, body_mass=body_mass, body_inertia=body_inertia, geom_friction=fr,
                     dof_armature=dof_armature, dof_damping=dof_damping, actuator_gainprm=gainprm,
                     actuator_biasprm=biasprm, actuator_forcerange=forcerange, act=act, bias=bias,
                     imu_tilt=imu_tilt, gyro_bias=gyro_bias, rand=rand, obs_delay=obs_delay, act_delay=act_delay,
                     soft_scale=soft_scale, model=getattr(self, "mx", None), walk=self.walk, floor=self.floor)

    def _push_interval(self, key):
        u = jax.random.uniform(key, (self.N,), minval=env.PUSH_INTERVAL[0], maxval=env.PUSH_INTERVAL[1])
        return (u / env.DT).astype(jnp.int32)

    def _fresh(self, key, world: World, terrain_origin=None):
        """Fresh start states for every env (`_reset` applies them where an episode ended): a walking frame (no noise, the clip's
        heading), or with probability reset_floor a not-up frame of a get-up clip (random heading, roll / pitch / joint / velocity
        noise); prob_shove of the starts that are up get a kick of the velocities."""
        N, J = self.N, env.J
        kw, kf, ku, ks, kk1, kk2 = jax.random.split(key, 6)
        i = jax.random.randint(kw, (N,), 0, world.walk["z"].shape[0])
        wb = world.walk
        q = jnp.clip(wb["q"][i], self.q_soft[:, 0], self.q_soft[:, 1])
        origin = jnp.zeros((N, 3)) if terrain_origin is None else terrain_origin
        qpos = jnp.concatenate((origin[:, :2], origin[:, 2:3] + (wb["z"][i] + BANK_ROOT_Z_OFFSET)[:, None], wb["quat"][i], q), -1)
        qvel = jnp.concatenate((wb["v"][i], mv3(tr3(quat_to_mat(wb["quat"][i])), wb["w"][i]), wb["qd"][i]), -1)
        if self.reset_floor > 0:
            z, quat, v, w, fq, fqd, _ = resets.states(kf, world.floor, N, "floor", self.q_soft[:, 0], self.q_soft[:, 1])
            fpos = jnp.concatenate((origin[:, :2], origin[:, 2:3] + z[:, None], quat, fq), -1)
            fvel = jnp.concatenate((v, mv3(tr3(quat_to_mat(quat)), w), fqd), -1)
            floor = jax.random.uniform(ku, (N,)) < self.reset_floor
            qpos, qvel = jnp.where(floor[:, None], fpos, qpos), jnp.where(floor[:, None], fvel, qvel)
        was_up = env.is_up(qpos[:, 2] - origin[:, 2], quat_to_mat(qpos[:, 3:7]))
        if self.prob_shove > 0:
            shove = was_up & (jax.random.uniform(ks, (N,)) < self.prob_shove)
            kick = jnp.concatenate((jax.random.uniform(kk1, (N, 6), minval=-1.0, maxval=1.0) * jnp.asarray(env.SHOVE_ROOT),
                                    env.SHOVE_JOINT * jax.random.uniform(kk2, (N, J), minval=-1.0, maxval=1.0)), -1)  # fmt: skip
            qvel = qvel + jnp.where(shove[:, None], kick, 0.0)  # (the root's angular part is in the body frame, as MuJoCo's)
        return qpos, qvel, was_up

    def _reset(self, s: State, done, key) -> State:
        """Reset the envs where `done`: start state (`_fresh`), command drawn anew, last action zero, push schedule restarted."""
        kf, kc, kp = jax.random.split(key, 3)
        qpos, qvel, was_up = self._fresh(kf, s.world, s.terrain_origin)
        on = done[:, None]
        d = s.data.replace(qpos=jnp.where(on, qpos, s.data.qpos), qvel=jnp.where(on, qvel, s.data.qvel), qacc_warmstart=jnp.where(on, 0.0, s.data.qacc_warmstart))
        cmd = env.where_cmd(done, env.sample_cmd(kc, self.N, s.cmd.scale), s.cmd)
        footstep = env.FootstepState(jnp.where(on, 0.0, s.footstep.peak), jnp.where(on, 0.0, s.footstep.air),
                                     jnp.where(on, 0.0, s.footstep.contact_time),
                                     jnp.where(on, 1.0, s.footstep.prev_contact))  # no fake landing event on a fresh reset
        return s._replace(data=d, a_last=jnp.where(on, 0.0, s.a_last), a_last_prev=jnp.where(on, 0.0, s.a_last_prev),
                          a_ode=jnp.where(on, 0.0, s.a_ode), cmd=cmd, t=jnp.where(done, 0, s.t),
                          was_up=jnp.where(done, was_up, s.was_up), down=jnp.where(done, ~was_up, s.down), push_t=jnp.where(done, 0, s.push_t),
                          push_at=jnp.where(done, self._push_interval(kp), s.push_at), footstep=footstep,
                          ep_sums=jnp.where(on, 0.0, s.ep_sums))  # fmt: skip

    def init(self, key) -> State:
        N, J = self.N, env.J
        k_world, k_reset, k_t, k_obs, key = jax.random.split(key, 5)
        world = self.world(k_world)
        data = jax.vmap(lambda q: self.dx.replace(qpos=q))(jnp.zeros((N, self.m.nq), jnp.float32))
        z, zi, zb = jnp.zeros((N,), jnp.float32), jnp.zeros((N,), jnp.int32), jnp.zeros((N,), bool)
        cmd = env.Cmd(jnp.zeros((N, 3)), z, zb, zb, z, jnp.ones(3, jnp.float32))
        s = State(data, world, jnp.zeros((N, env.OBS_DIM)), jnp.zeros((N, env.FRAME_DIM)), jnp.zeros((N, env.FRAME_DIM)),
                  jnp.zeros((N, J)), jnp.zeros((N, J)), jnp.zeros((N, J)), cmd, jnp.zeros((N, 3)),
                  jnp.zeros((N, 3)), zi, jnp.arange(N, dtype=jnp.int32) % len(TERRAIN_TYPES),
                  zi, jnp.ones((N,), bool), jnp.zeros((N,), bool), zi, zi,
                  env.FootstepState(jnp.zeros((N, 2)), jnp.zeros((N, 2)), jnp.zeros((N, 2)), jnp.zeros((N, 2))),
                  jnp.zeros((N, len(env.TERMS))), key)  # fmt: skip
        s = self.set_terrain(s, 0)
        s = self._reset(s, jnp.ones((N,), bool), k_reset)
        if self.random_start:  # episodes then end at different times (a get-up start keeps its full time to rise)
            s = s._replace(t=jnp.where(s.down, 0, jax.random.randint(k_t, (N,), 0, env.MAX_EPISODE)))
        S = unflatten(s.data.qpos, s.data.qvel)
        c_obs = env.command(s.cmd, S[1])
        _, _, phase_obs = env.gait_state(s.t, c_obs, ~s.was_up, actor_phase=self.course is None)
        frame = env.obs_frame(S, s.a_last, c_obs, k_obs, imu=(s.world.imu_tilt, s.world.gyro_bias), phase_obs=phase_obs)
        return s._replace(c_obs=c_obs, obs=jnp.tile(frame, (1, env.HIST)), raw_frame=frame,
                          raw_frame_prev=jnp.array(frame, copy=True))  # distinct buffers: compiled collection donates both histories

    # ------------------------------------------------------------------ physics
    def contact_stats(self, data):
        """Decode geometric foot contact separately from net force.

        Gait/contact-time logic uses any active foot-ground contact, matching the
        geometric contact in imagination. Net force is reserved for soft landing;
        it must not redefine a light terrain touch as flight.
        """
        im, N = data._impl, self.N
        valid = jnp.arange(im.contact__dist.shape[0]) < im.nacon[0]
        w, rows = jnp.clip(im.contact__worldid, 0, N - 1), im.contact__efc_address
        safe_rows = jnp.maximum(rows, 0)
        constraint_f = im.efc__force[w[:, None], safe_rows] * (rows >= 0)
        # The first three constraint rows are the normal and two tangential
        # translational forces in the contact frame. Reconstruct each contact's
        # world force, then sum contacts per foot (MjLab reduce="netforce").
        force_w = jnp.einsum("ci,cid->cd", constraint_f[:, :3], im.contact__frame)
        force_mag = jnp.linalg.norm(force_w, axis=-1)
        g0, g1 = im.contact__geom[:, 0], im.contact__geom[:, 1]
        robot, side, term = jnp.asarray(self.robot_geom), jnp.asarray(self.foot_side), jnp.asarray(self.is_term)
        ground = jnp.asarray(self.ground_geom)
        is_ground = ground[g0] | ground[g1]
        on_terrain = jnp.asarray(self.terrain_geom)[g0] | jnp.asarray(self.terrain_geom)[g1]
        fside = jnp.maximum(side[g0], side[g1])
        foot = valid & is_ground & (fside >= 0)
        net_foot = jnp.zeros((N, 2, 3)).at[w, jnp.maximum(fside, 0)].add(jnp.where(foot[:, None], force_w, 0.0))
        force = jnp.linalg.norm(net_foot, axis=-1)
        found = jnp.zeros((N, 2)).at[w, jnp.maximum(fside, 0)].max(foot.astype(jnp.float32))
        terrain_found = jnp.zeros((N,)).at[w].max((foot & on_terrain).astype(jnp.float32))
        selfc = valid & robot[g0] & robot[g1] & (force_mag > env.SELF_FORCE)
        hit = jnp.zeros((N,)).at[w].max(selfc.astype(jnp.float32))
        tc = valid & is_ground & (term[g0] | term[g1]) & (force_mag > env.CONTACT_FORCE)
        touch = jnp.zeros((N,)).at[w].max(tc.astype(jnp.float32)) > 0
        return force, found, hit, touch, terrain_found

    def physics(self, world: World, data, target):
        """4 substeps with the actuator's control recomputed before each; the feet's contact and the termination contact after the last
        substep, and the number of substeps with a self-collision."""
        mx = world.model.tree_replace({k: getattr(world, k) for k in WORLD_FIELDS})
        step = jax.vmap(lambda m_, d, c: mjx.step(m_, d.replace(ctrl=c)), in_axes=(self.axes, 0, 0))

        def sub(carry, _):
            d, hits, overflow = carry
            d = step(mx, d, env.actuator_ctrl(d.qpos[:, self.qa], d.qvel[:, self.va], target, world.act))
            force, found, hit, touch, terrain_found = self.contact_stats(d)
            overflow = jnp.bitwise_or(overflow, jnp.bitwise_or.reduce(d._impl.overflow))
            return (d, hits + hit, overflow), (force, found, touch, terrain_found)

        (data, hits, overflow), (force, found, touch, terrain_found) = jax.lax.scan(sub, (data, jnp.zeros((self.N,)), jnp.zeros((), jnp.int32)), None, length=env.DECIMATION)
        return data, force[-1], found[-1], hits, touch[-1], overflow, terrain_found[-1]

    # ------------------------------------------------------------------ one policy step
    def step(self, s: State, action, clean=None):
        N = self.N
        key, k_reset, k_cmd, k_obs, k_push, k_push_at = jax.random.split(s.key, 6)
        a = action.astype(jnp.float32)
        executed = env.action_with_delay(a, s.a_last, s.world.act_delay, s.a_last_prev)
        target = env.joint_target(executed, s.world.bias)
        data, foot_force, contact, hits, touch, overflow, terrain_contact = self.physics(s.world, s.data, target)
        S0, S1 = unflatten(s.data.qpos, s.data.qvel), unflatten(data.qpos, data.qvel)
        t = s.t + 1
        v = self.view_state(S1, s.terrain_origin)
        diverged = ~(jnp.isfinite(data.qpos).all(-1) & jnp.isfinite(data.qvel).all(-1)) | (jnp.abs(data.qvel) > DIVERGED).any(-1)
        up1 = env.is_up(v.kin.base_h, S1[1])
        terminated = jnp.where(s.was_up, touch, (t >= env.GETUP_STEPS) & ~up1) | diverged
        was_up1 = s.was_up | up1
        terrain_edge = (terrain_edge_reached(data.qpos[:, :2], s.terrain_origin[:, :2], t, self.course.half)
                        if self.course is not None else jnp.zeros((N,), bool))
        timeout = (t >= env.MAX_EPISODE) | terrain_edge
        q_soft = jnp.stack((jnp.asarray(self.q_mid)[None] - jnp.asarray(self.q_half)[None] * s.world.soft_scale[:, None],
                            jnp.asarray(self.q_mid)[None] + jnp.asarray(self.q_half)[None] * s.world.soft_scale[:, None]), -1)
        footstep1, _, _ = env.footstep_step(s.footstep, v.kin.foot_h, contact)
        phase, _, _ = env.gait_state(t, s.c_obs, ~was_up1)
        terms = env.reward_terms(S0, S1, v.kin, a, s.a_last, s.c_obs, ~was_up1, terminated.astype(jnp.float32), contact, hits, q_soft,
                                 clearance_target=v.swing_target, footstep=s.footstep, phase=phase, foot_force=foot_force,
                                 terrain_adaptive=self.course is not None, diagnostics=self.course is not None)
        parts = env.weighted(terms, terrain_adaptive=self.course is not None)
        parts = jnp.where(diverged[:, None], 0.0, jnp.stack([parts[k] for k in env.TERMS], -1))
        reward = parts.sum(-1)
        done = terminated | timeout
        ep_sums = s.ep_sums + parts
        fin = done.astype(jnp.float32)
        edge_success = terrain_edge & ~terminated
        level_after = s.terrain_level
        move_up = jnp.zeros((N,), bool)
        move_down = jnp.zeros((N,), bool)
        if self.course is not None:
            # mjlab terrain_levels_vel: independent rows, displacement-based promotion/demotion.
            distance = jnp.linalg.norm(data.qpos[:, :2] - s.terrain_origin[:, :2], axis=-1)
            move_up = done & edge_success
            commanded = jnp.where(s.cmd.is_standing[:, None], 0.0, s.cmd.vel[:, :2])
            required = jnp.linalg.norm(commanded, axis=-1) * env.EPISODE_S * .5
            move_down = done & ~move_up & (distance < required)
            level_after = jnp.clip(s.terrain_level + move_up.astype(jnp.int32) - move_down.astype(jnp.int32), 0, 10)
        promoted = done & (level_after > s.terrain_level)
        demoted = done & (level_after < s.terrain_level)
        episode_seconds = jnp.where(edge_success, jnp.maximum(t, 1) * env.DT, env.EPISODE_S)
        stats = {"reward": reward.mean(), "done": fin.sum(), "terminated": terminated.sum().astype(jnp.float32), "len_sum": (fin * t).sum(),
                 "rew_sums": (fin[:, None] * ep_sums / episode_seconds[:, None]).sum(0), "diverged": diverged.sum().astype(jnp.float32),
                 "nacon": data._impl.nacon[0] / data._impl.contact__dist.shape[0],
                 "overflow_ccd": ((overflow & 16) != 0).astype(jnp.float32),
                 "term_geom": (((v.reward_clearance.min(-1) < 0) == terminated) | diverged | ~s.was_up).mean(),  # imagination's geometric termination agrees
                 "down_done": (fin * s.down).sum(), "down_up": (fin * s.down * was_up1).sum(), "up_frac": was_up1.mean(),
                 "self_hits": hits.mean(), "foot_contact": contact.mean(), "terrain_contact": terrain_contact.mean(),
                 "terrain_edge": (fin * edge_success).sum(), "terrain_promote": promoted.sum().astype(jnp.float32),
                 "terrain_demote": demoted.sum().astype(jnp.float32), "terrain_level_mean": level_after.mean(),
                 "terrain_level_max": level_after.max()}  # fmt: skip
        for i, name in enumerate(TERRAIN_TYPES):
            mask = s.terrain_type == i
            stats[f"terrain_type_{name}"] = (level_after * mask).sum() / jnp.maximum(mask.sum(), 1)
        s1 = s._replace(data=data, a_last=a, a_last_prev=s.a_last, a_ode=a if clean is None else clean.astype(jnp.float32), t=t, was_up=was_up1,
                        footstep=footstep1, ep_sums=ep_sums)
        if self.course is not None:
            origins = jnp.asarray(self.course.origins)[level_after, s.terrain_type]
            s1 = s1._replace(terrain_origin=origins, terrain_level=level_after)
        s1 = self._reset(s1, done, k_reset)
        cmd = env.tick(s1.cmd, k_cmd)
        push_t = s1.push_t + 1
        push = (push_t == s1.push_at) & self.push
        qvel = s1.data.qvel  # AMP_mjlab push: overwrite all six free-joint velocity components at 1--3 s intervals
        kick = jax.random.uniform(k_push, (N, 6), minval=-1.0, maxval=1.0) * jnp.asarray(env.PUSH_ROOT)
        qvel = qvel.at[:, :6].set(jnp.where(push[:, None], kick, qvel[:, :6]))
        s1 = s1._replace(data=s1.data.replace(qvel=qvel), push_t=jnp.where(push, 0, push_t), push_at=jnp.where(push, self._push_interval(k_push_at), s1.push_at))
        stats["pushes"] = push.sum().astype(jnp.float32)
        S2 = unflatten(s1.data.qpos, s1.data.qvel)
        c_obs = env.command(cmd, S2[1])
        _, _, phase_obs = env.gait_state(s1.t, c_obs, ~s1.was_up, actor_phase=self.course is None)
        frame = env.obs_frame(S2, s1.a_last, c_obs, k_obs, imu=(s1.world.imu_tilt, s1.world.gyro_bias), phase_obs=phase_obs)
        packet = env.observation_with_delay(s.raw_frame, frame, s.world.obs_delay, done, s.raw_frame_prev)
        obs = env.push_frame(s.obs, packet, done)
        s2 = s1._replace(obs=obs, raw_frame=frame, raw_frame_prev=jnp.where(done[:, None], frame, s.raw_frame), cmd=cmd, c_obs=c_obs, key=key)
        return s2, Transition(s.data.qpos, s.data.qvel, target, data.qpos, data.qvel, reward, terminated, timeout & ~terminated, diverged, parts,
                              contact, v.reward_clearance, stats)  # fmt: skip
