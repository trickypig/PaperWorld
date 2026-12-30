import { wheatfields } from './clearings/wheatfields/area.js'
import { flourRoad } from './passages/flourRoad/area.js'
import { millYard } from './clearings/millYard/area.js'
import { willowLane } from './passages/willowLane/area.js'
import { millersPond } from './clearings/millersPond/area.js'
import { river } from './side/levels/river/area.js'
import { underwheel } from './clearings/underwheel/area.js'
import { windmillHill } from './clearings/windmillHill/area.js'
import { quarryShelf } from './passages/quarryShelf/area.js'
import { sackLoft } from './side/levels/sackLoft/area.js'
import { grindingFloor } from './clearings/grindingFloor/area.js'
import { gearworks } from './side/levels/gearworks/area.js'

export const millLevels = {
  wheatfields, flourRoad, millYard,
  willowLane, millersPond, river, underwheel,
  windmillHill, quarryShelf, sackLoft,
  grindingFloor, gearworks,
}

// Shared, two-way entrance names for the finished district. A road in the middle
// of a route uses the route key for saves. Only paths in clearings/layout.js are open.
export const millRoutes = {
  westBridge: ['village', 'wheatfields'],
  flourRoad: ['wheatfields', 'flourRoad', 'millYard'],
  willowLane: ['wheatfields', 'willowLane', 'millersPond'],
  pondJetty: ['millersPond', 'reedlands'],
  spillway: ['millersPond', 'river'],
  paddleLanding: ['river', 'underwheel'],
  waterside: ['underwheel', 'millYard'],
  hillPasture: ['wheatfields', 'windmillHill'],
  quarryShelf: ['windmillHill', 'quarryShelf', 'sackLoft'],
  quarrySpur: ['quarryShelf', 'quarrySpur', 'oldQuarry'],
  loftStairs: ['sackLoft', 'millYard'],
  hoist: ['sackLoft', 'grindingFloor'],
  loadingDock: ['millYard', 'grindingFloor'],
  millChute: ['grindingFloor', 'gearworks'],
  maintenanceTunnel: ['gearworks', 'underwheel'],
  deliveryRoad: ['millYard', 'longBridge'],
  towboat: ['millYard', 'reedlands'], // after the repair
}
