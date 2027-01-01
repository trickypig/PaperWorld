import { millRoutes } from './mosswater.js'
import { marketClimb, quarrySpur } from './passages/quarryApproaches.js'
import { oldQuarry } from './clearings/oldQuarry/area.js'
import { boulderRun } from './passages/boulderRun/area.js'
import { cuttingFloor } from './clearings/cuttingFloor/area.js'
import { shrineTrail } from './passages/shrine/area.js'
import { highCrane } from './side/levels/highCrane/area.js'
import { quarryRim, shadedCut } from './clearings/starPit/approaches.js'
import { starPit } from './clearings/starPit/area.js'
import { hogbackLedge } from './clearings/hogbackLedge/area.js'
import { slateSteps } from './side/levels/slateSteps/area.js'
import { brokenRidge } from './side/levels/brokenRidge/area.js'

export const quarryLevels = {
  oldQuarry, boulderRun, cuttingFloor, highCrane, starPit, brokenRidge, marketClimb, quarrySpur, quarryRim, shadedCut,
  hogbackLedge, slateSteps, shrineTrail,
}

// Entrance keys only. The middle stop of a three-stop route is the road.
// Bell Hill belongs to cuttingFloor so the Foreman stays active during the climb.
export const quarryRoutes = {
  marketClimb: ['village', 'marketClimb', 'oldQuarry'],
  quarrySpur: millRoutes.quarrySpur,
  boulderRun: ['oldQuarry', 'boulderRun', 'cuttingFloor'],
  pitDescent: ['cuttingFloor', 'quarryRim'],
  lowerCut: ['quarryRim', 'shadedCut'],
  deepShaft: ['shadedCut', 'starPit'],
  grottoMouth: ['starPit', 'glowcapGrotto'],
  craneSteps: ['oldQuarry', 'highCrane'],
  shrineTrail: ['highCrane', 'shrineTrail', 'foxShrine'],
  ridgeClimb: ['oldQuarry', 'hogbackLedge'],
  slateStair: ['hogbackLedge', 'slateSteps'],
  ridgeTop: ['slateSteps', 'brokenRidge'],
  oreSlide: ['oldQuarry', 'brokenRidge'],
  frostPass: ['brokenRidge', 'frostpeak'],
}
