// The Long Punt, in the coordinates of a save. Positive s is the way the water goes, which is south.
//
// Nothing here moves. ride.js says where every punt has got to, and both it and the scenery read this.

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const smooth = t => clamp(t) ** 2 * (3 - 2 * clamp(t))
// A value that eases from one knot [s, value] to the next, and stays level outside them.
export const along = knots => s => {
  const k = knots.findIndex(([at]) => at > s)
  if (k < 1) return knots[k < 0 ? knots.length - 1 : 0][1]
  const [[a, from], [b, to]] = [knots[k - 1], knots[k]]
  return from + (to - from) * smooth((s - a) / (b - a))
}

// The middle of the channel. It's straight at each landing, and wherever two punts go down side by side.
export const mid = along([
  [14, 0], [34, 1.7], [58, -1.5], [82, 1.6], [106, -1], [124, 0], [150, 0], [172, -1.4], [188, 0], [292, 0], [312, 1.2], [332, 0],
])
export const bend = s => Math.atan((mid(s + 0.1) - mid(s - 0.1)) / 0.2)
// From the middle to the reeds on either side. It narrows all the way down.
export const wide = along([[0, 11], [130, 9], [200, 8], [340, 6.4], [352, 9]])
// How far right of the middle the ink begins. It comes up to the punt in threads at first, and then it stays.
export const edge = along([
  [30, 13], [44, 8], [58, 1.5], [72, 2], [84, 6], [92, 5], [101, 1.5], [114, 2.4], [126, 4.4], [150, 2.2], [160, 1.3], [215, 0.9], [300, 0.4], [335, -0.6],
])

// A punt's deck, from the middle of it to each side and to each end.
export const half = 1.5, long = 3.5
// How far apart two of them float when they're side by side. Each is this far from the middle.
export const abreast = 1.95

// Boards on stilts, as [x, s, half-width, half-depth]: where the Heronry's stage leads, halfway, and the far end.
export const stages = {
  north: [0, 2.5, 1.8, 3.5],
  staithe: [0, 137.4, 3.3, 4],
  south: [0, 347.6, 5, 5.8],
}
// Planks at each place where a punt lies up against the boards. They're as wide as she is, so there's no corner to
// catch on.
export const planks = { off: [0, 6.1, half, 0.9], halfway: [0, 133.3, half, 0.9], on: [0, 141.5, half, 0.9], down: [0, 341.8, half, 0.9] }

// The four punts, in the order that anybody meets them. `from` is where it's tied up, and `joins` is how far down the
// ride has got when one comes up alongside. `lane` is how far right of the middle it floats, by how far the ride
// has got. `leak` is where ink starts coming in, and it has gone under by `under`. `to` is where it lies up.
export const punts = [
  { from: 9.7, to: 129.7, lane: () => 0 },
  { from: 145.1, lane: along([[184, 0], [196, abreast]]), leak: 191, under: 216 },
  { joins: 184, lane: along([[290, -abreast], [306, 0]]), to: 338.2 },
  { joins: 214, lane: () => abreast, leak: 268, under: 291 },
]
// Nothing climbs aboard after this. The last of the way is quiet.
export const calm = 284
// How far behind one is when it comes into sight, and how far the ride goes before it has caught up.
export const behind = 11, catching = 12

// What the punts go under, over and past. A bough can be rolled under, a trunk jumped, and nobody gets through a
// briar. `from` and `to` are how much of the channel it reaches across, measured from the middle. Nobody is
// hurt by a `gentle` one.
export const bars = [
  { s: 25, kind: 'bough', gentle: true },
  { s: 39, kind: 'trunk', gentle: true },
  { s: 50, kind: 'bough', from: -0.45, to: 12 },
  { s: 86, kind: 'trunk' },
  { s: 94, kind: 'bough' },
  { s: 117, kind: 'trunk' },
  { s: 176, kind: 'bough' },
  { s: 185, kind: 'trunk' },
  { s: 239, kind: 'briar', from: -12, to: -0.1 },
  { s: 251, kind: 'briar', from: 0.1, to: 12 },
  { s: 263, kind: 'briar', from: -12, to: -0.1 },
  { s: 279, kind: 'bough' },
]
export const reaches = ({ s, from = -12, to = 12 }, x) => { const off = x - mid(s); return off >= from && off <= to }

