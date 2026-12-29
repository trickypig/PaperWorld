import { ground, plank, race } from '../west/layout.js'

export const cellar = { x: plank, s: 14.2, dx: 0, ds: 1, distance: 2.7 }

// The fountain stands in the top of the duck pond, just off the road.
export const fountain = { x: -1, s: 2.2 }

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
  entrances: { waterside: cellar, loftStairs: { x: 8.2, s: 15, dx: 0, ds: 1 } },
  floor: ground(race, [
    [-3, 16, 6.4, 5.2], [12, 17, 2.7, 3.5], [6.2, 17, 3.1, 1.3],
    [cellar.x, cellar.s + 2, 3.3, 1.95],
    [-9, 5, 1.6, 0.9], [11, 2, 1.4, 0.85],
  ]),
  points: [['miller', 4.2, 13], ['well', fountain.x, fountain.s], ['coin', 6, 11.5], ['coin', 6, 9], ['coin', 6, 6.5]],
}
