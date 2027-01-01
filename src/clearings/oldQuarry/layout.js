// Quarry Camp, on a terrace above the pit. Positive s is north.
// Everything the knight can bump into is listed here, so the scenery and the movement agree.

const clamp = t => Math.max(0, Math.min(1, t))
const smooth = t => clamp(t) ** 2 * (3 - 2 * clamp(t))
const mix = (a, b, t) => a + (b - a) * t

// The ways out, facing dx, ds. `path` is the route key in quarry.js.
// Drop `barred` when a trail's next level opens.
export const exits = [
  { path: 'marketClimb', x: 6, s: 0, dx: 0, ds: -1 },
  { path: 'quarrySpur', x: -15, s: 3.6, dx: -1, ds: 0 },
  { path: 'craneSteps', x: 15, s: 6.5, dx: 1, ds: 0 },
  { path: 'ridgeClimb', x: -5, s: 17.6, dx: 0, ds: 1 },
  // At the foot of the chute, with the cable station close behind.
  { path: 'oreSlide', x: -14.4, s: 13.7, dx: 0, ds: 1, distance: 1.2 },
  { path: 'boulderRun', x: 9, s: 17.6, dx: 0, ds: 1 },
]
// Where each trail goes from there, as [x, s, height] corners.
export const trails = {
  marketClimb: [[6, 0, 0], [6, -5, -1.6], [9, -12, -5], [16, -20, -9]],
  quarrySpur: [[-15, 3.6, 0], [-20, 2.6, -1.4], [-25, -2, -4], [-29, -10, -8]],
  craneSteps: [[15, 6.5, 0], [18.5, 7.5, 1], [22, 11, 2.6], [23.5, 15.5, 3.6]],
  ridgeClimb: [[-5, 17.6, 0], [-5, 21, 0.6], [-6.2, 26, 3], [-9.5, 31, 6], [-8, 37, 8.6]],
  oreSlide: [[-14.4, 13.7, 0], [-14.4, 15.9, 0.3], [-14.4, 21, 5.6], [-15.6, 27, 11.5], [-18, 34, 17]],
  boulderRun: [[9, 17.6, 0], [9, 21, -0.7], [12, 27, -3.6], [19, 32, -7], [21.5, 39, -10], [17, 44, -12.6]],
}

// The camp stands on a level sheet of stone. Its edge is where `rim` reaches 1.
export const mesa = { x: 0, s: 9, width: 17, depth: 10.4 }
export const rim = (x, s) => ((x - mesa.x) / mesa.width) ** 4 + ((s - mesa.s) / mesa.depth) ** 4

// Rails from the gate of Boulder Run to the cable station.
const line = [[9, 19.3], [9, 16], [8.2, 13.8], [6, 12.3], [2, 11.7], [-3, 12], [-8, 11.7], [-12.2, 10.8]]
// Cut the corners twice to bend them.
const bend = points => [points[0], ...points.slice(1).flatMap((b, i) => {
  const a = points[i], at = t => [mix(a[0], b[0], t), mix(a[1], b[1], t)]
  return [at(0.25), at(0.75)]
}), points.at(-1)]
export const rails = bend(bend(line))

export const sundial = { x: 1, s: 7, radius: 1.7 }
export const table = { x: -6, s: 7.6 }
export const pegs = { x: -6, s: 9.6 }
export const tents = [{ x: -10, s: 15.3, size: 1, turn: 0.35 }, { x: 1.4, s: 15.5, size: 0.9, turn: -0.2 }]
// The ore cable leaves for Mosswater Mill from a tower at the western edge.
export const station = { x: -13.8, s: 10.4 }
// A bucket set down beside it.
export const parked = { x: -12.3, s: 11.6 }
export const mineCart = { x: 4, s: 11.95 }
export const winch = { x: 13.4, s: 10.4 }
export const lumber = { x: 11.4, s: 2.6 }
export const crates = [[-11.6, 1.9, 0.95], [-10.3, 1.4, 0.7], [1.9, 1.1, 0.75]]
export const chute = { x: -14.4, s: 15.2 }
// The boulder that came down the chute, on top of the sign that warned about it.
export const fallen = { x: -15.9, s: 12.7, size: 0.75 }

// [x, s, radius] of each thing to walk around.
export const solids = [
  [sundial.x, sundial.s, sundial.radius + 0.2],
  [table.x, table.s, 1.5], [table.x - 1, table.s + 1.2, 0.6], [table.x + 1, table.s + 1.2, 0.6], [pegs.x - 1.2, pegs.s, 0.72], [pegs.x, pegs.s, 0.72], [pegs.x + 1.2, pegs.s, 0.72],
  ...tents.map(o => [o.x, o.s, 2.1 * o.size]),
  [station.x, station.s, 1.5], [parked.x, parked.s, 0.75], [mineCart.x, mineCart.s, 1.15], [winch.x, winch.s, 1.5],
  [lumber.x - 0.9, lumber.s, 1], [lumber.x + 0.9, lumber.s, 1],
  ...crates.map(([x, s, size]) => [x, s, size * 0.6 + 0.3]),
  [chute.x, chute.s, 1.4], [fallen.x, fallen.s, fallen.size + 0.35],
]

export function campFloor(x, s) {
  const gate = exits.some(o => {
    const along = (x - o.x) * o.dx + (s - o.s) * o.ds, across = (x - o.x) * o.ds - (s - o.s) * o.dx
    return along <= 0.05 && along > -(o.distance ?? 3.5) - 0.5 && Math.abs(across) < 1.6
  })
  if (!gate && rim(x, s) > 0.72) return false
  return solids.every(([u, v, radius]) => Math.hypot(u - x, v - s) >= radius)
}

// Near the brink the camera sinks and looks out over the pit. At the western edge it turns to
// look down on Mill Yard. The rest of the camp is seen from the south, like other clearings.
export function outlook(x, s) {
  const west = smooth((-8.5 - x) / 4.5) * smooth((12.5 - s) / 3)
  const north = smooth((s - 10.5) / 4) * smooth((x + 1) / 5) * (1 - west)
  const view = (plain, pit, mill) => mix(mix(plain, pit, north), mill, west)
  return {
    yaw: view(0, 0.1, -1.05), tilt: view(0.56, 0.4, 0.47), distance: view(24, 20, 21),
    ahead: view(2.6, 7, 6), aside: 0,
  }
}
