import { stream } from '../../boulders.js'

// From Hogback Ledge up the broken slate to the ridge. A boulder is watched from the landing first,
// then dodged on two steps. The crab is met alone, on a shelf with something under both of its edges,
// before the upper steps put the two together. Nothing rolls on the terrace or the crest.
//
// `part` picks what scenery.js builds under each ledge.
export const end = 106
const span = (part, from, to, y, extra = { solid: true }) => ({ part, x: (from + to) / 2, y, width: to - from, ...extra })
export const ledges = [
  span('landing', -5, 7, 0),
  span('one', 10.2, 20.2, 1.2),
  // Across the foot of the second gap, for anyone who follows the Star Mite down. It reaches the far
  // wall, because a knight who runs after it comes down most of the way over.
  span('nook', 20.2, 23.8, -0.3),
  span('two', 23.8, 35.4, 2.4),
  // The timber roof of the chute. It catches whoever the first crab shoves back.
  span('hood', 32, 35.4, 4, {}),
  span('shelf', 35.4, 47.4, 5.2),
  span('terrace', 47.4, 55, 5.2, { solid: true, checkpoint: true }),
  span('middle', 58.2, 69.4, 6.4),
  span('three', 72.8, 82, 7.6),
  span('crest', 82, 88, 9.2, { solid: true, checkpoint: true }),
  // The loader stands along the back of this one.
  span('brink', 88, 94, 9.2),
  span('ridge', 103, 112, 9.2),
]

// The way down each run of steps, as [x, y, hop] points. The last leg of each drops into a pit, close
// to the wall and well short of whoever is watching.
export const lower = [[37, 2.4], [24.6, 2.4, 0], [18.4, 1.2, 1.7], [12.9, 1.2, 2.6], [10.2, 1.2, 0], [7.9, -7, 'drop']]
// The crab on the middle step waits under the high bounce, between the two scuffs.
export const upper = [[83.6, 7.6], [73.6, 7.6, 0], [67.2, 6.4, 1.7], [60.6, 6.4, 2.6], [58.2, 6.4, 0], [55.9, -2, 'drop']]

// The last boulder. It waits in the loader until the wedge is struck, rolls off the far side and jams.
export const boulder = 1.9
const cradle = [90.6, 9.2 + 0.5 + boulder * 2], lip = [94.8, 9.2 + boulder * 2 - 0.2]
// Where the top of it comes to rest, a jump from either side.
export const resting = [98.5, 8.6]
const roll = 1.1, drop = 0.75, rock = 0.45
export const settled = roll + drop
function release(t) {
  if (t <= 0) return cradle
  if (t < roll) {
    const u = (t / roll) ** 2
    return [cradle[0] + (lip[0] - cradle[0]) * u, cradle[1] + (lip[1] - cradle[1]) * u]
  }
  if (t < settled) {
    const u = (t - roll) / drop
    return [lip[0] + (resting[0] - lip[0]) * u, lip[1] + (resting[1] - lip[1]) * u * u]
  }
  // It rocks once in the gap.
  const u = (t - settled) / rock
  return u < 1 ? [resting[0], resting[1] + 0.22 * Math.sin(u * Math.PI)] : resting
}

// How each difficulty sets the boulders: metres a second, seconds between them, and hearts.
const settings = {
  easy: { speed: 4.4, every: 5, damage: 1 },
  normal: { speed: 5, every: 4.2, damage: 1 },
  hard: { speed: 5.8, every: 3.4, damage: 2 },
}
const falling = difficulty => ({
  boulders: [...stream(lower, settings[difficulty]), ...stream(upper, { ...settings[difficulty], loader: true })],
})

export const steps = {
  // The wedge.
  bell: { x: 92.9, y: 9.2, built: true, sound: 'hit' },
  end,
  ledges,
  movers: [{ part: 'last', width: 2.6, powered: true, path: release }],
  settled: settled + rock,
  foes: [{ type: 'slateCrab', x: 41.4 }, { type: 'slateCrab', x: 63.9 }],
  ...falling('normal'),
  adjust: falling,
  bottom: -7,
  twoWay: true,
  verb: 'Knock out the wedge',
  rung: 'The last boulder rolls away',
  signs: [
    { from: -3, to: 7, text: 'White scuffs show where each boulder strikes the stone' },
    { from: 35.4, to: 47.4, foe: 0, text: 'Its slates turn a sword, but its back is bare' },
    { from: 88, to: 94, won: false, text: 'Too wide to jump · A wooden wedge holds the last boulder' },
    { from: 103, to: end + 2, text: 'The way onto the ridge is closed for now' },
  ],
  coins: [
    [3, 1.3], [5, 1.3], [8.6, 3], [15.65, 2.5], [21, 1], [22, 1], [23, 1],
    [27, 3.7], [30, 3.7], [33.7, 5.3], [38.4, 6.5], [44.4, 6.5], [49.4, 6.5], [53, 6.5],
    [56.6, 8.1], [63.9, 9], [71.1, 9.4], [76, 8.9], [79, 8.9], [83.4, 10.5],
    [98.5, 10.1], [104.6, 10.5],
  ],
  // The peaks come into view on the way up.
  backdrop: { width: 0.6, height: 0.75, left: 0.3, top: 0.02, drift: 0.002 },
  vista: { from: 84, to: 104, ease: 6, wide: 1.25, rise: 0.4 },
  directions: 'The stair at the left end leads down to Hogback Ledge, and the ridge is past the gap at the right end. Pebbles and a rumble come a second before each boulder. Jump it as it rolls, or stand between two scuffs and let it bounce over you. A Slate Crab shoves whoever is in front of it, so jump over it and strike its back before it turns around. At the top, knock out the wedge to drop the last boulder into the gap. The lanterns mark your checkpoints.',
  hint: 'Pebbles come a second before each boulder. Jump it, or stand between two scuffs. Jump over a Slate Crab and strike its back. Falling costs a heart and returns you to the last lantern or end you reached.',
}
