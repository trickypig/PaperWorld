import { landing } from './level.js'

export const sackLoft = {
  id: 39,
  kind: 'side',
  phase: 3,
  name: 'Sack Loft',
  sideView: 'sackLoft',
  exit: 28,
  offRoad: true,
  noGate: true,
  length: 63,
  // Arrive at the loading window, or at the top of the stairs beside the bell.
  entrances: {
    quarryShelf: { x: 0, s: 0, dx: 0, ds: -1, distance: 0 },
    // Up from the Grinding Floor beside the shaft. Leave by riding the hoist.
    hoist: { x: 0, s: landing, dx: 0, ds: -1, distance: 0, ride: 'hoist' },
    loftStairs: { x: 0, s: 63, dx: 0, ds: 1, distance: 0 },
  },
  width: 2.45,
  straight: true,
  sky: 'sunset',
  title: 'Among the rafters',
  goal: 'Cross the rafters and hanging sacks to the cargo hoist',
  target: 'bell',
  enemies: [],
  points: [['bell', 0, 63]],
}