// Where each Blot climbs up, by how far the ride has got, and where along the side of the punt. Their order is
// part of the save IDs. Each has a second half that turns up if it's split. There'll be more of them on every ride
// for as long as there's ink, which is until a flag that nothing sets yet.
const boarders = [[58, 0.8], [100, -1], [153, 1.6], [161, -1.4], [220, 0.4], [245, 1]]
export const foes = boarders.flatMap(([at, v], n) => [
  ['blot', mid(at) + half + 1, at, { boards: at, along: v, pair: n, until: 'inkGone' }],
  ['blot', mid(at) + half + 2, at, { half: n, until: 'inkGone' }],
])

// Where somebody stands on the ink, as [s, how far right of the middle]. He's close by the last time.
export const watching = [[170, 8.5], [247, 9], [319, 5.2]]

export const notice = { x: -1.25, s: 4.6 }
export const kettle = { x: -2.2, s: 140.2 }
export const withy = { x: 2.3, s: 346.6 }
export const windlass = { x: 3.7, s: 345.2 }
// Where the boards go on to the Blotting Beds, with a hurdle across them.
export const shut = { x: -2.6, s: 353.2 }

// What nobody can walk through, as [x, s, radius].
export const solid = [
  [notice.x, notice.s, 0.45], [kettle.x, kettle.s, 0.62], [withy.x, withy.s, 0.6], [windlass.x, windlass.s, 0.8], [-4, 350.4, 0.5],
]
const body = 0.34
export const clear = (x, s) => !solid.some(([u, v, r]) => Math.hypot(x - u, s - v) < r)
export const within = ([x0, s0, w, d], x, s) => Math.abs(x - x0) <= w - body && Math.abs(s - s0) <= d - body
// The closest spot to x, s that's inside.
export const inside = ([x0, s0, w, d], x, s) => ({
  x: clamp(x, x0 - w + body, x0 + w - body), s: clamp(s, s0 - d + body, s0 + d - body),
})
// Where anybody can stand without a punt. A save that was made on the water goes back to the last of these.
export const floor = (x, s) => clear(x, s) && Object.values(stages).some(o => within(o, x, s))

export const entrances = {
  inkChannel: { x: 0, s: -0.9, dx: 0, ds: -1, distance: 2.8 },
  // This doesn't go anywhere yet.
  blottingBank: { x: shut.x, s: shut.s, dx: 0, ds: 1, barred: true },
}

// A trail of coins across the channel, from one side of the punt to the other.
const trail = (from, to, n, a, b) => Array.from({ length: n }, (_, j) => {
  const k = j / (n - 1), s = from + (to - from) * k
  return ['coin', mid(s) + a + (b - a) * k, s]
})
// Saves number these in order.
export const points = [
  ['mooring', 0, punts[0].from], ['mooring', 0, punts[1].from], ['notice', notice.x, notice.s], ['kettle', kettle.x, kettle.s],
  ['withy', withy.x, withy.s], ['chest', 2.4, 351.6],
  ...trail(17, 22, 3, 0, 0), ...trail(30, 36, 3, -0.8, 0.8), ...trail(44, 52, 4, 0.6, -1), ...trail(76, 83, 3, 1, -0.4),
  ...trail(106, 113, 3, -1, 0.6), ...trail(168, 174, 3, -0.8, 0.8),
  ...trail(232, 240, 3, 1.4, 2.4), ...trail(247, 253, 3, -1.5, -2.5), ...trail(259, 265, 3, 1.5, 2.5),
]
