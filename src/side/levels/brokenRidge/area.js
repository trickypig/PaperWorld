import { chest, end, ridge } from './level.js'

export const brokenRidge = {
  id: 47,
  kind: 'side',
  planned: true,
  name: 'The Broken Ridge',
  sideView: 'brokenRidge',
  offRoad: true,
  noGate: true,
  length: end,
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
