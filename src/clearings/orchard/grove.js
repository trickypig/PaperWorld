// The Apple Orchard, south of Cider Gate and west of Frog Pool. Positive s is north, toward the gate.
// Everything the knight can bump into is listed here, so the scenery and the movement always agree.

// The abandoned cottage. Its front door is at x, s and it reaches `depth` behind that.
export const cottage = { x: 2, s: 6.7, angle: -0.12, half: 2.3, depth: 4.4 }

// Gaps in the boundary, where the paths to the next areas leave. The ground ends just past each one.
export const exits = [
  { to: 'Cider Gate', x: -6, s: 18, edge: 18.7 },
  { to: 'Frog Pool', x: 17.5, s: 4, edge: 18.2 },
]
const [north, east] = exits

// A field gate in the south wall, shut for now. The Reedlands can open it later.
export const fieldGate = { x: 4.2, s: -3.4, width: 2.5 }

// The treasure is out of sight behind the cottage. The healing apple sits on a stump in the far corner.
export const stump = { x: 13, s: 13.2, height: 0.53 }
export const treasures = [
  ['chest', 3, 13],
  // Pick the apple up from the grass in front of the stump.
  ['apple', stump.x, 12.5],
]

// A ring of stones around a patch of worn grass, with tin cups hung from the trees behind it.
// Walk around the ring from west to east and the falling apples play a rising tune.
export const ring = { x: -9.6, s: 1.9, radius: 2.35 }
const around = (a, distance) => [ring.x + Math.sin(a) * distance, ring.s + Math.cos(a) * distance]
export const stones = Array.from({ length: 9 }, (_, i) => {
  const [x, s] = around(0.35 + (i * Math.PI * 2) / 9, ring.radius)
  return { x, s, size: 0.3 + 0.08 * Math.sin(i * 2.4) }
})
export const cups = [392, 440, 523, 587, 659].map((note, i) => {
  const a = -1.62 + i * 0.68
  const [x, s] = around(a, 3.25), [treeX, treeS] = around(a, 5.6)
  return { x, s, treeX, treeS, note, height: 1.02 + i * 0.27 }
})

// The trodden paths. The first is the way from Cider Gate to Frog Pool.
export const paths = [
  [[-6, 21], [-6, 14.5], [-4.9, 9.8], [-2.8, 6.2], [0.4, 4.4], [6.5, 3.4], [12, 3.9], [21, 4]],
  [[-2.4, 5.6], [-5, 3.2], [-8, 2.2]],
  [[4.6, 3.6], [4.2, -5.5]],
]
export function pathDistance(x, s) {
  let nearest = Infinity
  for (const line of paths)
    for (let i = 1; i < line.length; i++) {
      const [ax, as] = line[i - 1], [bx, bs] = line[i]
      const dx = bx - ax, ds = bs - as
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (s - as) * ds) / (dx * dx + ds * ds)))
      nearest = Math.min(nearest, Math.hypot(x - ax - t * dx, s - as - t * ds))
    }
  return nearest
}

// Rows of trees curve around the cottage, leaving grassy lanes to wander between them.
export const trees = [6.1, 9.7, 13.3].flatMap((radius, row) => {
  const count = Math.round((radius * 2 * Math.PI) / 3)
  return Array.from({ length: count }, (_, i) => {
    const a = ((i + row * 0.37) * Math.PI * 2) / count
    const wobble = Math.sin(i * 7.3 + row * 4.1)
    return {
      x: cottage.x + Math.sin(a) * radius * 1.08 + wobble * 0.24,
      s: 8.9 + Math.cos(a) * radius + 0.24 * Math.cos(i * 5.7),
      size: 0.98 + wobble * 0.13,
    }
  })
}).filter(({ x, s }) =>
  x > -15 && x < 14.8 && s > -1.8 && s < 15.3 &&
  pathDistance(x, s) > 1.75 &&
  Math.hypot(x - ring.x, s - ring.s) > 7.3 &&
  treasures.every(([, tx, ts]) => Math.hypot(x - tx, s - ts) > 1.9))

export const props = [
  { type: 'crate', x: -1.6, s: 7.7, radius: 0.55 },
  { type: 'crate', x: -1.5, s: 8.8, radius: 0.5 },
  { type: 'barrow', x: 7.3, s: 5.9, radius: 0.85 },
]

const solids = [
  ...trees.map(({ x, s, size }) => [x, s, 0.62 * size]),
  ...cups.flatMap(({ x, s, treeX, treeS }) => [[x, s, 0.42], [treeX, treeS, 0.62]]),
  ...stones.map(({ x, s, size }) => [x, s, size + 0.2]),
  ...props.map(({ x, s, radius }) => [x, s, radius + 0.3]),
  [stump.x, stump.s, 0.62],
]

export function orchardFloor(x, s) {
  const inside = x > -15.9 && x < 15.4 && s > -2.6 && s < 16
  const lane = Math.abs(x - north.x) < 1.2 && s > 15 && s < north.edge
  const shore = Math.abs(s - east.s) < 1.3 && x > 14 && x < east.edge
  if (!inside && !lane && !shore) return false
  const dx = x - cottage.x, ds = s - cottage.s
  const u = dx * Math.cos(cottage.angle) + ds * Math.sin(cottage.angle)
  const v = ds * Math.cos(cottage.angle) - dx * Math.sin(cottage.angle)
  if (Math.abs(u) < cottage.half + 0.42 && v > -0.75 && v < cottage.depth + 0.42) return false
  return !solids.some(([a, b, radius]) => Math.hypot(a - x, b - s) < radius)
}
