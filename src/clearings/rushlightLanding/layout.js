// Rushlight Landing, in the coordinates of a save. Its boards, its banks and its footing all read this.
// Positive s is north, toward the steps up to Badger Village.

// Boards on stilts, as [x, s, half-width, half-depth].
export const boards = {
  steps: [0, 19.4, 1.75, 3.5],
  westBridge: [-7.4, 12.2, 3.7, 1.05],
  eastBridge: [7.3, 12.2, 3.6, 1.05],
  west: [-13.2, 12.6, 3.3, 2.9],
  east: [13, 12.8, 3.5, 3],
  pier: [0, 3.6, 1.35, 5.6],
  // Out to the old post road.
  road: [17.9, 12.4, 2.4, 1.05],
}
// The papermakers' yard is round.
export const yard = { x: 0, s: 12.6, radius: 4.9 }
// Banks of mud and reeds, as [x, s, radius across, radius along].
export const banks = {
  path: [12.8, 7.6, 2.2, 4],
  spit: [13, 2, 4.4, 3.8],
  lane: [-13.4, 6.2, 1.35, 5],
  corner: [-13.4, 1.6, 2.5, 2.3],
}
// Flat stones from the pier across to the quiet corner.
export const stones = [[-1.95, 2.6], [-3.7, 3], [-5.5, 2.5], [-7.3, 2.2], [-9.1, 2.6], [-10.7, 2.1]]
export const stoneSize = 1.02

// Each sheet hangs in a frame that faces the water, with its rush standing beside it.
export const sheets = [
  { x: 3.6, s: 16.9, rush: { x: 2, s: 15.9 }, picture: 'nest', text: 'A chick and his shadow, sharing a fish' },
  { x: -14.9, s: 15.5, rush: { x: -13, s: 14.7 }, picture: 'water', text: 'Two herons at the edge of the water. One is the right way up' },
  { x: 10, s: 3.1, rush: { x: 11.5, s: 2.4 }, picture: 'evening', text: 'Evening. His shadow reaches right across the sheet, and only just touches his feet' },
]

export const sedge = { x: 11.2, s: 14.4 }
export const teasel = { x: -15.2, s: 11.2 }
export const vat = { x: -2.5, s: 14.3, radius: 1.3 }
export const hammer = { x: -3.3, s: 10.3, radius: 0.85 }
export const bales = { x: 15.4, s: 13.9, radius: 1.1 }
// A boat with nobody in it, for the day the mill wheel turns.
export const towboat = { x: 3.9, s: 4.6 }

// What nobody can walk through, as [x, s, radius].
export const solid = [
  [vat.x, vat.s, vat.radius], [hammer.x, hammer.s, hammer.radius], [bales.x, bales.s, bales.radius],
  [sedge.x, sedge.s, 0.62], [teasel.x, teasel.s, 0.62],
  ...sheets.map(({ rush }) => [rush.x, rush.s, 0.4]),
  [sheets[2].x, sheets[2].s, 1.1],
]

const body = 0.34
const over = ([x0, s0, w, d], x, s) => Math.abs(x - x0) <= w - body && Math.abs(s - s0) <= d - body
const upon = ([x0, s0, w, d], x, s) => Math.hypot((x - x0) / (w - body), (s - s0) / (d - body)) <= 1

export function floor(x, s) {
  if (solid.some(([u, v, r]) => Math.hypot(x - u, s - v) < r)) return false
  return Math.hypot(x - yard.x, s - yard.s) <= yard.radius - body ||
    Object.values(boards).some(o => over(o, x, s)) || Object.values(banks).some(o => upon(o, x, s)) ||
    stones.some(([u, v]) => Math.hypot(x - u, s - v) <= stoneSize)
}

// The steps climb toward the village.
const foot = 18.4, pitch = 0.42
export const elevation = (x, s) => Math.abs(x) < boards.steps[2] + 0.2 ? Math.max(0, s - foot) * pitch : 0

// [type, x, s, extra]. Nothing on the boards can be seen from a beat. Their order is part of the save IDs.
export const foes = [
  ['bittern', 13.8, 0.9, { beat: [-3, 8.4], angle: 0.35 }],
  ['bittern', -13.4, 4.9, { beat: [-2, 8.4], angle: -0.3 }],
]

export const entrances = {
  southSteps: { x: 0, s: 22, dx: 0, ds: 1, distance: 2.4 },
  stiltWalk: { x: 0, s: -1.4, dx: 0, ds: -1, distance: 3 },
  soddenMile: { x: 18.6, s: 12.4, dx: 1, ds: 0, distance: 3 },
}
// Saves number these in order.
export const points = [
  ...sheets.map(({ rush }) => ['rush', rush.x, rush.s]),
  ['sedge', sedge.x, sedge.s], ['teasel', teasel.x, teasel.s],
  ['chest', -13.6, 1],
  ['coin', 0, 7.2], ['coin', 0, 5.4], ['coin', 0, 3.6],
  ['coin', 5.9, 12.2], ['coin', 7.3, 12.2], ['coin', 8.7, 12.2],
  ['coin', -3.7, 3], ['coin', -7.3, 2.2], ['coin', -10.7, 2.1],
]
