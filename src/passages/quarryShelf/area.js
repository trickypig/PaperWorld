export const quarryShelf = {
  id: 38,
  kind: 'road',
  phase: 3,
  name: 'Quarry Shelf',
  path: 'quarryShelf',
  goal: 'Follow the ore cable past the guard to the loading window',
  length: 92,
  width: 4.3,
  surfaces: ['trail', 'trail'],
  // Down from the hill to the loft. A negative height descends from the first end.
  climb: { from: 16, to: 74, height: -6 },
  scenery: 'shelf',
  foes: [['spider', 1.3, 23], ['moth', -1.3, 38], ['stone', 0, 57], ['fox', -1, 72]],
  houses: [],
  lamps: [[4, 8], [4, 33], [4, 52], [-4, 84]],
  trees: [],
  // Broken railings along the drop.
  fence: [[-1, 4, 20], [-1, 28, 40], [-1, 50, 54], [-1, 64, 88]],
  planned: true,
}
