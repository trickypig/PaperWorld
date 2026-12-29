// Boar Run, on the high bank north of Birch Bridge. Positive s is north.
// The way out to each neighbour, facing dx, ds.
export const exits = [
  { to: 'Birch Bridge', x: -2, s: -0.6, dx: 0, ds: -1 },
  { to: 'Lookout Oak', x: -12, s: 9, dx: -1, ds: 0 },
  { to: 'Old Post', x: 13.4, s: 7.5, dx: 1, ds: 0 },
]
export const stump = { x: 4, s: 10.5 }
export const log = { west: 7, east: 13, s: 7.5 }
export const gap = { x: -2, s: 2.75 }
export const patrol = { west: -5, east: 0.5, s: stump.s }
export const spawn = { x: gap.x, s: 4.5 }

export const rim = x => 14.7 - 0.038 * x * x + 0.42 * Math.sin(x * 1.5)
export const hollow = (x, s) => Math.hypot(x - stump.x, s - stump.s)
export const elevation = (x, s) => Math.max(-1.6, Math.min(0, (s - gap.s) * 0.4))

export function canStand(x, s) {
  if (s < gap.s) return Math.abs(x - gap.x) < 1 && s > -1.25
  if (x > log.west) return x < log.east + 1.4 && Math.abs(s - log.s) < 0.79
  if (x < -8.7) return x > -12.7 && Math.abs(s - 9) < 1.05
  return s < rim(x) && hollow(x, s) >= 1.43
}

// The patrol keeps clear of the steps, the fallen trunk and the lookout trail.
export function onRun(x, s) {
  return s >= 5.5 && s <= 13 && x >= -7.5 && x <= 4.25
}
