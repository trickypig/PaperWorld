import { exits } from '../clearings/layout.js'
import { zones } from '../zones.js'

// How far past the first ledge's start or the bell the knight walks to reach a way out.
const past = 1.2

// The way out of a side view that `s` has reached, if that area opens onto paths. A way out with a
// `ride` is taken from the moving platform of that name instead, once it is down at `exitBelow`.
export function sideExit(i, s, floor) {
  const { offRoad, length } = zones[i]
  if (!offRoad) return
  return exits(i).find(o => o.ride ? floor?.part === o.ride && floor.y <= floor.exitBelow : (o.ds < 0 ? s <= o.s - past : s >= length + past))
}
