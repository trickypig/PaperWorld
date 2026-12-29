// The unnamed roads walked between two places on the map.
//
// A passage belongs to one of the `paths` in clearings/layout.js. Its layout is always the same,
// measured from the first end of that path. Coming from the other end, the whole passage is
// turned around, so the knight always sets out from the bottom of the screen.
//
//   path               the connection it stands in, which is also its save key. Never rename it.
//   length, width      size of the road. `width` is measured from the middle to one side.
//   waves              how many times the road winds from side to side and back. One by default.
//   surfaces           what is underfoot at the first end and at the second: 'cobbles', 'cart' or 'trail'
//   climb              { from, to, height } if the second end is uphill. Keep both ends level.
//   scenery            what else lines the road, from passageScenery.js
//   foes               [type, x, s]. Leave at least 15 clear at both ends.
//   houses, lamps, trees   [x, s] beside the road
//   fence              [side, from, to] stretches along the verge
// Every `x` is measured from the middle of the road.
export const passages = [
  {
    path: 'market',
    name: 'The Eastern Paths',
    length: 64,
    width: 4.3,
    surfaces: ['cobbles', 'cart'],
    foes: [['fox', 1.2, 26], ['fox', -1.2, 45]],
    houses: [[9.5, -7], [-10, -13], [-10, 5], [10.5, 12], [-10.5, 19]],
    lamps: [[4, 6], [-4, 14], [4, 22], [-4, 32]],
    trees: [
      [9, 1], [-8.5, 12], [8.5, 21], [-8, 27], [9, 30], [-9.5, 35], [8, 38], [-8, 43], [9.5, 46],
      [-9, 51], [8, 54], [-8.5, 59], [9, 63], [-9, 68], [8.5, 71], [-8.5, -4], [9, -18],
    ],
    fence: [[1, -8, 22], [-1, 8, 27], [1, 34, 50], [-1, 48, 72]],
  },
  {
    path: 'hillRoad',
    name: 'The Hill Road',
    length: 80,
    width: 4.3,
    surfaces: ['cart', 'trail'],
    climb: { from: 14, to: 60, height: 9 },
    scenery: 'hill',
    foes: [['fox', 1.2, 22], ['moth', -1.4, 34], ['spider', 1.3, 47], ['fox', -1, 61]],
    houses: [],
    lamps: [[-4, 7], [4, 27], [-4, 44], [4, 68]],
    trees: [],
    fence: [[1, -4, 20], [-1, -4, 14], [1, 30, 42], [1, 50, 62]],
  },
  {
    path: 'riverRoad',
    name: 'The River Road',
    length: 84,
    width: 4.3,
    surfaces: ['trail', 'trail'],
    climb: { from: 16, to: 64, height: 8 },
    scenery: 'river',
    foes: [['fox', -1.2, 22], ['moth', 1.4, 35], ['fox', -1, 49], ['boar', 0.6, 65]],
    houses: [],
    lamps: [[-4, 6], [-4, 29], [4, 46], [-4, 73]],
    trees: [],
    fence: [[1, -2, 18], [1, 26, 38], [1, 54, 78]],
  },
  {
    path: 'postRoad',
    name: 'The Post Road',
    length: 88,
    width: 4.3,
    waves: 2,
    surfaces: ['trail', 'cart'],
    climb: { from: 14, to: 70, height: 9 },
    scenery: 'post',
    foes: [['fox', 1.2, 22], ['spider', -1.2, 38], ['moth', 1.4, 52], ['fox', -1, 67]],
    houses: [],
    lamps: [[4, 7], [-4, 45], [4, 79]],
    trees: [],
    fence: [[1, 24, 40], [1, 54, 66]],
  },
  {
    path: 'flourRoad',
    name: 'Flour Cart Road',
    length: 88,
    width: 4.5,
    surfaces: ['cart', 'cobbles'],
    scenery: 'flour',
    foes: [['fox', 1.2, 19], ['boar', -1.5, 36], ['moth', 1.3, 52], ['stone', 0, 69]],
    houses: [[11, 59], [-12, 74], [10, 82]],
    lamps: [[-4, 8], [4, 27], [-4, 48], [4, 66], [-4, 81]],
    trees: [[9, 12], [-10, 28], [11, 39], [-9, 53], [9, 70], [-9, 87]],
    fence: [[-1, -8, 26], [-1, 34, 46], [1, -8, 18], [1, 22, 46]],
  },
]

// The height of the road above its first end. The slope eases in and out over a few steps.
const easing = 6
const eased = u => (u <= 0 ? 0 : u < easing ? u * u / (2 * easing) : u - easing / 2)
export const rise = ({ climb }, s) =>
  climb ? (climb.height * (eased(s - climb.from) - eased(s - climb.to))) / (climb.to - climb.from) : 0
// How steeply it climbs at `s`, in metres per metre.
export function slope({ climb }, s) {
  if (!climb) return 0
  const t = u => Math.max(0, Math.min(1, u / easing))
  return (climb.height * (t(s - climb.from) - t(s - climb.to))) / (climb.to - climb.from)
}

// Whole waves look the same from both ends, so a passage can turn around in place.
export const passageCenter = (length, s, waves = 1) => Math.sin((s * waves * 2 * Math.PI) / length) * 2.8

// The ways out at both ends, as seen by a knight who came from `origin`. Coordinates follow the
// direction of travel: the way back is at the bottom and the way on is at the top.
export function passageEnds({ path, length, width, waves }, origin, onward) {
  const end = (to, s, ds) => ({
    type: 'path', path, to, id: path + '-path-' + to, x: passageCenter(length, s, waves), s, dx: 0, ds, half: width,
  })
  return [
    { ...end(origin, 1, -1), arrival: { x: 0.8, s: 2.5, angle: Math.PI } },
    end(onward, length - 1, 1),
  ]
}
