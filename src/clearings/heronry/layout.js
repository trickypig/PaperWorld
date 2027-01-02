// The Heronry, in the coordinates of a save. Positive s is north, toward the High Boards.
//
// A stair winds one and a half times around the biggest tree, and tightens as it climbs. Places on it are
// given by `u`, how far around the knight has come in radians, and `off`, how far they are outside its
// middle. It starts at the south, where u is 0, and goes up by way of the east. Since each turn lies inside
// the one below, no two parts of it share a spot on the map.

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const smooth = t => clamp(t) ** 2 * (3 - 2 * clamp(t))
const mix = (a, b, t) => a + (b - a) * t
const turn = Math.PI * 2

export const tree = { x: 0, s: 17.4 }
export const stair = { from: -0.14, to: 3 * Math.PI, wide: 14, tighten: 0.987, half: 1.25 }
export const radius = u => stair.wide - stair.tighten * u
export const spot = (u, off = 0) => {
  const d = radius(u) + off
  return { x: tree.x + d * Math.sin(u), s: tree.s - d * Math.cos(u) }
}

// Old nests the stair runs through, flat and wide enough to fight on. `out` moves one off the middle.
export const nests = [
  { u: 1.2, size: 3, y: 2.3, out: 0 },
  { u: 3.26, size: 2.8, y: 6, out: -0.2 },
  { u: 4.75, size: 2.6, y: 8.2, out: 0 },
  { u: 7.35, size: 2.2, y: 11.2, out: -0.1 },
].map(o => ({ ...o, ...spot(o.u, o.out) }))
// The top of the trunk, with boards around it, and the sill that the stair comes in by.
export const top = { x: tree.x, s: tree.s, size: 3.6, y: 14.4 }
const sill = { x: tree.x, s: tree.s + 3.7, half: 1, deep: 1.1 }

const slope = [[0.2, 0], [0.94, nests[0].y], [1.46, nests[0].y], [3, nests[1].y], [3.53, nests[1].y], [4.46, nests[2].y],
  [5.04, nests[2].y], [7, nests[3].y], [7.7, nests[3].y], [9.12, top.y]]
export function height(u) {
  if (u <= slope[0][0]) return 0
  const k = slope.findIndex(([v]) => v > u)
  if (k < 0) return top.y
  const [[a, y0], [b, y1]] = [slope[k - 1], slope[k]]
  return mix(y0, y1, (u - a) / (b - a))
}

// Boards on stilts around the roots, as [x, s, half-width, half-depth].
export const boards = {
  walk: [-17, 12, 1.35, 12.6],
  dock: [-7.6, 1.4, 10.75, 2.1],
  stage: [-9, -2.7, 1.4, 3.4],
  east: [6.2, 1, 4.1, 1.2],
}

// The stair from the High Boards comes over the last of the reeds and down to the dock.
export const steps = { foot: 16.6, pitch: 0.4 }

// Where on the stair a spot is, or the closest turn of it.
export function along(x, s) {
  const dx = x - tree.x, ds = s - tree.s, d = Math.hypot(dx, ds), a = Math.atan2(dx, -ds)
  let best = { u: 0, off: Infinity }
  for (let u = a - turn; u <= stair.to; u += turn) {
    const off = d - radius(u)
    if (u >= stair.from && Math.abs(off) < Math.abs(best.off)) best = { u, off }
  }
  return best
}
const inNest = (x, s, grow) => nests.find(o => Math.hypot(x - o.x, s - o.s) <= o.size + grow)
export const atop = (x, s, grow = 0) => Math.hypot(x - top.x, s - top.s) <= top.size + grow ||
  Math.abs(x - sill.x) <= sill.half + grow && Math.abs(s - sill.s) <= sill.deep + grow
const on = ([u, v, w, d], x, s, grow) => Math.abs(x - u) <= w + grow && Math.abs(s - v) <= d + grow

export function elevation(x, s) {
  if (atop(x, s, 0.1)) return top.y
  const pad = inNest(x, s, 0.1)
  if (pad) return pad.y
  if (on(boards.walk, x, s, 0.2)) return Math.max(0, s - steps.foot) * steps.pitch
  const { u, off } = along(x, s)
  return Math.abs(off) <= stair.half + 0.35 ? height(u) : 0
}
// How far up the knight is, in radians around the tree. Nothing on the ground counts.
export function progress(x, s) {
  if (atop(x, s, 0.1)) return stair.to
  const { u, off } = along(x, s)
  return Math.abs(off) <= stair.half + 0.35 || inNest(x, s, 0.1) ? Math.max(0, u) : 0
}

