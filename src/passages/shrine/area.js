export const shrineTrail = {
  id: 55, kind: 'road', path: 'shrineTrail', name: 'Shrine Trail',
  goal: 'Follow the ore cable into the pines',
  length: 80, width: 4.3, scenery: 'shrineTrail',
  surfaces: ['cobbles', 'trail'],
  climb: { from: 10, to: 62, height: 7 },
  foes: [['pebblePelt', -1, 21], ['moth', 1.2, 36], ['bellcat', -1.3, 53], ['fox', 1.3, 64]],
  houses: [], trees: [], lamps: [],
  fence: [[-1, -8, 16], [-1, 20, 38], [-1, 44, 56]],
}

export const fireflyPath = {
  id: 56, kind: 'road', path: 'fireflyPath', name: 'Firefly Path',
  goal: 'Follow the floating lights down to Lantern Wood',
  length: 88, width: 4.3, waves: 2, scenery: 'fireflyPath',
  sky: 'firefly', canopy: true,
  surfaces: ['trail', 'trail'],
  climb: { from: 13, to: 66, height: -5 },
  foes: [['bellcat', -1.5, 21], ['fox', 1.1, 37], ['spider', -1.2, 53], ['moth', 0.8, 71]],
  houses: [], trees: [], lamps: [[4, 73], [-4, 82], [4, 91]], fence: [],
}
