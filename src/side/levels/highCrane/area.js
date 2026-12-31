import { crane, end } from './level.js'

export const highCrane = {
  id: 45,
  kind: 'side',
  name: 'The High Crane',
  sideView: 'highCrane',
  offRoad: true,
  noGate: true,
  length: end,
  // Arrive from camp, or from the shrine once there is one. Drop `barred` when that trail opens.
  entrances: {
    craneSteps: { x: 0, s: 0, dx: 0, ds: -1, distance: 0 },
    shrineTrail: { x: 0, s: end, dx: 0, ds: 1, distance: 0, barred: true },
  },
  width: 2.45,
  straight: true,
  sky: 'sunset',
  title: 'Above the pit',
  goal: 'Climb the crane and release its brake',
  onward: 'Ride the great slab to the right',
  target: 'bell',
  enemies: [],
  points: [['bell', 0, crane.bell.x]],
}
