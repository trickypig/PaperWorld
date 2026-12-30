// Below the Grinding Floor. The knight comes in at the upper left and leaves for the Underwheel at
// the lower right. The stopped machinery is a climb over the shift bell. The maintenance tunnel
// runs underneath it, with only the wheel pit to hop across, and catches most falls.
//
// The great wheel is jammed by the prize sash, so the big gears never turn. The bell lets go the
// counterweights, which drive the brass lift and pistons up to the two cabinets.
const bell = { x: 41.5, y: 5 }
export const end = 67
// The jammed gears whose teeth are the way across.
export const gears = [{ x: 9.7, y: 2.1, radius: 3 }, { x: 41.5, y: 1.5, radius: 3.4 }]
// The dark water under the hub.
export const pit = { from: 36, to: 47.5 }

// `part` picks what scenery.js builds. Anything over the tunnel leaves the knight room to walk below. A cabinet hangs no more than 6 above the tunnel, so that
// stepping off one is a drop and not a fall.
export const ledges = [
  { part: 'landing', x: -1, y: 3.4, width: 9 },
  { part: 'step', x: 5, y: 2.05, width: 2 },
  { part: 'tooth', x: 7.3, y: 4.2, width: 1.8 },
  { part: 'tooth', x: 9.7, y: 5.2, width: 2 },
  { part: 'tooth', x: 12.1, y: 4.2, width: 1.8 },
  { part: 'step', x: 12.8, y: 2.05, width: 1.8 },
  { part: 'tunnel', x: 15.25, y: 0, width: 41.5 },
  { part: 'belt', x: 17.5, y: 2.8, width: 6 },
  { part: 'cabinet', x: 20.9, y: 5.9, width: 4 },
  { part: 'gantry', x: 32, y: 3.5, width: 7 },
  // Broad enough to catch both a short hop and a full running jump.
  { part: 'stone', x: 41.75, y: 0, width: 5 },
  { part: 'belfry', x: bell.x, y: bell.y, width: 5 },
  { part: 'tunnel', x: 55.25, y: 0, width: 15.5 },
  { part: 'cabinet', x: 59.5, y: 5.9, width: 4 },
  { part: 'tunnel', x: 67, y: 0, width: 8 },
]

export const roof = 9.4
function hang(x, y, reach, pace) {
  const length = roof - y, widest = Math.asin(reach / length)
  return {
    pivot: x,
    period: Math.PI * 2 / pace,
    path(time) {
      const a = widest * Math.sin(time * pace)
      return [x + Math.sin(a) * length, roof - Math.cos(a) * length]
    },
  }
}
// Waits at `rest` until the counterweights have run for `delay`, then rises and sinks.
const pump = (x, rest, rise, pace, delay = 0) => ({
  powered: true, rest, rise,
  path: time => [x, rest + rise * (1 - Math.cos(Math.max(0, time - delay) * pace)) / 2],
})

// How each difficulty sets the moving parts.
//   board, pace, reach   the loose counterweight: its width, and how fast and far it swings
//   sweep, block         how far the pulley block swings over the gantry, and how fast
//   plate, stroke        width of the lift and pistons, and how fast they run
const settings = {
  easy: { board: 2.9, pace: 0.85, reach: 1.6, sweep: 1.6, block: 1.15, plate: 2.4, stroke: 0.9 },
  normal: { board: 2.3, pace: 1.1, reach: 1.8, sweep: 1.9, block: 1.45, plate: 2.2, stroke: 1.15 },
  hard: { board: 1.5, pace: 1.6, reach: 2.1, sweep: 2.4, block: 2, plate: 1.8, stroke: 1.6 },
}
const gantry = ledges.find(l => l.part === 'gantry')
export function moving(difficulty) {
  const { board, pace, reach, sweep, block, plate, stroke } = settings[difficulty]
  return {
    movers: [
      { part: 'weight', width: board, ...hang(24.5, 2.5, reach, pace) },
      { part: 'lift', width: plate, ...pump(16, 2.8, 2.4, stroke) },
      // Stopped, these are a stair up to the bell.
      { part: 'piston', width: plate, ...pump(47.6, 3.8, 1.2, stroke, 0.4) },
      { part: 'piston', width: plate, ...pump(51, 2.9, 1.9, stroke, 0.9) },
      { part: 'piston', width: plate, ...pump(54.4, 2.05, 2.5, stroke, 1.4) },
    ],
    hooks: [hang(gantry.x, gantry.y + 1.3, sweep, block)],
  }
}

export const works = {
  bell,
  end,
  ledges,
  ...moving('normal'),
  adjust: moving,
  bottom: -3,
  twoWay: true,
  rung: 'The counterweights begin to fall',
  coins: [
    [7.3, 5.5], [9.7, 6.5], [12.1, 5.5], [18, 4], [19.4, 4], [24.5, 3.9],
    [29.6, 4.7], [32, 4.7], [34.4, 4.7],
    [22, 1.2], [23, 1.2], [41, 1.3], [42.5, 1.3],
    // On the two cabinets.
    [19.5, 7.6], [20.4, 7.6], [21.4, 7.6], [22.3, 7.6],
    [58.1, 7.6], [59, 7.6], [60, 7.6], [60.9, 7.6],
  ],
  backdrop: { width: 0.5, height: 0.6, left: 0.2, top: 0, drift: 0.0006 },
  directions: 'The trapdoor at the left end leads to the Grinding Floor, and the tunnel at the right end leads to the Underwheel. Climb the stopped gears to the bell in the middle, or walk the maintenance tunnel underneath. Press K to roll under the swinging block. The bell starts the counterweights, which run the brass lift and pistons up to the shelves.',
  hint: 'Climb the gears or walk the tunnel below them. Strike the bell to start the brass lift and pistons. Falling into the wheel pit costs a heart and returns you to the last end you reached.',
}
