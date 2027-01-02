// Postman's Ford, in the coordinates of a save. Its stones, its banks and its footing all read this.
// Positive s is north. The Sodden Mile comes in from the west, and Lantern Wood is across the water to the east.

// Mud and trodden reeds, as [x, s, radius across, radius along].
export const banks = {
  west: [-13.2, 13.4, 4.9, 3.5],
  neck: [-12.2, 10.1, 3.6, 2.6],
  reedbed: [-12.8, 7.2, 4, 3.9],
  east: [12, 12.6, 4.7, 4.6],
  spit: [10.5, 4.1, 2.2, 5.7],
  edge: [5.5, -1.5, 6.7, 2.6],
  islet: [1.3, 18, 2.1, 1.5],
}
// Boards on stilts, as [x, s, half-width, half-depth].
export const boards = {
  road: [-17.8, 13.4, 2.6, 1.3],
  bridge: [18, 13, 2.6, 1.15],
  nest: [-3.1, -1.6, 3.5, 1.05],
}

// The ford. Three ruled lines of stones, which look like writing from the far bank. The dark ones fill the gaps
// between the words, and the ones between two lines are the tails of letters.
export const lines = [14.2, 10.8, 7.4]
const row = (s, xs, dark = false) => xs.map(x => ({ x, s, dark }))
export const stones = [
  ...row(lines[0], [-8.1, -6.3, -4.5]), ...row(lines[0], [-2.7], true), ...row(lines[0], [-0.9, 0.9, 2.7]),
  ...row(lines[0], [4.5], true), ...row(lines[0], [6.2, 7.6]),
  ...row(lines[1], [-4.5, -2.7, -0.9, 0.9]), ...row(lines[1], [2.7], true), ...row(lines[1], [4.5, 6.2, 7.6]),
  ...row(lines[2], [-9, -7.2, -5.4, -3.6]), ...row(lines[2], [-1.8, -0.2], true), ...row(lines[2], [1.3, 3.1, 4.9, 6.7, 8.5]),
  { x: -4.7, s: 12.5 }, { x: 1.1, s: 9.1 },
  // The snail's way home.
  { x: 1.1, s: 12.5, dark: true }, { x: 1.1, s: 15.9, dark: true },
  // Under the old walk.
  ...row(4.5, [8.1, 6.3, 4.5, 2.7, 0.9]),
]
export const stoneSize = 1.02
// What is left of the old post walk, on its stilts. From above, its boards cover the stones just north of it.
export const oldWalk = { from: 9.6, to: -1.2, s: 2.7, y: 2.45, half: 0.95 }

export const office = { x: 12.2, s: 18.8 }
export const counter = { x: 9.3, s: 15.5, radius: 0.75 }
// Where the damp post is hung up to dry.
export const washing = { x: 14.2, s: 10.6, half: 1.35 }
export const reedRow = [-15.6, -14.4, -13.2, -12, -10.8].map(x => [x, 6])
export const snail = { x: 1.9, s: 17.8 }
// The box on the snail's last address.
export const perch = { x: -0.2, s: 12.2 }
export const stump = { x: -3.9, s: 5.7 }
// At the water's edge, where somebody once put up a garden gate with a number on it. There's nothing behind it.
export const sheet = { x: 5.9, s: 0.5 }
export const rush = { x: 4.1, s: 0.3 }
export const gate = { x: 2.2, s: -3.2, half: 0.62 }

// Where each pike leaps across a line: between two stones, never over one.
export const lanes = [
  { x: -1.8, from: 9.1, to: 12.6 }, { x: 4, from: 9.2, to: 5.6 }, { x: -7.2, from: 16, to: 12.5 },
]

