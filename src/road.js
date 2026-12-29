import { Cut, gold, shade, choose, TAU } from './paper.js'
import { lantern, banner, maple } from './village.js'
import { zones, center, roostHeight } from './story.js'
import { caveEdge } from './cavern.js'
import { skies } from './skies.js'
import { bankGap, opening } from './turning.js'

// One folded paving tile.
function pathTile(m, x, z, w, d, h, c, r) {
  const a = w * 0.488,
    b = d * 0.484,
    p = 0.067 + r() * 0.102
  const corners = [
    [-a + p, -b],
    [a - p, -b],
    [a, -b + p],
    [a, b - p],
    [a - p, b],
    [-a + p, b],
    [-a, b - p],
    [-a, -b + p],
  ]
  const pts = corners.map(([i, j]) => [x + i + r() * 0.021, h, z + j + r() * 0.019])
  const edge = [shade(c, 0.645), shade(c, 1.39)]
  for (let n = 0; n < 8; n++) {
    const a = pts[n],
      b = pts[(n + 1) % 8]
    const down = ([i, y, j]) => [i + (i - x) * 0.032, y - 0.03, j + (j - z) * 0.034]
    m.triangle([x, h, z], a, b, c)
    m.quad(a, b, down(b), down(a), edge[n < 4 ? 0 : 1])
  }
}

// Grass and the odd maple leaf along the verge.
function roadside(m, x, z, r, { grass, maple: color }) {
  for (let j = 0; j < 8; j++) {
    const dx = x + r() - 0.5,
      dz = z + r() - 0.5
    m.blade(
      [dx, 0, dz],
      [dx + r() - 0.5, 0.117 + r() * 0.593, dz],
      0.068 + r() * 0.064,
      choose(r, grass),
    )
  }
  if (r() < 0.56) maple(m, x, 0.115, z, 0.392 + r() * 0.23, color, r() - 0.5)
}

// A stretch of road from `start` to `end`, with whatever the area's `road` list adds to its sides.
// `roosts` holds the distances where a Bat hangs from a cave wall.
export function makeRoad(parent, i, start, end, r, roosts) {
  const z = zones[i],
    w = z.width,
    theme = skies[z.sky],
    has = (feature) => z.road?.includes(feature),
    { stone } = theme
  const ground = new Cut(),
    details = new Cut()
  const paving = z.paving ?? theme.paving
  for (let j = start; j < end; j++) {
    const x = center(i, j)
    ground.box(x, -0.222, -j, w * 2 + 0.38, 0.44, 1.09, theme.base)
    for (let row = 0; row < 2; row++) {
      for (let a = -w - r() * 0.62; a < w; ) {
        const size = 0.559 + r() * 0.67
        pathTile(
          ground,
          x + a + size / 2,
          -j + 0.25 - row * 0.5,
          size,
          0.5,
          0.017 + r() * 0.019,
          choose(r, paving),
          r,
        )
        a += size
      }
    }
    for (const sign of [-1, 1]) {
      const xx = x + sign * w
      // Nothing stands in the mouth of a side road.
      const open = opening(i, sign, xx, j, 1.9), verge = open ? new Cut() : details
      if (z.edge) caveEdge(details, z.edge, xx, -j, sign, r, center(i, j + 1) + sign * w, roosts.has(j))
      else if (has('curb'))
        verge.box(
          xx,
          0.069,
          -j,
          0.489,
          0.232,
          0.973,
          shade(stone, 0.828 + r() * 0.554),
          0,
          0,
          -Math.atan(center(i, j + 1) - x),
        )
      if (has('walls')) {
        if (j % 4 === 0) {
          details.box(xx, 0.459, -j, 0.559, 0.989, 0.541, stone)
          details.box(xx, 0.979, -j, 0.64, 0.137, 0.641, shade(stone, 1.36))
        }
        details.box(xx, 0.348, -j, 0.4, 0.539, 1.066, shade(stone, 0.9 + r() * 0.35))
        details.box(xx, 0.645, -j, 0.476, 0.122, 1.056, shade(stone, 1.26))
      }
      if (!z.edge && r() < 0.86) roadside(verge, xx - sign * 0.32, -j, r, theme)
      for (let q = 0; q < 5; q++) {
        const u = x + sign * (w - 0.178 - r() ** 2 * (w - 0.55)),
          v = -j + r() - 0.5
        const a = r() * TAU,
          s = 0.098 + r() * 0.211
        details.blade(
          [u, 0.049, v],
          [u + Math.sin(a) * s, 0.061, v + Math.cos(a) * s],
          s * 0.27,
          choose(r, theme.scraps),
          [0, 0, 0],
          [0, 1, 0],
        )
      }
      if (has('banks')) {
        const bank = bankGap(i, sign, j) ? new Cut() : details
        bank.rings(
          xx + sign * 3.4,
          0,
          -j,
          [
            [-0.458, 4.1, 1.433],
            [0.072, 3.53, 1.36],
            [r() * 1.86 + 0.42, 1.806, 0.82, sign * 1.37],
          ],
          6,
          theme.bank,
        )
      }
      if (j % 8 === 0) {
        if (has('tallLanterns')) lantern(parent, xx - sign * 0.48, 2.274, -j, 0.86, true)
        if (has('lanterns')) lantern(parent, xx - sign * 0.48, 1.98, -j, 0.736, true)
        if (has('columns')) {
          details.tube(xx + sign * 0.61, 0, -j, 0.553, 6.7, '#303553', 8, 0.42)
          details.tube(xx + sign * 0.61, 0, -j, 0.835, 0.86, stone, 8)
          if (has('manyBanners') || j % 16 === 0) banner(details, xx + sign * 0.61, 5.73, -j + 0.667, 1.28)
        }
      }
    }
  }
  ground.mesh(parent, 0, 0, 0, undefined, false)
  details.mesh(parent)
}

// Short sections of vaulted ceiling leave the combat camera a clear view of the aisle.
export function batRoost(parent, i, bat) {
  const m = new Cut()
  const h = roostHeight + 0.52
  for (const side of [-1, 1]) {
    const x = side * bat.span
    const column = side * (zones[i].width + 0.61)
    m.box(x + side * 0.72, h + 0.16, 0, 2.48, 0.32, 1.4, '#595b80')
    m.box(x + side * 0.72, h + 0.36, 0, 2.63, 0.09, 1.51, gold)
    m.box(x + side * 0.72, h + 0.51, 0, 2.75, 0.22, 1.53, '#807d9d')
    for (const z of [-0.53, 0.53]) {
      m.beam([column, h - 1.55, z], [x + side * 0.64, h, z], 0.16, '#747499')
      m.beam([column, h + 1.9, z], [x, h + 0.55, z], 0.21, '#464864')
    }
    m.tube(x, h - 0.08, 0, 0.23, 0.1, gold, 8, 0.32)
  }
  m.mesh(parent, center(i, bat.s), 0, -bat.s)
}
