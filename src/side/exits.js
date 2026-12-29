import { exits } from '../clearings/layout.js'
import { zones } from '../zones.js'

// How far past the first ledge's start or the bell the knight walks to reach a way out.
const past = 1.2

// The way out of a side view that `s` has reached, if that area opens onto paths.
export function sideExit(i, s) {
  const { offRoad, length } = zones[i]
  if (!offRoad) return
  return exits(i).find(o => (o.ds < 0 ? s <= o.s - past : s >= length + past))
}
