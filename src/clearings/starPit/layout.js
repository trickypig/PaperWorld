// The quarry cuts alternate east and west. A flat landing joins each pair.
export const cuts = [4, 18, 32]
export const drop = 4.4
export const span = 6
export const entrances = {
  deepShaft: { x: -9, s: 0, dx: 0, ds: -1, distance: 4 },
  grottoMouth: { x: 9, s: 44, dx: 0, ds: 1, distance: 3.2 },
}
export const print = { x: 8.6, s: 36.5 }
export const cache = { x: 19.7, s: 16.55 }
export const clamp = t => Math.min(1, Math.max(0, t))

export function elevation(x, s) {
  const i = s < 11 ? 0 : s < 25 ? 1 : 2
  const across = clamp(0.5 + (i === 1 ? -x : x) / (2 * span))
  return -(i + across) * drop
}

// Left, right, near lip, far lip and depth of each landing.
export const benches = [
  [-12.7, -6, -1.4, 6.8, 0], [6, 12.48, 1.3, 20.8, 1],
  [14.75, 20.8, 15.6, 20.4, 1], [-12.7, -6, 15.2, 34.8, 2],
  [6, 13.1, 29.3, 45.2, 3],
]
export const fences = [[6.31, 7, 1], [-6.31, 21, 2]]
export const railLength = 7.74

function solid(x, s) {
  if (Math.abs(x) <= span && cuts.some(c => Math.abs(s - c) <= 2.54)) return true
  return benches.some(([l, r, a, b]) => x >= l && x <= r && s >= a && s <= b)
}

export function floor(x, s, margin = 0) {
  return solid(x, s) && (!margin || (solid(x - margin, s) && solid(x + margin, s) &&
    solid(x, s - margin) && solid(x, s + margin)))
}

export function crossing(x, s) {
  if (Math.abs(x - entrances.deepShaft.x) < 2.1 && s < 0.45) return false
  if (Math.abs(x - entrances.grottoMouth.x) < 2.8 && s > entrances.grottoMouth.s - 1.15) return false
  return !fences.some(([u, v]) => Math.abs(x - u) < 0.35 && s >= v && s <= v + railLength)
}
