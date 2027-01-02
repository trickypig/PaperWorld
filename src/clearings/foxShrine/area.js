// The bridge lands at the foot of seven steps. A path crosses the landing
// from the quarry to the old maple on the east bank.
export const fox = { x: -1.82, s: 16.05 }
export const leaf = { x: 8.6, s: 11.1 }
export const bridge = { end: 8, half: 1.85 }
export const stairs = { start: 11.5, end: 14.3, half: 2.65, rise: 1.4 }
const title = 'A name in the leaves'
const goal = 'Meet the folded fox'

function floor(x, s) {
  const a = Math.abs(x)
  if (s < -0.25) return false
  if (s < bridge.end) return a < bridge.half - 0.32
  if (s < stairs.start) return x > -13.5 && x < 13.4
  if (x > 6 && x < 9.6) return s < 16.5
  if (s < stairs.end) return a < stairs.half - 0.3
  return a < 4.85 && s < 16.6 && Math.hypot(x - fox.x, s - fox.s) > 1.22
}

export function elevation(x, s) {
  if (s < bridge.end) return 0.72 * Math.sin(Math.PI * Math.max(0, s) / bridge.end)
  if (s < stairs.start || x > 5) return 0
  return stairs.rise * Math.min(1, (s - stairs.start) / (stairs.end - stairs.start))
}

export const foxShrine = {
  id: 54, kind: 'diorama', name: 'Fox Shrine', title, goal,
  width: 14, length: 18, sky: 'foxShrine',
  light: { haze: '#af89a4', near: 30, far: 46, sun: [-14, 21, -18], target: [0, 0, -10], span: 20 },
  entrances: {
    shrineTrail: { x: -13, s: 9.7, dx: -1, ds: 0 },
    mapleAscent: { x: 13, s: 9.7, dx: 1, ds: 0, distance: 2.3 },
    boughSteps: { x: 7.8, s: 16, dx: 0, ds: 1, distance: 2.1 },
    fireflyPath: { x: 0, s: 0, dx: 0, ds: -1, distance: 2.4 },
  },
  points: [['guardian', fox.x, fox.s], ['sunLeaf', leaf.x, leaf.s], ['chest', 2.64, 15.44]],
  floor, elevation,
  outlook(x, s) {
    const near = Math.min(1, Math.max(0, (s - 5) / 10))
    return { yaw: 0, tilt: 0.2 + near * 0.374, distance: 29 - near * 15.3, ahead: 12 - near * 10.15, aside: -x * 0.25 }
  },
  objective({ flags }) {
    if (flags.foxMemory) return [title, 'West to the High Crane · Two trails by the maple', null]
    if (flags.sunLeaf) return [title, 'Show the leaf to the fox', null]
    return [title, flags.metFox ? 'Look beneath the maple on the east bank' : goal, null]
  },
}
