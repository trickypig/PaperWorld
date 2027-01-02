import { wheatfields } from './wheatfields/area.js'
import { millYard } from './millYard/area.js'
import { windmillHill } from './windmillHill/area.js'
import { hillScenery } from './windmillHill/scenery.js'
import { millersPond } from './millersPond/area.js'
import { pondScenery } from './millersPond/scenery.js'
import { underwheel } from './underwheel/area.js'
import { underwheelScenery } from './underwheel/scenery.js'
import { grindingFloor } from './grindingFloor/area.js'
import { grindingScenery } from './grindingFloor/scenery.js'
import { fieldsScenery } from './wheatfields/scenery.js'
import { yardScenery } from './millYard/scenery.js'
import { birchScenery } from './birch/scenery.js'
import { ciderScenery } from './cider/scenery.js'
import { boarScenery } from './boar/scenery.js'
import { oakScenery } from './oak/scenery.js'
import { orchardScenery } from './orchard/scenery.js'
import { poolScenery } from './pool/scenery.js'
import { postScenery } from './post/scenery.js'
import { oldQuarry } from './oldQuarry/area.js'
import { campScenery } from './oldQuarry/scenery.js'
import { cuttingFloor } from './cuttingFloor/area.js'
import { floorScenery } from './cuttingFloor/scenery.js'
import { starPit } from './starPit/area.js'
import { quarryRim, shadedCut } from './starPit/approaches.js'
import { approachScenery } from './starPit/approachScenery.js'
import { pitScenery } from './starPit/scenery.js'
import { hogbackLedge } from './hogbackLedge/area.js'
import { hogbackScenery } from './hogbackLedge/scenery.js'
import { rushlightLanding } from './rushlightLanding/area.js'
import { landingScenery } from './rushlightLanding/scenery.js'
import { heronry } from './heronry/area.js'
import { heronryScenery } from './heronry/scenery.js'
import { longPunt } from './longPunt/area.js'
import { puntScenery } from './longPunt/scenery.js'
import { postmansFord } from './postmansFord/area.js'
import { fordScenery } from './postmansFord/scenery.js'
import { birch } from './birch/layout.js'
import { cider } from './cider/layout.js'
import { boarRun } from './boar/area.js'
import { oak } from './oak/layout.js'
import { orchard } from './orchard/layout.js'
import { pool } from './pool/layout.js'
import { post } from './post/area.js'
import { highlandScenery } from './highland/scenery.js'
import { snowLevels } from '../snowbell.js'
import { hollowScenery, peakScenery } from './snowbell/scenery.js'
import { foxShrine } from './foxShrine/area.js'
import { shrineScenery } from './foxShrine/scenery.js'

const builders = new Map([
  [foxShrine, shrineScenery],
  [snowLevels.highlandVillage, highlandScenery],
  [snowLevels.snowbellHollow, hollowScenery], [snowLevels.frostpeak, peakScenery],
  [cider, ciderScenery], [birch, birchScenery], [orchard, orchardScenery], [pool, poolScenery],
  [oak, oakScenery], [boarRun, boarScenery], [post, postScenery],
  [wheatfields, fieldsScenery], [millYard, yardScenery],
  [windmillHill, hillScenery],
  [millersPond, pondScenery], [underwheel, underwheelScenery],
  [grindingFloor, grindingScenery], [oldQuarry, campScenery],
  [quarryRim, parent => approachScenery(parent, quarryRim)], [shadedCut, parent => approachScenery(parent, shadedCut)],
  [cuttingFloor, floorScenery], [starPit, pitScenery],
  [hogbackLedge, hogbackScenery], [rushlightLanding, landingScenery], [heronry, heronryScenery],
  [postmansFord, fordScenery], [longPunt, puntScenery],
])

export const clearingScenery = (parent, i, area) => builders.get(area)(parent)
