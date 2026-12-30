import { campFloor, exits, outlook, table } from './layout.js'

export const oldQuarry = {
  id: 42,
  kind: 'diorama',
  name: 'Quarry Camp',
  title: 'The Old Quarry',
  goal: 'Find the sundial and the trail down to Boulder Run',
  width: 16,
  // Local ends of the routes in quarry.js. Only those in clearings/layout.js are open.
  entrances: Object.fromEntries(exits.map(o => [o.path, o])),
  floor: campFloor,
  elevation: () => 0,
  outlook,
  light: { haze: '#e2a592', near: 34, far: 120, sun: [-11, 23, 5], target: [1, 0, -7], span: 25, reach: 150 },
  // Coins follow the rails toward Boulder Run.
  points: [
    ['sundial', 1, 7],
    ['miner', table.x + 2.3, table.s - 0.7],
    ['coin', 5.4, 12.3], ['coin', 7.4, 13.3], ['coin', 8.8, 14.8],
  ],
}
