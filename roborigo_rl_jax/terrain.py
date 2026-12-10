"""Static single-terrain course, following mjlab 1.6.1 terrain conventions.

One column per terrain family, ten difficulty rows plus a flat row zero.  The
hardest row uses half of fpm's TRAINING_TERRAINS_CFG maxima.  Boxes are used for
prismatic terrain and normalized heightfields for rough/sloped terrain, as in
mjlab.  Geometry is immutable; curriculum changes only future reset origins.
"""
from __future__ import annotations

import jax.numpy as jnp
import numpy as np

TERRAIN_TYPES = (
    "stairs", "stairs_inv", "boxes", "rough", "slope", "slope_inv", "flat",
)
PEAK = dict(step_height=.10, box_height=.08, rough_height=.03, slope=.20)
MAX_TERRAIN_LEVEL = 5  # train only through half of the original ten-row difficulty range
# Privileged world-model/critic geometry: mjlab's 0.1 m base scan plus TGI's 5 x 3 scan around each sole.
BASE_SCAN_X = (-.8, .8, 17)
BASE_SCAN_Y = (-.5, .5, 11)
FOOT_SCAN_X = (-.1, .1, 5)
FOOT_SCAN_Y = (-.04, .04, 3)
BASE_GRID = jnp.stack([x.ravel() for x in jnp.meshgrid(jnp.linspace(*BASE_SCAN_X), jnp.linspace(*BASE_SCAN_Y), indexing="ij")], -1)
FOOT_GRID = jnp.stack([x.ravel() for x in jnp.meshgrid(jnp.linspace(*FOOT_SCAN_X), jnp.linspace(*FOOT_SCAN_Y), indexing="ij")], -1)
FOOT_CENTER = FOOT_GRID.shape[0] // 2
TERRAIN_FEATURE_DIM = int(1 + BASE_GRID.shape[0] + 2 * (1 + FOOT_GRID.shape[0]))  # 220


def clearance_target(current_height, ahead_height, base=.04):
    """Base swing height plus only the positive local rise ahead of each foot."""
    return base + jnp.clip(ahead_height - current_height, min=0)


