"""Static single-terrain course, following mjlab 1.6.1 terrain conventions.

One column per terrain family, ten difficulty rows plus a flat row zero.  The
hardest row uses half of fpm's TRAINING_TERRAINS_CFG maxima.  Boxes are used for
prismatic terrain and normalized heightfields for rough/sloped terrain, as in
mjlab.  Geometry is immutable; curriculum changes only future reset origins.
"""
from __future__ import annotations

import numpy as np

TERRAIN_TYPES = (
    "stairs", "stairs_inv", "boxes", "rough", "slope", "slope_inv",
    "stones", "pit", "flat",
)
PEAK = dict(step_height=.125, box_height=.15, rough_height=.05,
            slope=.275, stone_height=.025, hole_depth=1.5,
            pit_depth=.2, gap_width=.2)


class TerrainCourse:
    def __init__(self, cell_size=4.0, grid_step=.05, seed=1234):
        self.cell_size = float(cell_size)
        self.half = self.cell_size / 2
        self.grid_step = float(grid_step)
        self.n = int(round(self.cell_size / self.grid_step)) + 1
        axis = np.linspace(-self.half, self.half, self.n)
        self.xx, self.yy = np.meshgrid(axis, axis, indexing="xy")
        self.origins = np.zeros((11, len(TERRAIN_TYPES), 3), np.float32)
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
            return 0.0
        if kind == "rough":
            # fpm's reference noise range is positive; keep a flat central reset pad.
            z = rng.uniform(0, PEAK["rough_height"] * d, x.shape)
            z = np.where(platform, 0, z)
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
            self._hfield(name, cx, cy, z)
            return float(pf) if kind == "slope" else 0.0
        if kind == "stones":
            self._box(f"{name}_center", cx, cy, .5, .5, 0, -1.0)
            width, pitch = .3, .5
            for iy in range(int(self.cell_size / pitch)):
                for ix in range(int(self.cell_size / pitch)):
                    px = -self.half + (ix + .5) * pitch
                    py = -self.half + (iy + .5) * pitch
                    if max(abs(px), abs(py)) < .75:
                        continue
                    top = rng.uniform(-PEAK["stone_height"] * d, PEAK["stone_height"] * d)
                    self._box(f"{name}_{iy}_{ix}", cx + px, cy + py, width / 2, width / 2,
                              top, -PEAK["hole_depth"] * d)
            return 0.0
        if kind == "pit":
            self._box(f"{name}_center", cx, cy, .5, .5, 0, -1.0)
            ground, gap, outer = .6, PEAK["gap_width"] * d, self.half
            band = 0
            while outer > .5 + 1e-6:
                width = ground if band % 2 == 0 else gap
                inner = max(.5, outer - width)
                if band % 2 == 0:  # solid square ring; the following gap has no geometry
                    self._box(f"{name}_t{band}", cx, cy + (outer + inner) / 2, outer, (outer - inner) / 2,
                              0, -PEAK["pit_depth"] * d)
                    self._box(f"{name}_b{band}", cx, cy - (outer + inner) / 2, outer, (outer - inner) / 2,
                              0, -PEAK["pit_depth"] * d)
                    self._box(f"{name}_r{band}", cx + (outer + inner) / 2, cy, (outer - inner) / 2, inner,
                              0, -PEAK["pit_depth"] * d)
                    self._box(f"{name}_l{band}", cx - (outer + inner) / 2, cy, (outer - inner) / 2, inner,
                              0, -PEAK["pit_depth"] * d)
                outer, band = inner, band + 1
            return 0.0
        raise ValueError(kind)

    def xml(self):
        return ('<mujoco><compiler angle="radian"/><asset>' + ''.join(self.assets) +
                '</asset><worldbody><geom name="floor" type="plane" pos="0 0 -3" size="0 0 0.05"/>' +
                ''.join(self.geoms) + '</worldbody></mujoco>')

    def origins_for(self, level, num_envs):
        cols = np.arange(num_envs) % len(TERRAIN_TYPES)
        return self.origins[int(np.clip(level, 0, 10)), cols].copy()

    def describe(self):
        return {"levels": 10, "level_1_factor": .1, "level_10": dict(PEAK),
                "types": TERRAIN_TYPES, "mixed": False, "hfields": self.hfield_count,
                "geoms": len(self.geoms), "reference": "mjlab 1.6.1 + fpm TRAINING_TERRAINS_CFG"}