// The two herons on guard. Each watches the stair from `from` up to `to`, where she is standing.
export const guards = [
  { from: 1.62, to: 3.02, ...spot(3.36, -1.75) },
  { from: 5.08, to: 7.04, ...spot(7.24, -1.45) },
]
// Treads that won't hold anybody for long.
export const rotten = [[3.68, 3.9], [4.12, 4.34], [5.36, 5.63], [5.95, 6.24], [6.5, 6.78]]
export const treadAt = (u, room = 0) => rotten.findIndex(([a, b]) => u > a - room / radius(a) && u < b + room / radius(b))

export const chicks = spot(7.62, -1.4)
export const sheet = { x: 2, s: tree.s - 1.3, turn: Math.PI - 0.5 }
export const rush = { x: 0.35, s: tree.s - 2.2 }
export const cradle = { x: -1.75, s: tree.s - 1.65, size: 0.95 }

// What nobody can walk through, as [x, s, radius].
export const solid = [
  ...guards.map(o => [o.x, o.s, 0.62]), [chicks.x, chicks.s, 0.75],
  [cradle.x, cradle.s, cradle.size + 0.1], [rush.x, rush.s, 0.3],
  [sheet.x - 0.65, sheet.s - 0.35, 0.6], [sheet.x + 0.65, sheet.s + 0.35, 0.6],
]

const body = 0.34
export function floor(x, s) {
  if (atop(x, s, -body)) return !solid.some(([u, v, r]) => Math.hypot(x - u, s - v) < r)
  const pad = inNest(x, s, -body)
  if (pad) return !solid.some(([u, v, r]) => Math.hypot(x - u, s - v) < r)
  return Math.abs(along(x, s).off) <= stair.half - body || Object.values(boards).some(o => on(o, x, s, -body))
}

// Rails and rims curve, so somebody who runs into one is turned along it. Gives the closest spot to `x`, `s` that
// they can stand on and could have reached in the same step.
export function slide(x, s, from) {
  const { u, off } = along(x, s), room = stair.half - body - 0.001, pad = inNest(x, s, 0.5), spots = []
  if (Math.abs(off) < stair.half + 0.5) spots.push(spot(u, clamp(off, -room, room)))
  if (pad) {
    const k = Math.min(1, (pad.size - body - 0.001) / Math.hypot(x - pad.x, s - pad.s))
    spots.push({ x: pad.x + (x - pad.x) * k, s: pad.s + (s - pad.s) * k })
  }
  const far = (o, x, s) => Math.hypot(o.x - x, o.s - s), step = far(from, x, s) + 0.001
  return spots.filter(o => floor(o.x, o.s) && far(o, from.x, from.s) <= step).sort((a, b) => far(a, x, s) - far(b, x, s))[0]
}

// On the ground, stand well back and look up at the tree. On the stair, look in at it from outside. At the
// top that means looking south, over everything else.
export function outlook(x, s) {
  const u = progress(x, s), start = smooth(u / 0.6), end = smooth((u - 8.2) / 1.1)
  const at = (ground, stair, top) => mix(mix(ground, stair, start), top, end)
  return {
    yaw: -u, tilt: at(0.23, 0.46, 0.25), distance: at(31, 21, 18),
    ahead: at(4, 3, 5.4), aside: at(clamp(-x * 0.42, -1, 7), 3, 0), lift: at(0, 0, 3.4),
  }
}

// A Bittern only sees whoever is on its own nest.
const beat = ([from, to]) => p => { const u = progress(p.x, p.s); return u > from && u < to }
// [type, x, s, extra]. Their order is part of the save IDs.
const bird = (u, off, range) => { const { x, s } = spot(u, off); return ['bittern', x, s, { beat: beat(range), angle: u }] }
export const foes = [bird(1.3, -1.1, [0.9, 1.5]), bird(4.82, -0.7, [4.44, 5.06])]

export const entrances = {
  nestStair: { x: -17, s: 23, dx: 0, ds: 1, distance: 2.6 },
  // Neither of these goes anywhere yet.
  nestPath: { x: 10, s: 1, dx: 1, ds: 0, barred: true },
  inkChannel: { x: -9, s: -5.6, dx: 0, ds: -1, barred: true },
}

const coins = (from, to, n, off = 0) => Array.from({ length: n }, (_, j) => spot(mix(from, to, j / (n - 1)), off)).map(o => ['coin', o.x, o.s])
const chest = spot(4.62, -1.5)
// Saves number these in order.
export const points = [
  ['rush', rush.x, rush.s], ['drafts', cradle.x, cradle.s], ['chest', chest.x, chest.s],
  ['coin', 7.4, 1], ['coin', 8.5, 1], ['coin', 9.4, 1],
  ...coins(0.4, 0.78, 3), ...coins(2, 2.7, 4), ...coins(3.79, 4.23, 2), ...coins(5.5, 6.64, 3), ...coins(8, 8.9, 4),
]
