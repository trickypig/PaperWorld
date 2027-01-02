import { leaper, ahead } from '../../leapers.js'
import { tide } from '../../tide.js'

// From the end of the Long Punt to the edge of the Stillwater, over the sheets that the otters hang out to soak up
// the ink. It comes up and goes down all the way along. Each thing is met alone first: sheets that go dark and
// tear while it's in, with a net under them, then a Blot with dry paper behind it, then a kiln. The middle needs
// the ink in for one thing and out for the next. Near the end there's a row that nothing keeps dry, and after it
// the great kiln, which fills the biggest sheet of all with warm air.
//
// `part` picks what scenery.js builds under each ledge.
export const end = 175
// How high the ink comes, from the boards at the start, and how low it goes.
export const high = -0.75, low = -3.3
const shoal = -1.75, yard = 1
const span = (part, from, to, y, extra = {}) => ({ part, x: (from + to) / 2, y, width: to - from, ...extra })
export const ledges = [
  span('bank', -5, 7, 0),
  // Slung in front of the first two sheets, over the highest that the ink ever gets. It's no good for holding a Blot.
  span('net', 7.1, 15.5, -0.45, { depth: 1.2, holes: true }),
  span('shelf', 15.4, 26.4, 0),
  span('rest', 34.6, 39, 0, { checkpoint: true }),
  span('stoke', 39, 42.4, 0),
  span('porch', 54.4, 59.6, 1),
  // Built of stone, down to the bed, so that nobody gets past it under the boards.
  span('landing', 67.2, 71.8, 1.7, { checkpoint: true, solid: true }),
  span('step', 71.8, 73.8, 0.05, { solid: true }),
  // Only there when the ink's out.
  span('shoal', 73.8, 83.2, shoal),
  span('pier', 84.2, 91.6, 0.1, { solid: true }),
  span('hollow', 91.6, 97.4, shoal),
  span('loft', 102, 106, 4.2, { checkpoint: true }),
  span('view', 106, 112, 4.2),
  span('beam', 123.2, 125, 2.7),
  span('yard', 136, 140, yard, { checkpoint: true }),
  span('works', 140, 147.6, yard),
  span('end', 169.2, 180.5, 0.6),
]

// Each kiln and the row that it keeps dry. The otters have only got as far as lighting the first.
export const kilns = [{ x: 37.2, y: 0, lit: true }, { x: 41, y: 0 }, { x: 89.6, y: 0.1 }]
// The biggest sheet, pegged out flat past the great kiln until there's warm air to go in it. It's on a line, so it
// comes back for anybody who missed it.
export const sail = { from: 149.8, to: 167, low: [yard, 0.6], high: 7.4, swells: 3, flies: 5.4, waits: 2.4, width: 4.2 }
export const ferry = t => {
  const { from, to, low: [a, b], high: top, swells, flies, waits } = sail
  const u = t - swells
  if (u < 0) return [from, a]
  const round = 2 * (flies + waits), v = u % round, back = v >= flies + waits
  const k = Math.min(1, (back ? v - flies - waits : v) / flies), e = k * k * (3 - 2 * k), at = back ? 1 - e : e
  return [from + (to - from) * at, a + (b - a) * at + 4 * (top - a) * at * (1 - at)]
}

// Sheets, as the tide reaches them: where each runs, its height, how far in the ink has to be, and its kiln.
const rows = [
  [7.1, 11, 0, 0.4], [11.8, 15.3, 0, 0.4],
  [26.5, 30.3, 0, 0.4, 0], [31.2, 34.5, 0, 0.4, 0],
  [42.5, 46, 0, -1, 1, 0.3], [46.9, 49.9, 0.35, -1, 1, 0.7], [50.7, 53.7, 0.7, -1, 1, 1.1],
  [92.3, 95.1, 1.1, -1, 2, 0.3], [95.8, 98.4, 2.2, -1, 2, 0.7], [99, 101.5, 3.3, -1, 2, 1.1],
  // Nothing keeps these dry until the last. They soak from this end, and dry from the other.
  [112.7, 115.7, 3.9, 0.15, 'bell', 1.6], [116.4, 119.2, 3.5, 0.3, 'bell', 1.4], [119.9, 122.6, 3.1, 0.45, 'bell', 1.2],
  [125.6, 128.6, 2.3, 0.6, 'bell', 1], [129.3, 132.1, 1.9, 0.75, 'bell', 0.8], [132.8, 135.4, 1.5, 0.9, 'bell', 0.6],
]
const settings = {
  easy: { wave: { falling: 2.6, out: 5.4, rising: 3, full: 2.8 }, hold: 0.42, damage: 0 },
  normal: { wave: { falling: 2.4, out: 4.3, rising: 2.6, full: 2.9 }, hold: 0.32, damage: 0 },
  hard: { wave: { falling: 2.1, out: 3.7, rising: 2.2, full: 3 }, hold: 0.24, damage: 1 },
}
// How far over the ink the raft's deck is.
const floats = 0.35
const beds = difficulty => {
  const { wave, hold, damage } = settings[difficulty], sea = tide({ low, high, ...wave })
  // Black pikes only come this far up when the ink does, so each leaps so many seconds after it's in.
  const black = (from, to, rise, time, after) =>
    leaper({ from: [from, -0.4], to: [to, -0.4], rise, time, every: sea.every, offset: ahead - sea.brim - after, damage, sea })
  return {
    tide: sea,
    movers: [
      ...rows.map(([from, to, y, hem, kiln, late]) => ({ ...span('sheet', from, to, y), soak: { hem, hold, mend: 2.2, kiln, late } })),
      { part: 'raft', width: 3.2, path: t => [63.4, sea.level(t) + floats] },
      { part: 'sail', width: sail.width, powered: true, paper: true, path: ferry },
    ],
    leapers: [
      black(53.4, 55, 4.2, 0.95, -0.2), black(53.4, 55, 4.2, 0.95, 1.9),
      black(66, 60.6, 3.5, 1.2, 0.3),
      black(153, 157, 3.4, 1, 0), black(163, 159, 3.4, 1, 1.2),
    ],
  }
}

