import { end, landing, loft } from './level.js'

export const sackLoft = {
  id: 39,
  kind: 'side',
  phase: 3,
  name: 'Sack Loft',
  sideView: 'sackLoft',
  exit: 28,
  offRoad: true,
  noGate: true,
  length: end,
  // Arrive at the loading window, or at the top of the stairs.
  entrances: {
    quarryShelf: { x: 0, s: 0, dx: 0, ds: -1, distance: 0 },
    // Up from the Grinding Floor beside the shaft. Leave by riding the hoist.
    hoist: { x: 0, s: landing, dx: 0, ds: 1, distance: 0, ride: 'hoist' },
    loftStairs: { x: 0, s: end, dx: 0, ds: 1, distance: 0 },
  },
  rideName: 'cargo hoist’s ride',
  width: 2.45,
  straight: true,
  sky: 'sunset',
  title: 'Among the rafters',
  goal: 'Climb to the bell in the middle of the loft',
  target: 'bell',
  enemies: [],
  points: [['bell', 0, loft.bell.x]],
}
