import { leaper } from '../../leapers.js'

// From Rushlight Landing to the foot of the stair up to the High Boards. Each part of the marsh is met alone
// first: a pike over open water, pads above a sandbar, and a Bittern on a deck with nothing else on it. The
// drums then offer a high road and a low one, and the slots put the pike and the Bittern together.
//
// `part` picks what scenery.js builds under each ledge.
export const end = 116
// The water, and how far the knight sinks into it.
export const water = -1
const deck = 0.3, low = -0.3, nest = 3.6
const span = (part, from, to, y, extra = {}) => ({ part, x: (from + to) / 2, y, width: to - from, ...extra })
export const ledges = [
  span('landing', -5, 7, 0),
  span('dock', 10.2, 15, deck),
  // Under the first pads, for anyone they go down with.
  span('sand', 15.1, 29, -1.05),
  span('porch', 29.1, 43.5, deck),
  span('rest', 43.5, 47.6, deck, { checkpoint: true }),
  // Paper stretched over a hoop. It throws whoever lands on it up to the nests.
  span('drum', 47.6, 49.8, deck, { bounce: 15 }),
  span('nest', 51.5, 54.5, nest),
  span('raft', 52, 55.2, low),
  span('nest', 57.9, 62.7, nest),
  span('raft', 65.4, 68.6, low),
  span('nest', 66.1, 69.1, nest),
  span('drum', 70.8, 73, deck, { bounce: 15 }),
  span('before', 73, 79, deck),
  span('between', 81, 91, deck),
  span('after', 93, 98, deck, { checkpoint: true }),
  span('end', 110, 121, deck),
]

// Lily pads. Those over deep water go far enough down to take the knight with them.
const pad = (x, y, depth) => ({ part: 'pad', x, y, width: 1.9, sink: { after: 0.4, depth, down: 1.2, up: 1.4 } })
// The rolled mat. Each length of it is out of reach under the water until the roll has passed.
export const mat = { from: 98, to: 110, lengths: 8, pace: 0.2 }
const length = (mat.to - mat.from) / mat.lengths
const strip = k => ({
  part: 'mat', width: length, powered: true,
  path: t => [mat.from + (k + 0.5) * length, t > k * mat.pace ? deck : -30],
})
export const movers = [
  pad(18, 0, 1.2), pad(22, 0.1, 1.3), pad(26, 0, 1.2),
  pad(58.3, low, 1.8), pad(62.3, low, 1.8),
  ...Array.from({ length: mat.lengths }, (_, k) => strip(k)),
]

// How each difficulty sets the pikes: seconds from one leap to the next, and hearts.
const settings = {
  easy: { every: 3.6, damage: 0 },
  normal: { every: 3.1, damage: 0 },
  hard: { every: 2.6, damage: 1 },
}
const shoal = difficulty => {
  const { every, damage } = settings[difficulty], under = water - 0.4
  return {
    leapers: [
      leaper({ from: [7.8, under], to: [9.4, under], rise: 3.8, time: 0.9, every, damage }),
      leaper({ from: [59.6, under], to: [61, under], rise: 2.9, time: 0.9, every, damage, offset: 1.2 }),
      // Out through one slot and back in by the other, over everything in between.
      leaper({ from: [80, under], to: [92, under], rise: 5.3, time: 1.7, every: every + 0.8, damage, back: true }),
    ],
  }
}

export const walk = {
  // The cord around the rolled mat. Its other end is made fast on the far side, for anybody who comes back over the
  // High Boards first.
  bell: { x: 96.9, y: deck, built: true, sound: 'strike' },
  secondLever: { x: 110.7, y: deck },
  end,
  ledges,
  movers,
  settled: mat.lengths * mat.pace,
  settles: 'clack',
  foes: [{ type: 'bittern', x: 37.4 }, { type: 'bittern', x: 86.4 }],
  ...shoal('normal'),
  adjust: shoal,
  water,
  bottom: -1.9,
  twoWay: true,
  verb: 'Cut the cord',
  rung: 'The walkway unrolls across the water',
  chest: { x: 112.6, y: deck },
  signs: [
    { from: -3, to: 7, text: 'Bubbles come up just before it does' },
    { from: 10.2, to: 15, text: 'A lily pad will hold you for a moment' },
    { from: 29.1, to: 43.5, foe: 0, text: 'It can only see you when you move' },
    { from: 43.5, to: 47.6, text: 'Paper stretched that tight wants jumping on' },
    { from: 73, to: 79, text: 'The boards are wet where it comes over' },
    { from: 93, to: 98, won: false, text: 'The rest of the walkway is rolled up and tied' },
    { from: 109, to: 113.8, won: false, text: 'The cord runs all the way back to the roll' },
    { from: 113.8, to: 119, text: 'He has made a crown of rushes, to see how it suits his shadow' },
  ],
  coins: [
    [3, 1.3], [5, 1.3], [8.6, 3.2], [12.6, 1.6], [20, 2.1], [24, 2.1],
    [19.4, 0.1], [20.4, 0.1], [21.4, 0.1],
    [33, 1.6], [41, 1.6], [50.7, 4.4],
    [53, 4.9], [56.2, 5.9], [59.2, 4.9], [60.3, 4.9], [61.4, 4.9], [64.4, 5.9], [67.6, 4.9],
    [53.6, 1], [60.3, 1.6], [67, 1],
    [76, 1.6], [86, 1.6], [104, 1.6], [110.8, 1.6],
  ],
  // The High Boards come into view past the mat, and the trees that hold them up.
  backdrop: { width: 0.62, height: 0.74, left: 0.08, top: 0.06, drift: 0.0022 },
  vista: { from: 99, to: 126, ease: 8, wide: 1.28, rise: 0.5 },
  directions: 'Rushlight Landing is past the left end, and the stair up to the High Boards is past the right end. Bubbles come up a second before each pike. Go once it lands, or swat it out of the air. Lily pads sink a moment after you step on them. A Bittern only sees you when you move, so hold still and it will lose you. Jump on a paper drum to reach the nests, or take the pads below. Cut the cord at either side of the last stretch of water to unroll the walkway over it. The lanterns mark your checkpoints.',
  hint: 'Bubbles come up a second before each pike. Hold still when a Bittern lowers its beak. Jump on a paper drum to reach the nests. Falling in costs a heart and returns you to the last lantern or end you reached.',
}