export const sheets = {
  // The great kiln. Nobody gets to the far end without it, so there's nothing there to light it from.
  bell: { x: 144.2, y: yard, built: true, sound: 'kindle' },
  end,
  ledges,
  kilns,
  foes: [
    { type: 'blot', x: 21.6, pair: 0 }, { type: 'blot', x: 21.6, half: 0 },
    { type: 'blot', x: 88, pair: 1 }, { type: 'blot', x: 88, half: 1 },
    { type: 'blot', x: 141.6, pair: 2 }, { type: 'blot', x: 141.6, half: 2 },
  ],
  ...beds('normal'),
  adjust: beds,
  bottom: low - 0.6,
  twoWay: true,
  verb: 'Light the great kiln',
  rung: 'The biggest sheet fills with warm air',
  chest: { x: 96.2, y: shoal },
  signs: [
    { from: -3, to: 7, text: 'The ink comes up, and goes back down. Watch the post' },
    // The Blot on the shelf has seen them by the second sheet.
    { from: 12, to: 34.5, foe: 0, text: 'Blotting paper drinks ink, and that’s all a Blot is' },
    { from: 7, to: 15.4, text: 'Dark means wet. Wet paper won’t hold you' },
    { from: 34.5, to: 42.4, kiln: 1, text: 'A lit kiln keeps its row dry. Nobody’s got to this one' },
    { from: 42.4, to: 54.4, text: 'The pikes are black here. Look for a ring, not bubbles' },
    { from: 54.4, to: 66.4, text: 'The raft comes up when the ink does' },
    { from: 67.2, to: 72, text: 'There are boards down there, when the ink’s out' },
    { from: 84.2, to: 91.6, kiln: 2, text: 'The way up is soaked. Light the kiln' },
    { from: 84.2, to: 91.6, foe: 2, text: 'It goes wherever you go. Take it somewhere dry' },
    { from: 84.2, to: 97.4, text: 'There’s something down there, when the ink’s out' },
    { from: 102, to: 106, text: 'Nothing keeps the next row dry. Be ready to run' },
    { from: 106, to: 110.4, text: 'It’s a gold crown now. There’s no shadow under it' },
    { from: 110.4, to: 136, won: false, text: 'Go as soon as they’re all pale, and don’t stop' },
    { from: 136, to: 147.6, won: false, text: 'The biggest sheet of all is pegged out past the great kiln' },
    { from: 136, to: 152.2, won: true, text: 'It’s full of warm air. Get on' },
    { from: 169.2, to: end + 2, text: 'He walks when you walk' },
  ],
  coins: [
    [3, 1.3], [5, 1.3], [9.3, 1.3], [13.5, 1.3], [18.4, 1.3], [24.6, 1.3], [28.7, 1.3], [32.7, 1.3],
    [44.6, 1.3], [48.4, 1.7], [52.2, 2], [54, 4.4],
    [61.2, 3], [63.4, 3.5], [65.6, 3.6],
    [75.6, -0.5], [78.4, -0.5], [81.2, -0.5], [94, -0.5],
    [93.7, 2.4], [97.1, 3.5], [100.2, 4.6],
    [114.2, 5.2], [117.8, 4.8], [121.2, 4.4], [124.1, 4], [127.1, 3.6], [130.7, 3.2], [134.1, 2.8],
    [153, 5.6], [155, 7.3], [157, 8.5], [159, 8.8], [161, 8], [163, 6.4], [174, 1.9],
  ],
  backdrop: { width: 0.62, height: 0.72, left: 0.2, top: 0.06, drift: 0.0014 },
  wide: 1.18,
  vista: { from: 146, to: 189, ease: 9, wide: 1.3, rise: 0.6 },
  directions: 'The Long Punt is past the left end, and the way on to the Stillwater isn’t open yet. The ink comes up and goes back down. While it’s in, the sheets go dark and tear under anybody who stands on them, and the lowest boards are covered. While it’s out, they dry. A lit kiln keeps its row dry for good. A Blot that lands on dry paper is drunk up, and that sheet needs a moment afterwards. Black pikes only leap when the ink’s in, and a ring shows where. Light the great kiln to cross the last of it. The lanterns mark your checkpoints.',
  hint: 'Wait for the ink to go out and the sheets to turn pale. Light the kilns to keep their rows dry. Lead a Blot onto dry paper. Falling in costs a heart and returns you to the last lantern or end you reached.',
}
