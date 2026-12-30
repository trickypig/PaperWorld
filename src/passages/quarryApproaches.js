export const marketClimb = {
  id: 48, kind: 'road', name: 'Market Climb', path: 'marketClimb',
  goal: 'Follow the ore buckets to the closed camp gate',
  length: 104, width: 4.6, surfaces: ['cobbles', 'cart'], scenery: 'quarry',
  climb: { from: 14, to: 86, height: 12 },
  foes: [['fox', 1, 20], ['moth', -1, 35], ['pebblePelt', 2, 54], ['rumbleRoll', -1.6, 75]],
  houses: [[9, -6], [-9, 3], [10, 10]],
  lamps: [[4, 5], [-4, 12], [4, 29], [-4, 67], [4, 98]], trees: [],
  fence: [[-1, 0, 28], [1, 14, 38], [-1, 48, 72], [-1, 80, 104]],
}

export const quarrySpur = {
  id: 49, kind: 'road', name: 'Quarry Spur', path: 'quarrySpur',
  goal: 'Follow the rails to the closed camp gate',
  length: 96, width: 4.4, surfaces: ['trail', 'cart'], scenery: 'quarry',
  climb: { from: 9, to: 79, height: 9 },
  foes: [['spider', -1, 19], ['pebblePelt', 2.2, 37], ['rumbleRoll', -2, 56], ['pebblePelt', -2, 78]],
  houses: [], lamps: [[4, 8], [-4, 28], [4, 63], [-4, 89]], trees: [],
  fence: [[-1, 0, 24], [-1, 30, 52], [-1, 60, 96]],
}