class TerrainCourse:
    def __init__(self, cell_size=4.0, grid_step=.05, seed=1234):
        self.cell_size = float(cell_size)
        self.half = self.cell_size / 2
        self.grid_step = float(grid_step)
        self.n = int(round(self.cell_size / self.grid_step)) + 1
        axis = np.linspace(-self.half, self.half, self.n)
        self.xx, self.yy = np.meshgrid(axis, axis, indexing="xy")
        self.origins = np.zeros((11, len(TERRAIN_TYPES), 3), np.float32)
        # Top-surface maps used only by reward/upright semantics. They are not actor observations.
        self.height_maps = np.zeros((11, len(TERRAIN_TYPES), self.n, self.n), np.float32)
        self.assets, self.geoms = [], []
        self.hfield_count = 0
        for level in range(11):
            for col, kind in enumerate(TERRAIN_TYPES):
                cx = (col - (len(TERRAIN_TYPES) - 1) / 2) * self.cell_size
                cy = (level - 5) * self.cell_size
                rng = np.random.default_rng(seed + 100 * level + col)
                self.origins[level, col, :2] = (cx, cy)
                if level == 0:
                    self._box(f"terrain_l00_{col:02d}", cx, cy, self.half, self.half, 0, -1.0)
                else:
                    self.origins[level, col, 2] = self._build(kind, level / 10, cx, cy, rng, level, col)

    def _box(self, name, x, y, sx, sy, top, bottom=0.0):
        sx, sy = max(float(sx), 1e-4), max(float(sy), 1e-4)
        hz = max(float(top - bottom) / 2, 1e-5)
        z = (float(top) + float(bottom)) / 2
        self.geoms.append(
            f'<geom name="{name}" type="box" pos="{x} {y} {z}" size="{sx} {sy} {hz}"/>')

    def _hfield(self, name, x, y, z):
        z = np.asarray(z, np.float32)
        zmin = float(z.min())
        if zmin < -1e-6:
            raise ValueError(f"{name}: heightfields use a non-negative base; got {zmin}")
        scale = max(float(z.max()), .001)
        data = np.clip(z / scale, 0, 1)
        elevation = " ".join(f"{v:.6f}" for v in data.ravel())
        self.assets.append(
            f'<hfield name="{name}" nrow="{self.n}" ncol="{self.n}" '
            f'size="{self.half} {self.half} {scale} {scale}" elevation="{elevation}"/>')
        self.geoms.append(
            f'<geom name="{name}" type="hfield" hfield="{name}" pos="{x} {y} 0"/>')
        self.hfield_count += 1

    def _rings(self, name, cx, cy, heights):
        """Four box strips per square ring, outer to inner, plus a center platform."""
        n = len(heights)
        step = (self.cell_size - 1.0) / (2 * n)
        for k, top in enumerate(heights):
            outer = self.half - k * step
            inner = outer - step
            self._box(f"{name}_t{k}", cx, cy + (outer + inner) / 2, outer, step / 2, top, -1.0)
            self._box(f"{name}_b{k}", cx, cy - (outer + inner) / 2, outer, step / 2, top, -1.0)
            self._box(f"{name}_r{k}", cx + (outer + inner) / 2, cy, step / 2, inner, top, -1.0)
            self._box(f"{name}_l{k}", cx - (outer + inner) / 2, cy, step / 2, inner, top, -1.0)
        center_half = self.half - n * step
        return center_half

    def _build(self, kind, d, cx, cy, rng, level, col):
        name = f"terrain_l{level:02d}_{col:02d}_{kind}"
        x, y = self.xx, self.yy
        r = np.maximum(np.abs(x), np.abs(y))
        platform = r <= .5
        if kind == "flat":
            self._box(name, cx, cy, self.half, self.half, 0, -1.0)
            return 0.0
        if kind in ("stairs", "stairs_inv"):
            h = PEAK["step_height"] * d
            n = max(1, int((self.cell_size - 1.0) / (2 * .275)))
            if kind == "stairs":
                heights = [(k + 1) * h for k in range(n)]
                center_top = (n + 1) * h
            else:
                # mjlab's inverted pyramid translated so its low center is z=0.
                heights = [(n - k) * h for k in range(n)]
                center_top = 0.0
            ch = self._rings(name, cx, cy, heights)
            self._box(f"{name}_center", cx, cy, ch, ch, center_top, -1.0)
            step = (self.cell_size - 1.0) / (2 * n)
            for k, top in enumerate(heights):
                outer = self.half - k * step
                inner = outer - step
                self.height_maps[level, col, (r <= outer) & (r > inner)] = top
            self.height_maps[level, col, r <= ch] = center_top
            return center_top
        if kind == "boxes":
            self._box(f"{name}_base", cx, cy, self.half, self.half, 0, -1.0)
            width, nx = .45, int(np.ceil(self.cell_size / .45))
            heights = rng.uniform(0, PEAK["box_height"] * d, (nx, nx))
            for iy in range(nx):
                for ix in range(nx):
                    px, py = -self.half + (ix + .5) * width, -self.half + (iy + .5) * width
                    if max(abs(px), abs(py)) <= .65:
                        continue
                    self._box(f"{name}_{iy}_{ix}", cx + px, cy + py, width / 2, width / 2, heights[iy, ix], 0)
                    on_box = (np.abs(x - px) <= width / 2) & (np.abs(y - py) <= width / 2)
                    self.height_maps[level, col, on_box] = heights[iy, ix]
            return 0.0
        if kind == "rough":
            # fpm's reference noise range is positive; keep a flat central reset pad.
            z = rng.uniform(0, PEAK["rough_height"] * d, x.shape)
            z = np.where(platform, 0, z)
            self.height_maps[level, col] = z
            self._hfield(name, cx, cy, z)
            return 0.0
        if kind in ("slope", "slope_inv"):
            nx = (self.half - np.abs(x)) / self.half
            ny = (self.half - np.abs(y)) / self.half
            raw = PEAK["slope"] * d * self.half * nx * ny
            # mjlab clips a flat central platform at the height at r=platform/2.
            pf = PEAK["slope"] * d * self.half * ((self.half - .5) / self.half) ** 2
            raw = np.minimum(raw, pf)
            z = raw if kind == "slope" else pf - raw
            self.height_maps[level, col] = z
            self._hfield(name, cx, cy, z)
            return float(pf) if kind == "slope" else 0.0
        raise ValueError(kind)

    def xml(self):
        return ('<mujoco><compiler angle="radian"/><asset>' + ''.join(self.assets) +
                '</asset><worldbody><geom name="floor" type="plane" pos="0 0 -3" size="0 0 0.05"/>' +
                ''.join(self.geoms) + '</worldbody></mujoco>')

    def origins_for(self, level, num_envs):
        cols = np.arange(num_envs) % len(TERRAIN_TYPES)
        return self.origins[int(np.clip(level, 0, MAX_TERRAIN_LEVEL)), cols].copy()

    def describe(self):
        return {"levels": MAX_TERRAIN_LEVEL, "geometry_levels": 10, "level_1_factor": .1, "level_10": dict(PEAK),
                "types": TERRAIN_TYPES, "mixed": False, "hfields": self.hfield_count,
                "geoms": len(self.geoms), "reference": "mjlab 1.6.1 + fpm TRAINING_TERRAINS_CFG"}
