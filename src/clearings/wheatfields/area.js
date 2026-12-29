import { ground, ditch } from '../west/layout.js'

export const wheatfields = {
  id: 27,
  kind: 'diorama',
  phase: 1,
  name: 'Wheatfields',
  title: 'The western road',
  goal: 'West to the mill · East to the village',
  width: 16,
  focus: { x: 0, s: 9 },
  entrances: { hillPasture: { x: 0.5, s: 17.4, dx: 0, ds: 1 } },
  floor: ground(ditch, [
    [6, 17, 3, 3], [-5, 12, 0.55, 0.5], [-10, 6, 1.45, 0.88],
    [9, 6.7, 1.5, 0.95], [-8, 15, 1.5, 1.1],
  ]),
  points: [['coin', 3, 6.2], ['coin', 3, 4], ['coin', 3, 1.8], ['chest', -11, 1.8]],
}
