import { trailDistance } from '../trail.js'

// Lookout Oak, on the hill north of Cider Gate. Positive s is north.
// Everything the knight can bump into is listed here,
// so the scenery and the movement always agree.

const clamp = t => Math.max(0, Math.min(1, t))
const smooth = t => clamp(t) ** 2 * (3 - 2 * clamp(t))

// The way out to each neighbour, facing dx, ds.
export const exits = [
  { to: 'Cider Gate', x: 0, s: -1.6, dx: 0, ds: -1 },
  { to: 'Boar Run', x: 13.2, s: 4.3, dx: 1, ds: 0 },
]
export const trails = [
  [[0, -26], [-1.2, -14], [0, -5], [0, -1.6], [-0.6, 3], [-2.6, 7.2], [-2.4, 11.6]],
  [[-0.6, 3], [5, 4.9], [13.2, 4.3], [18.5, 5.4], [20, 12], [19.5, 21], [21, 34.5]],
]
export const trailAt = (x, s) => trailDistance(trails, x, s)

// The edge of the hilltop. The land falls away outside it.
export const brow = [
  [-13, 2], [-8, -2], [-2.5, -3.2], [3, -3], [9, -1.6], [14.4, 1], [15, 7], [10.5, 8.4], [6.8, 8.9], [4.7, 9.9],
  [4.4, 13], [3.8, 15.6], [0, 17.2], [-6, 17.6], [-11.5, 15], [-14, 9],
]
const lip = [[...brow, brow[0]]]
function inside(x, s) {
  let odd = false
  for (let i = 0, j = brow.length - 1; i < brow.length; j = i++) {
    const [ax, as] = brow[i], [bx, bs] = brow[j]
    if (as > s !== bs > s && x < ((bx - ax) * (s - as)) / (bs - as) + ax) odd = !odd
  }
  return odd
}

// The hill stands this far above the woods. It slopes where a path climbs it, and drops sharply elsewhere.
export const drop = 6
export function land(x, s) {
  if (inside(x, s)) return 0
  const away = trailDistance(lip, x, s)
  const run = 3 + 8 * clamp(1 - (trailAt(x, s) - 1.2) / 4)
  return -drop * smooth(away / run) + 0.35 * Math.sin(x * 0.21) * Math.sin(s * 0.17) * clamp((away - run) / 6)
}

// Steps wind around the front of the trunk, from the west to a platform over the eastern brink.
// Angles run from west (0) through south to east (pi).
export const trunk = { x: 2, s: 11.5, radius: 2.35 }
export const deck = 4.4
export const stairs = { inner: trunk.radius, outer: 3.75, from: 0.2, to: 2.6 }
export const platform = { west: 4.9, east: 9.6, south: 10.1, north: 14.5 }
// A bough leads from the platform to a squirrel's nest, hidden in the leaves.
export const bough = [[9.3, 12.5], [15.2, 13.5]]
export const nest = { x: 15.4, s: 13.5, radius: 1.35 }

const around = (x, s) => ({ angle: Math.atan2(trunk.s - s, trunk.x - x), d: Math.hypot(x - trunk.x, s - trunk.s) })
const aloft = (x, s) =>
  (x > platform.west && x < platform.east && s > platform.south && s < platform.north) ||
  trailDistance([bough], x, s) < 0.62 || Math.hypot(x - nest.x, s - nest.s) < nest.radius

export function elevation(x, s) {
  if (aloft(x, s)) return deck
  const { angle, d } = around(x, s)
  if (angle > stairs.from && d > stairs.inner - 0.2 && d < stairs.outer + 0.05)
    return deck * clamp((angle - stairs.from) / (stairs.to - stairs.from))
  return land(x, s)
}

// How far into the view the knight has climbed, from 0 on the ground to 1 on the platform.
export const climbed = (x, s) => smooth(elevation(x, s) / deck)

// Lean the camera out over the valley during the climb. `yaw` turns it from north toward the east.
export function outlook(x, s) {
  const t = climbed(x, s), mix = (a, b) => a + (b - a) * t
  return { yaw: mix(0, 0.85), tilt: mix(0.58, 0.5), distance: mix(25, 21), ahead: mix(2.4, 4.2), aside: mix(0, 2.6) }
}

export const swing = { x: -4.6, s: 11.8, bar: 7, length: 6.35 }
export const lamps = [[-1, 7.4], [2.7, 1.6], [9.4, 6.3]]
export const boulders = [[-11, 5.4, 0.9], [-7.4, 0.9, 0.7], [7.2, 1.1, 0.75], [-10.9, 12.6, 0.8], [-1.5, 15.2, 0.6]]
export const bench = { x: 11.6, s: 6.6 }

const solids = [
  ...lamps.map(([x, s]) => [x, s, 0.45]),
  ...boulders.map(([x, s, size]) => [x, s, size + 0.35]),
  [bench.x - 0.5, bench.s, 0.6], [bench.x + 0.5, bench.s, 0.6],
]

export function oakFloor(x, s) {
  // The chest sits at the back of the nest.
  if (aloft(x, s)) return true
  const { angle, d } = around(x, s)
  if (d < trunk.radius) return false
  if (angle > stairs.from && d < stairs.outer) return true
  // The rail starts after the first two steps. Its gap is wider than one stride of a roll.
  if (angle > stairs.from + 0.18 && d < stairs.outer + 0.65) return false
  if (!inside(x, s) || trailDistance(lip, x, s) < 0.8 || (x > 2.6 && s > 8.9)) return false
  return solids.every(([u, v, radius]) => Math.hypot(u - x, v - s) >= radius)
}

export const oak = {
  name: 'Lookout Oak',
  goal: 'Climb above the trees',
  width: 17,
  floor: oakFloor,
  elevation,
  outlook,
  // Evening light from the southwest, and haze far enough off to see the whole valley.
  light: { haze: '#f3b088', near: 30, far: 120, sun: [-11, 23, 5], target: [1, 0, -7], span: 24, reach: 150 },
  // Coins lead up the steps. The chest is in the nest.
  points: [
    ...[0.75, 1.4, 2.05].map(a => ['coin', trunk.x - 3.05 * Math.cos(a), trunk.s - 3.05 * Math.sin(a)]),
    ['chest', nest.x + 0.5, nest.s + 0.1],
  ],
}
