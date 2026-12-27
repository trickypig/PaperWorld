import { melee } from './melee.js'
import { bearing, enraged, statsOf } from './shared.js'

// Bosses release a ring of bolts with each strike, with gaps on the line to the knight.
export function boltRing(f, { p, fire }) {
  const { shots, enragedShots } = statsOf(f)
  const n = enraged(f) ? enragedShots : shots
  const a = bearing(f, p)
  for (let j = 0; j < n; j++) fire(f, a + (2 * Math.PI * (j + 0.5)) / n)
}

export const stag = {
  ...melee,
  strike(f, d, arena) {
    melee.strike(f, d, arena)
    boltRing(f, arena)
  },
}
