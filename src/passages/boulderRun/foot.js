import { Cut, group, random } from '../../paper.js'
import { foreman } from '../../clearings/cuttingFloor/foreman.js'
import { quarry, seed } from '../../clearings/cuttingFloor/quarry.js'
import { opening } from '../../clearings/cuttingFloor/shift.js'
import { receding, sheet, sunlit, torn } from '../../clearings/oldQuarry/stone.js'
import { boulderRun } from './area.js'

// The Cutting Floor's entrance posts stand inside the lower gate's.
export const floor = boulderRun.length - 0.5

// The real yard waits below the gate, just as the knight will find it.
export function foot(parent, flags) {
  const yard = group(parent, 0, boulderRun.climb.height, -floor)
  const f = opening(flags.foremanResting)
  const { draw, hoist } = quarry(yard, random(seed), true), pose = foreman(yard)
  draw(f, true)
  // Strata carry the floor down to the bottom of the pit.
  const m = new Cut(), r = random(seed)
  for (let k = 0; k < 7; k++) {
    const shape = { x: 0, s: 9.5, width: 13.5 + k * 0.75, depth: 10 + k * 0.6, power: 8 }
    sheet(m, r, torn(r, shape, 60, 0.35), -2.15 - 2 * k, -0.15 - 2 * k, k > 2 ? receding : sunlit, { foil: 0.18 })
  }
  m.mesh(yard)
  return ({ p, turned }, reduce, time) => {
    // By here on the climb it is all behind the camera.
    yard.visible = !turned || p.s > 50
    hoist.visible = !turned
    f.time = time
    pose(f, 0, reduce, { flags })
  }
}
