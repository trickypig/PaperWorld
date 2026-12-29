// Under the roof of the mill, from the loading window on the left to the hoist landing.
const bell = { x: 63, y: 3.2 }
// `part` picks what scenery.js builds under each ledge. The gaps with a sack or the hoist in them
// are wider than any jump, even out of a roll.
// Where the hoist from the Grinding Floor sets the knight down.
export const landing = 60.4
export const nook = { part: 'eaves', x: 41.9, y: 4.5, width: 2.4 }
export const ledges = [
  { part: 'sill', x: -1, y: 0, width: 9 },
  { part: 'rafter', x: 8, y: 0.8, width: 3 },
  { part: 'rafter', x: 23, y: 1.6, width: 3 },
  { part: 'floor', x: 39.1, y: 2.4, width: 5.2, checkpoint: true },
  nook,
  { part: 'hooked', x: 48, y: 2, width: 7 },
  { part: 'landing', x: 63.1, y: bell.y, width: 8 },
]

// Everything hangs from the ridge beam and swings like a pendulum.
export const ridge = 9.4
function hang(x, y, reach, pace, start = 0) {
  const length = ridge - y, widest = Math.asin(reach / length)
  return {
    period: Math.PI * 2 / pace,
    path(time) {
      const a = widest * Math.sin(time * pace + start)
      return [x + Math.sin(a) * length, ridge - Math.cos(a) * length]
    },
  }
}

// How each difficulty sets the moving parts. Each sack swings out of reach and back, so a jump
// has to be timed. A wider board that swings more slowly leaves longer to make it.
//   board, pace     width of the board on each sack, and how fast it swings
//   reach           how far each sack swings to each side
//   sweep, hook     how far the hook swings to each side, and how fast
//   cage, lift      width of the hoist, and how fast it goes up and down
const settings = {
  easy: { board: 2.9, pace: 0.85, reach: 1.8, sweep: 1.6, hook: 1.15, cage: 3, lift: 0.75 },
  normal: { board: 2.3, pace: 1.1, reach: 1.8, sweep: 1.9, hook: 1.45, cage: 2.6, lift: 0.9 },
  hard: { board: 1.5, pace: 1.7, reach: 2.1, sweep: 2.4, hook: 2, cage: 1.9, lift: 1.35 },
}
const boards = ledges.find(l => l.part === 'hooked')
export function moving(difficulty) {
  const { board, pace, reach, sweep, hook, cage, lift } = settings[difficulty]
  return {
    movers: [
      { part: 'sack', width: board, ...hang(15.5, 1.3, reach, pace) },
      { part: 'sack', width: board, ...hang(30.5, 2.1, reach, pace * 1.08, 2) },
      { part: 'hoist', width: cage, path: time => [55.3, 1.9 - 1.3 * Math.cos(time * lift)] },
    ],
    // Head height for a knight standing on the boards.
    hooks: [{ pivot: boards.x, ...hang(boards.x, boards.y + 1.3, sweep, hook) }],
  }
}

export const loft = {
  bell,
  ledges,
  ...moving('normal'),
  adjust: moving,
  bottom: -3,
  arrivals: [landing],
  twoWay: true,
  coins: [
    [5, 2.3], [11.3, 2.9], [15.5, 3.2], [19.7, 3.3], [26.3, 3.6], [30.5, 3.9],
    [41.3, 5.5], [41.9, 5.5], [42.5, 5.5],
    [45.6, 3], [48, 3], [50.4, 3], [55.3, 4.7], [58, 4.2],
  ],
  backdrop: { width: 0.5, height: 0.6, left: 0.2, top: 0, drift: 0.0006 },
  directions: 'The bell is at the right-hand end, beside the stairs to the Mill Yard. The window on the left leads to Quarry Shelf. Wait for each hanging sack to swing close, then jump and ride it across. Press K to roll under the swinging hook. Take the cargo hoist up to the bell, or press E while riding it to go down to the Grinding Floor. Falling costs a heart. The lantern marks your checkpoint.',
  hint: 'Jump as a sack swings toward you and roll under the hook with K. Falling costs a heart and returns you to the last lantern.',
}
