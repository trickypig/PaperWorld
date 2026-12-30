// Under the roof of the mill, from the loading window on the left to the hoist landing. The boards
// climb to the bell in the middle, so there is a hook to pass from either end.
const bell = { x: 50.5, y: 5.3 }
// Where the stairs come in, and where the hoist from the Grinding Floor sets the knight down.
export const end = 76
export const landing = 73.4
// `part` picks what scenery.js builds under each ledge. The gaps with a sack or the hoist in them
// are wider than any jump, even out of a roll.
export const nook = { part: 'eaves', x: 45.5, y: 3.65, width: 2.6 }
export const ledges = [
  { part: 'sill', x: -1, y: 0, width: 9 },
  { part: 'rafter', x: 8, y: 0.8, width: 3 },
  { part: 'rafter', x: 23, y: 1.6, width: 3 },
  { part: 'hooked', x: 40, y: 2, width: 7 },
  nook,
  { part: 'belfry', x: bell.x, y: bell.y, width: 5.8 },
  { part: 'eaves', x: 55.5, y: 3.65, width: 2.6 },
  { part: 'hooked', x: 61, y: 2, width: 7 },
  { part: 'landing', x: 76.1, y: 3.2, width: 8 },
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
const hooked = ledges.filter(l => l.part === 'hooked')
export function moving(difficulty) {
  const { board, pace, reach, sweep, hook, cage, lift } = settings[difficulty]
  return {
    movers: [
      { part: 'sack', width: board, ...hang(15.5, 1.3, reach, pace) },
      { part: 'sack', width: board, ...hang(30.5, 2.1, reach, pace * 1.08, 2) },
      // Its top is level with the landing. The Grinding Floor is in reach only near the bottom.
      { part: 'hoist', width: cage, exitBelow: 0.3, path: time => [68.3, 1.3 - 1.9 * Math.cos(time * lift)] },
    ],
    // Head height for a knight standing on the boards.
    hooks: hooked.map(({ x, y }, i) => ({ pivot: x, ...hang(x, y + 1.3, sweep, hook, i * 2) })),
  }
}

export const loft = {
  bell,
  // Tied around the bell's frame, so it takes the climb from either end to reach.
  sash: { x: bell.x - 1.035, y: bell.y },
  end,
  ledges,
  ...moving('normal'),
  adjust: moving,
  bottom: -3,
  arrivals: [landing],
  twoWay: true,
  coins: [
    [5, 2.3], [11.3, 2.9], [15.5, 3.2], [19.7, 3.3], [26.3, 3.6], [30.5, 3.9],
    [44.9, 4.65], [45.5, 4.65], [46.1, 4.65],
    [37.6, 3], [40, 3], [42.4, 3], [68.3, 4.7], [71, 4.2],
    [55.5, 4.65], [58.6, 3], [61, 3], [63.4, 3],
  ],
  backdrop: { width: 0.5, height: 0.6, left: 0.2, top: 0, drift: 0.0006 },
  directions: 'The bell hangs in the middle of the loft. The window at the left end leads to Quarry Shelf, and the stairs at the right end lead to Mill Yard. Wait for each hanging sack to swing close, then jump and ride it across. Press K to roll under the swinging hooks. Press E near the bottom of the cargo hoist’s ride to enter the Grinding Floor. Falling costs a heart and returns you to the last end you reached.',
  hint: 'Jump as a sack swings toward you and roll under the hooks with K. Falling costs a heart and returns you to the last end of the loft you reached.',
}
