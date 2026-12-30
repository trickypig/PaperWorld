// The quarry cuts alternate east and west. A flat landing joins each pair.
export const cuts = [4, 18, 32]
const halfWidth = 1.95
export const drop = 4.4
export const span = 6
export const entrances = {
  pitDescent: { x: -9, s: 0, dx: 0, ds: -1, distance: 4 },
  grottoMouth: { x: 9, s: 44, dx: 0, ds: 1, distance: 3.2 },
}
export const print = { x: 8.6, s: 36.5 }
export const cache = { x: 18.4, s: 18 }
export const gap = { x: 13.6, s: cache.s, w: 1.2, d: 3.5 }
export const clamp = t => Math.min(1, Math.max(0, t))

export function elevation(x, s) {
  const i = s < 11 ? 0 : s < 25 ? 1 : 2
  const across = clamp(0.5 + (i === 1 ? -x : x) / (2 * span))
  return -(i + across) * drop
}

// The only unguarded edge is the broken spur. Motion can cross the gap,
// but a saved knight needs solid rock underfoot.
export function crossing(x, s) {
  const [top, middle, bottom] = cuts
  // Keep the end of each landing flush with the ramp. A player holding
  // north until they stop can turn straight onto the next cut.
  if (Math.abs(x) <= span) return cuts.some(at => s >= at - halfWidth && s <= at + halfWidth)
  if (x < -span && x >= -12) return (s >= 0 && s <= top + halfWidth) ||
    (s >= middle - halfWidth && s <= bottom + halfWidth)
  if (x > span && x <= 12.4) return (s >= top - halfWidth && s <= middle + halfWidth) ||
    (s >= bottom - halfWidth && s <= 41.5) ||
    (Math.abs(x - entrances.grottoMouth.x) < 1.8 && s > 41.5 && s <= entrances.grottoMouth.s - 1.15)
  return x > 12.4 && x <= 20.1 && s >= cache.s - halfWidth && s <= cache.s + halfWidth
}

export const floor = (x, s) => crossing(x, s) && Math.abs(x - gap.x) >= gap.w
