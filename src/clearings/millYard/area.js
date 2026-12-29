import { ground, race } from '../west/layout.js'

export const millYard = {
  id: 28,
  kind: 'diorama',
  phase: 1,
  name: 'Mill Yard',
  title: 'Mosswater Mill',
  goal: 'Find the miller by the loading dock',
  width: 16,
  focus: { x: 1, s: 9 },
  entrances: { waterside: { x: -6.7, s: 0.3, dx: 0, ds: -1 } },
  floor: ground(race, [
    [-3, 16, 6.4, 5.2], [12, 17, 2.7, 3.5],
    [-9, 5, 1.6, 0.9], [11, 2, 1.4, 0.85],
  ]),
  points: [['miller', 4.2, 13], ['coin', 6, 11.5], ['coin', 6, 9], ['coin', 6, 6.5], ['chest', -12, 14]],
}
