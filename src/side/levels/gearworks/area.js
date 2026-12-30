import { end, works } from './level.js'

export const gearworks = {
  id: 41,
  kind: 'side',
  phase: 4,
  name: 'Gearworks',
  sideView: 'gearworks',
  exit: 36,
  offRoad: true,
  noGate: true,
  length: end,
  // Arrive below the Grinding Floor's trapdoor, or from the Underwheel at the end of the tunnel.
  entrances: {
    millChute: { x: 0, s: 0, dx: 0, ds: -1, distance: 0 },
    maintenanceTunnel: { x: 0, s: end, dx: 0, ds: 1, distance: 0 },
  },
  width: 2.45,
  straight: true,
  sky: 'sunset',
  title: 'Under the stones',
  goal: 'Climb past the big gears and strike the shift bell',
  target: 'bell',
  enemies: [],
  points: [['bell', 0, works.bell.x]],
}
