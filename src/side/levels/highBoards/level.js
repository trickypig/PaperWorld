import { wake } from '../../wakes.js'

// From the top of the Stilt Walk's stair to the top of the Heronry's, through the trees in between. Each thing
// is met alone first, over a net: boards that give way, then a gap too wide to jump until a heron comes over.
// After that she is the way past a Bittern, the way up two nests, and the way off the end of a dark board.
// At the far end the fish bell brings the whole colony.
//
// Heights are measured from the boards at the top of the stair, and the marsh is a long way below them.
// `part` picks what scenery.js builds under each ledge.
export const end = 124
export const water = -11
const top = 6.8, back = 6, foot = 4.4
const span = (part, from, to, y, extra = {}) => ({ part, x: (from + to) / 2, y, width: to - from, ...extra })
export const ledges = [
  span('landing', -5, 7, 0),
  span('plank', 9.4, 12, 0),
  span('shelf', 15.2, 20, 0),
  // Slung in front of the boards, for whoever goes through them or doesn't wait.
  span('net', 5.6, 16.8, -1.7, { depth: 1.2 }),
  span('net', 17.4, 29.8, -3.6, { depth: 1.2 }),
  span('rest', 27, 31.4, 0, { checkpoint: true }),
  span('porch', 31.4, 43, 0),
  span('nest', 50, 55, 0),
  span('nest', 57.8, 62.8, 3.4),
  span('summit', 65.6, 71, top, { checkpoint: true }),
  span('view', 71, 77.6, top),
  // Over the gap, for whoever goes up with her and doesn't hurry across.
  span('eyrie', 82.4, 85.4, top + 3.6),
  span('far', 90.2, 101, back),
  span('yard', 101, 107, back, { checkpoint: true }),
  span('end', 118.5, 129.5, foot),
]

// Boards that won't hold anybody for long: how far along each runs, and its height.
const dark = [[7, 9.4, 0], [12, 15.2, 0], [77.6, 80.4, top], [87.4, 90.2, back]]
// How each difficulty sets them: how fast the herons fly, how long the lift stays after one has gone over, and
// how long a dark board holds. They are the same boards as the Heronry's, so keep `hold` the same as in its watch.js.
const settings = {
  easy: { speed: 5.4, linger: 0.55, hold: 1.1 },
  normal: { speed: 6.2, linger: 0.45, hold: 0.95 },
  hard: { speed: 7.4, linger: 0.35, hold: 0.8 },
}
const above = 5.2
// The whole colony, once the bell has gone. They keep going round until they're sure there's no supper.
const colony = { from: 106.2, to: 119.3, push: 0, lift: 17, powered: true, strength: t => Math.max(0, Math.min(1, t - 0.6)) }
const aloft = difficulty => {
  const { speed, linger, hold } = settings[difficulty]
  const over = (from, to, low, high, birds) => wake({ from, to, y: [low + above, high + above], speed, linger, birds })
  return {
    movers: dark.map(([from, to, y]) => ({ ...span('dark', from, to, y), rot: { hold, mend: 2.4 } })),
    winds: [over(20, 27, 0, 0), over(43, 50, 0, 0), over(55, 65.6, 0, top, 3), over(80.4, 87.4, top, back), colony],
  }
}

export const boards = {
  // The fish bell, and another at the far side for anybody who comes up from the Heronry first.
  bell: { x: 105.4, y: back, built: true },
  secondLever: { x: 120, y: foot },
  end,
  ledges,
  foes: [{ type: 'bittern', x: 38 }, { type: 'bittern', x: 96.2 }],
  ...aloft('normal'),
  adjust: aloft,
  settled: 1.6,
  settles: 'gust',
  bottom: -9,
  twoWay: true,
  verb: 'Ring the fish bell',
  rung: 'The whole colony takes off',
  chest: { x: 83.9, y: top + 3.6 },
  signs: [
    { from: -3, to: 15.1, text: 'The dark boards won’t hold anyone for long' },
    { from: 15.1, to: 20.1, text: 'Too wide to jump · Go as a heron comes over' },
    { from: 20.1, to: 26.9, text: 'She’ll lift you out of the net as well' },
    { from: 31.4, to: 43, foe: 0, text: 'You have to stand still for the heron anyway' },
    { from: 50, to: 62.8, text: 'She can take you up as well as across' },
    { from: 72.4, to: 76.4, text: 'The higher he goes, the smaller his shadow gets' },
    { from: 76.4, to: 80.4, text: 'Wait on the sound boards, and run when you hear her' },
    { from: 101, to: 107, won: false, text: 'The otters ring this when there’s fish to spare' },
    { from: 101, to: 107, won: true, text: 'They think it’s supper · Jump, and they’ll carry you' },
    { from: 118.5, to: end + 2, won: false, text: 'The otters ring this when there’s fish to spare' },
  ],
  coins: [
    [3, 1.3], [5, 1.3], [8.2, 1.4], [13.6, 1.4], [8.4, -0.4], [10.7, -0.4], [13, -0.4],
    [21.5, 3.6], [23.5, 4.9], [25.5, 4.6],
    [33.6, 1.3], [41, 1.3], [44.6, 3.6], [46.5, 4.9], [48.4, 4.6],
    [52.5, 1.3], [56.4, 4.2], [60.3, 4.7], [64.2, 7.8], [67.4, 8.1],
    [82.9, 11.7], [84.9, 11.7], [82, 9.9], [86, 9.9], [93, 7.3], [99, 7.3],
    [108.5, 9.6], [110, 11.6], [112, 13.4], [114, 14.3], [116, 14.2], [118, 13.2], [126, 5.7],
  ],
  // Nothing but sky. The mist hides the rest of the picture.
  backdrop: { width: 0.62, height: 0.8, left: 0.1, top: 0, drift: 0.0016 },
  // Keep the boards at the same height on the screen all the way up, and stand back from them.
  follow: 1,
  wide: 1.25,
  vista: { from: 99, to: 134, ease: 7, wide: 1.3, rise: 0.4 },
  directions: 'The stair at the left end leads down to the Stilt Walk, and the one at the right end leads down to the Heronry. Dark boards drop away if you stop on them. Some gaps are too wide to jump, and herons circle over those. Jump as one comes over and her wings will hold you up, and lift you higher than you could jump. A Bittern only sees you when you move. Ring the fish bell to bring the whole colony out over the last gap. The lanterns mark your checkpoints.',
  hint: 'Dark boards drop away if you stop on them. Where a gap is too wide, jump as a heron comes over and hold Space to go higher. Ring the fish bell for the last one. Falling costs a heart and returns you to the last lantern or end you reached.',
}
