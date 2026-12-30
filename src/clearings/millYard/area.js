import { hub, sashRoutine } from '../../millRepair.js'
import { besideWater, ground, plank, race } from '../west/layout.js'

export const cellar = { x: plank, s: 14.2, dx: 0, ds: 1, distance: 2.7 }

// The fountain stands in the top of the duck pond, just off the road.
export const fountain = { x: -1, s: 2.2 }
export const flourStand = { x: -9.5, s: 1.8 }

// Steps climb from the bank to the boards of the loading dock, in front of the mill door.
export const dock = { x: 1, s: 12, height: 0.42, left: 0.3, right: 3.2, step: 0.8, back: 12.1 }
const onDock = (x, s) => x > dock.left && x < dock.right + dock.step && s < dock.back && s > race.s && besideWater(s, race)
const bank = ground(race, [
  [-3, 16, 6.4, 5.2], [12, 17, 2.7, 3.5], [6.2, 17, 3.1, 1.3],
  [cellar.x, cellar.s + 2, 3.3, 1.95],
  [flourStand.x, flourStand.s, 1.85, 0.95], [11, 2, 1.4, 0.85],
])
const unit = t => Math.max(0, Math.min(1, t))

export const millYard = {
  id: 28,
  kind: 'diorama',
  phase: 1,
  name: 'Mill Yard',
  title: 'Mosswater Mill',
  goal: 'Find the miller by the loading dock',
  width: 16,
  focus: { x: 1, s: 9 },
  // At the foot of the outside stairs.
  entrances: {
    waterside: cellar,
    loftStairs: { x: 8.2, s: 15, dx: 0, ds: 1 },
    loadingDock: { x: dock.x, s: dock.s, dx: 0, ds: 1, distance: 0.8 },
  },
  floor: (x, s) => bank(x, s) || onDock(x, s),
  // Level with the bank again just behind the steps.
  elevation: (x, s) => s < race.s + race.half ? 0 :
    dock.height * Math.min(unit((dock.right + dock.step - x) / dock.step), unit((dock.back + 0.5 - s) / 0.5)),
  routine: sashRoutine(hub),
  points: [['miller', 4.2, 13], ['well', fountain.x, fountain.s], ['coin', 6, 11.5], ['coin', 6, 9], ['coin', 6, 6.5]],
}
