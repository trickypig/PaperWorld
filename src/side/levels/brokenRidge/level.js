import { stream } from '../../boulders.js'

// Over the top, from Slate Steps toward Frostpeak. One hog alone first, with a floor under both pits
// beside it. Then one that can't push anyone off, with a block to charge into. Then a hog behind a crab,
// and one under the bounce of the boulders at the top of the stair. Nothing comes onto the crown.
//
// `part` picks what scenery.js builds under each ledge.
export const end = 124
const span = (part, from, to, y, extra = { solid: true }) => ({ part, x: (from + to) / 2, y, width: to - from, ...extra })
// The tub hangs in the last gap, level with both sides.
const lip = 118, wide = 3, high = 8.8
export const ledges = [
  span('landing', -5, 7, 0),
  span('catch', 7, 10, -1.4),
  span('track', 10, 24, 0.6),
  span('sump', 24, 26.6, -0.8),
  span('siding', 26.6, 40, 1.2),
  // A stop block for the tubs, as high as a hog's shoulder.
  span('block', 26.6, 27.2, 2),
  span('halt', 40, 46, 2.6, { solid: true, checkpoint: true }),
  span('long', 49.2, 67.2, 3.6),
  span('first', 70.2, 76.6, 4.8),
  span('second', 79.6, 86, 6),
  span('top', 89, 101, 7.2),
  span('perch', 101, 107, high, { solid: true, checkpoint: true }),
  span('crown', 107, lip - wide, high),
  // It juts out over the slide, which bends away beneath it.
  span('spit', lip, 129, high, {}),
]
// Where the slide from camp sets the knight down, and the chest left behind by whoever ran the tubs.
export const landing = 119.6
export const chest = { x: 123.9, y: high }

// Down the stair, as [x, y, hop] points. The hog on the top step waits under the high bounce.
const course = [[103, 7.2], [96.6, 7.2, 0], [90, 7.2, 2.6], [84.6, 6, 1.7], [80.6, 6, 0], [74.8, 4.8, 1.7], [70.2, 4.8, 0], [68.2, -3, 'drop']]
// How each difficulty sets the boulders: metres a second, seconds between them, and hearts.
const settings = {
  easy: { speed: 4.4, every: 5, damage: 1 },
  normal: { speed: 5, every: 4.2, damage: 1 },
  hard: { speed: 5.8, every: 3.4, damage: 2 },
}
const falling = difficulty => ({ boulders: stream(course, settings[difficulty]) })

// The ore slide. The tub waits at the top, runs down it, waits at the bottom and is winched up again.
const wait = 2.2, run = 3.6, rest = 1.8, haul = 5.5
export const slide = { top: [lip - wide / 2, high], foot: [122.5, 0.6] }
// Steep at first, so that whoever is aboard is well down before it passes under the spit.
export function slope(u) {
  const { top, foot } = slide
  return [top[0] + (foot[0] - top[0]) * u ** 2.5, top[1] + (foot[1] - top[1]) * u]
}
const smooth = u => u * u * (3 - 2 * u)
function ride(t) {
  const now = t % (wait + run + rest + haul)
  if (now < wait) return slide.top
  if (now < wait + run) return slope(smooth((now - wait) / run))
  if (now < wait + run + rest) return slide.foot
  return slope(1 - smooth((now - wait - run - rest) / haul))
}

const foes = [
  { type: 'shovehog', x: 18 }, { type: 'shovehog', x: 34 },
  { type: 'slateCrab', x: 57.2 }, { type: 'shovehog', x: 61.7 }, { type: 'shovehog', x: 93.3 },
]
export const ridge = {
  // The brake.
  bell: { x: 121.4, y: high, built: true, sound: 'crash' },
  end, ledges, foes, chest,
  arrivals: [landing],
  movers: [{ part: 'tub', width: wide, powered: true, exitBelow: 2.2, path: ride }],
  ...falling('normal'),
  adjust: falling,
  bottom: -6,
  twoWay: true,
  verb: 'Release the brake',
  rung: 'The ore tub rolls away down the slide',
  signs: [
    { from: -3, to: 24, foe: 0, text: 'A Shovehog in full charge can’t turn · Jump, and mind the drop' },
    { from: 26.6, to: 40, foe: 1, text: 'The stop block still stops anything on the track' },
    { from: 49.2, to: 67.2, foe: 2, text: 'A Shovehog shoves whatever is in its way, even a crab' },
    { from: 107, to: 123, won: false, text: 'Somebody left the ore tub up here with its brake on' },
    { from: 124.6, to: end + 2, won: false, text: 'Cracked right through · A proper hammer would do it' },
    { from: 124.6, to: end + 2, won: true, text: 'Cracked right through · A proper hammer would do it' },
  ],
  coins: [
    [4, 1.3], [8.5, 1.9], [13, 1.9], [22, 1.9], [24.8, 0.5], [25.8, 0.5], [26.9, 3.3],
    [31, 2.5], [37.5, 2.5], [41.6, 3.9], [44.6, 3.9], [47.6, 5.4], [53, 4.9], [59.4, 4.9], [65.4, 4.9],
    [68.7, 6.4], [73, 6.1], [78.1, 7.6], [82.6, 7.3], [87.5, 8.8], [93.3, 9.6], [99.6, 8.5],
    [109.5, 10.1], [112, 10.1], [116.5, 11],
  ],
  // The sky slides behind the last of the climb until both ends of the journey are in view.
  backdrop: { width: 0.6, height: 0.75, left: 0.3, top: 0.02, drift: 0.002 },
  vista: { from: 104, to: 126, ease: 6, wide: 1.45, rise: 1.2 },
  directions: 'The left end leads down to Slate Steps. A rockfall closes the right end, and the ore tub beside it runs down to Quarry Camp. A Shovehog lowers its snout and snorts before it charges, and then it can’t turn. Jump it and it runs on, over an open edge or into the rock. It shoves whatever is ahead of it. Pebbles and a rumble come a second before each boulder on the stair. At the top, release the brake to start the tub, and stand in it to ride. The lanterns mark your checkpoints.',
  hint: 'A Shovehog snorts before it charges, and can’t turn once it goes. Jump it and let it run into something. Pebbles come a second before each boulder. Falling costs a heart and returns you to the last lantern or end you reached.',
}
