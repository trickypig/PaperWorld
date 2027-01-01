import { chest, end, landing, ridge } from './level.js'

export const brokenRidge = {
  id: 47,
  kind: 'side',
  name: 'The Broken Ridge',
  sideView: 'brokenRidge',
  offRoad: true,
  noGate: true,
  length: end,
  // Arrive from Slate Steps, or beside the tub that runs to camp. Drop `barred` when Frostpeak's side opens.
  entrances: {
    ridgeTop: { x: 0, s: 0, dx: 0, ds: -1, distance: 0 },
    oreSlide: { x: 0, s: landing, dx: 0, ds: 1, distance: 0, ride: 'tub' },
    frostPass: { x: 0, s: end, dx: 0, ds: 1, distance: 0, barred: true },
  },
  rideName: 'ore tub’s ride',
  width: 2.45,
  straight: true,
  sky: 'sunset',
  title: 'The frost line',
  goal: 'Cross the ridge and free the ore slide',
  onward: 'Ride the ore tub down to Quarry Camp',
  target: 'bell',
  enemies: ridge.foes.map(f => f.type),
  foes: ridge.foes.map(({ type, x }) => [type, 0, x]),
  healthArea: 1,
  points: [['bell', 0, ridge.bell.x], ['chest', 0, chest.x]],
}
