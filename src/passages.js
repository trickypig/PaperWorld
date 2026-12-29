// The unnamed roads walked between two places on the map.
//
// A passage belongs to one of the `paths` in clearings/layout.js. Its layout is always the same,
// measured from the first end of that path. Coming from the other end, the whole passage is
// turned around, so the knight always sets out from the bottom of the screen.
//
//   path               the connection it stands in, which is also its save key. Never rename it.
//   length, width      size of the road. `width` is measured from the middle to one side.
//   surfaces           what is underfoot at the first end and at the second: 'cobbles' or 'cart'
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
]

// One full wave. It looks the same from both ends, so a passage can turn around in place.
export const passageCenter = (length, s) => Math.sin((s * 2 * Math.PI) / length) * 2.8

// The signs at both ends, as seen by a knight who came from `origin`. Coordinates follow the
// direction of travel: the way back is at the bottom and the way on is at the top.
export function passageEnds({ path, length }, origin, onward) {
  const sign = (to, x, s, ds) => ({
    type: 'path', path, to, id: path + '-path-' + to, x: x + passageCenter(length, s), s, dx: 0, ds,
  })
  return [
    { ...sign(origin, -2.2, 1, -1), arrival: { x: 0.8, s: 2.5, angle: Math.PI } },
    sign(onward, 2.2, length - 1, 1),
  ]
}
