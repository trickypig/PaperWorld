import { riverScenery } from './river/scenery.js'
import { sentinelScenery } from './sentinel/scenery.js'
import { loftScenery } from './sackLoft/scenery.js'
import { gearworksScenery } from './gearworks/scenery.js'
import { craneScenery } from './highCrane/scenery.js'
import { slateScenery } from './slateSteps/scenery.js'
import { ridgeScenery } from './brokenRidge/scenery.js'
import { stiltScenery } from './stiltWalk/scenery.js'
import { boughScenery, iceScenery } from './snowbell/scenery.js'
import { glacierScenery } from './glacier/scenery.js'
import { highScenery } from './highBoards/scenery.js'
import { bedsScenery } from './blottingBeds/scenery.js'

// Each builds an area from its scene and the run, and returns animate(dt, reduce, camera).
export const sceneries = {
  river: riverScenery, sentinel: sentinelScenery, sackLoft: loftScenery, gearworks: gearworksScenery, highCrane: craneScenery,
  slateSteps: slateScenery, brokenRidge: ridgeScenery, stiltWalk: stiltScenery, highBoards: highScenery, blottingBeds: bedsScenery,
  longBough: boughScenery, rimefall: iceScenery, hangingGlacier: glacierScenery,
}
