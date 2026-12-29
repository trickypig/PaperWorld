import { aroundTower, elevation, exits, hillFloor, outlook } from './layout.js'

export const windmillHill = {
  id: 37,
  kind: 'diorama',
  phase: 3,
  name: 'Windmill Hill',
  title: 'The high country',
  goal: 'Climb the abandoned windmill and find the ore cable',
  width: 16,
  entrances: Object.fromEntries(exits.map(o => [o.path, o])),
  floor: hillFloor,
  elevation,
  outlook,
  light: { haze: '#f3b088', near: 30, far: 110, sun: [-11, 23, 5], target: [1, 0, -7], span: 24, reach: 140 },
  // Coins lead up the steps to the chest at the end of the gallery.
  points: [
    ...[0.7, 1.2, 1.7].map(a => ['coin', ...aroundTower(a, 3.05)]),
    ['chest', ...aroundTower(2.95, 3.8)],
  ],
}