// Mr. Dace's round, a leg at a time. He has never needed a dark stone.
const over = [[10.6, 9.4], [10, 7.6], [8.5, 7.4], [1.3, 7.4], [1.1, 9.1], [0.9, 10.8]]
const on = [[-4.5, 10.8], [-4.7, 12.5], [-4.5, 14.2], [-8.1, 14.2]]
const down = [[8.5, 7.4], [10, 7.4], [10.5, 5.6], [10.4, 0.8], [8.6, -1.5]]
export const home = { x: 11.3, s: 15 }
export const stops = [
  { x: -11.3, s: 11.1, facing: [-13.2, 6.2] },
  { x: -0.7, s: 10.8, facing: [perch.x, perch.s] },
  { x: 2, s: -2.3, facing: [gate.x, gate.s] },
  { ...home, facing: [home.x - 1, home.s - 3] },
]
const at = ({ x, s }) => [x, s]
export const legs = [
  [at(home), ...over, ...on, [-10.2, 12.9], at(stops[0])],
  [at(stops[0]), [-10.2, 12.9], ...on.toReversed(), at(stops[1])],
  [at(stops[1]), [0.9, 10.8], [1.1, 9.1], [1.3, 7.4], ...down, at(stops[2])],
  [at(stops[2]), ...down.toReversed().slice(0, -2), [10.6, 9.4], at(home)],
]

// What nobody can walk through, as [x, s, radius].
export const solid = [
  [office.x - 1.1, office.s, 2.1], [office.x + 1.1, office.s, 2.1], [counter.x, counter.s, counter.radius],
  [rush.x, rush.s, 0.3], [sheet.x - 0.7, sheet.s, 0.5], [sheet.x, sheet.s, 0.5], [sheet.x + 0.7, sheet.s, 0.5],
  ...[-1, 0, 1].map(k => [gate.x + k * gate.half, gate.s, 0.36]),
  ...[-1, 1].map(k => [washing.x + k * washing.half, washing.s, 0.3]),
]

const body = 0.34
const within = ([x0, s0, w, d], x, s) => Math.abs(x - x0) <= w - body && Math.abs(s - s0) <= d - body
const upon = ([x0, s0, w, d], x, s) => Math.hypot((x - x0) / (w - body), (s - s0) / (d - body)) <= 1
const ashore = (x, s) => Object.values(boards).some(o => within(o, x, s)) || Object.values(banks).some(o => upon(o, x, s))
export const floor = (x, s) => !solid.some(([u, v, r]) => Math.hypot(x - u, s - v) < r) &&
  (ashore(x, s) || stones.some(o => Math.hypot(x - o.x, s - o.s) <= stoneSize))

// Every edge here is a curve. Somebody who runs into one is turned along it by the least that will do.
const turns = [0.3, 0.6, 0.9, 1.2].flatMap(a => [a, -a])
export function slide(x, s, from) {
  const dx = x - from.x, ds = s - from.s
  for (const a of turns) {
    const k = Math.cos(a), sin = Math.sin(a), spot = { x: from.x + (dx * k - ds * sin) * k, s: from.s + (dx * sin + ds * k) * k }
    if (floor(spot.x, spot.s)) return spot
  }
}

// The stone underfoot, as its place in the list, or -1 on a bank or on boards.
export function stoneAt(x, s) {
  if (ashore(x, s)) return -1
  let best = -1, near = stoneSize
  stones.forEach((o, n) => {
    const d = Math.hypot(x - o.x, s - o.s)
    if (d <= near) [best, near] = [n, d]
  })
  return best
}

// Its order is part of the save ID. The Bittern lives third from the left, and can't see the post road.
export const foes = [['bittern', -13.2, 6.2, { beat: p => p.s < 10.3 && p.x < -8.6, angle: 0.2 }]]

export const entrances = {
  soddenMile: { x: -18.9, s: 13.4, dx: -1, ds: 0, distance: 3 },
  nestPath: { x: -5.6, s: -1.6, dx: -1, ds: 0, distance: 2.6 },
  lowerBridge: { x: 19.1, s: 13, dx: 1, ds: 0, distance: 3 },
}
// Saves number these in order. Mr. Dace is drawn wherever his round has got to. See round.js.
export const points = [
  ['dace', home.x, home.s], ['snail', snail.x, snail.s], ['rush', rush.x, rush.s], ['ledger', counter.x, counter.s],
  ['sealed', stump.x, stump.s], ['heartPiece', 2.7, 4.6], ['chest', 0.3, 18.2],
  ...[[-6.3, 14.2], [-0.9, 14.2], [2.7, 14.2], [-3.6, 10.8], [0, 10.8], [3.6, 10.8], [-7.2, 7.4], [2.2, 7.4], [5.8, 7.4],
    [10.6, 5.4], [10.6, 3.6], [6.3, 4.5]].map(o => ['coin', ...o]),
]
