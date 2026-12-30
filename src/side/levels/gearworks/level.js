// Below the Grinding Floor. The knight comes in at the upper left and leaves for the Underwheel at
// the lower right. The stopped machinery is a climb over the shift bell. The maintenance tunnel
// runs underneath it, with only the two pits below the big gears to hop across, and catches most falls.
//
// The prize sash jams the big gears until the mill is repaired. Then the left one carries its stone
// platforms around. Separately, the bell lets go the counterweights, which drive the brass lift and
// pistons up to the two cabinets.
const bell = { x: 41.5, y: 5 }
export const end = 67
// The big gears. Three platforms ride the left one, and the sash winds around the right one's hub.
export const gears = [{ x: 9.7, y: 2.9, radius: 3 }, { x: 41.5, y: 1.5, radius: 3.4 }]
// The dark water under each. The near edges suit both a short hop and a full running jump onto
// whatever stands in the middle.
export const pits = [{ from: 5.2, to: 14.2 }, { from: 36, to: 47.5 }]

// `part` picks what scenery.js builds. Anything over the tunnel leaves the knight room to walk below. A cabinet hangs no more than 6 above the tunnel, so that
// stepping off one is a drop and not a fall.
export const ledges = [
  // Ends early enough that running straight off it lands short of the pit.
  { part: 'landing', x: -1.75, y: 3.4, width: 7.5 },
  // The way back up from the tunnel. It stands behind the path.
  { part: 'crate', x: 3.3, y: 1.4, width: 1.4, depth: -0.9 },
  { part: 'tunnel', x: -0.15, y: 0, width: 10.7 },
  { part: 'tunnel', x: 25.1, y: 0, width: 21.8 },
  // A buffer at the left end, since running off it would land in the pit.
  { part: 'belt', x: 17.5, y: 2.8, width: 6, buffer: true },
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

// Platforms stay level as the gear takes them around clockwise. They start at the upper left, the
// upper right and the bottom, where one is level with the tunnel.
function rim(turn) {
  // Wide enough for a running jump from the very edge of the pit.
  const [{ x, y }] = gears, reach = 2.9, width = 3
  return [-1, 1, 3].map(third => ({
    part: 'tooth', geared: true, width,
    path(time) {
      const a = third * Math.PI / 3 + time * turn
      return [x + Math.sin(a) * reach, y + Math.cos(a) * reach]
    },
  }))
}

// How each difficulty sets the moving parts.
//   turn                 how fast the left gear carries its platforms around
//   board, pace, reach   the loose counterweight: its width, and how fast and far it swings
//   sweep, block         how far the pulley block swings over the gantry, and how fast
//   plate, stroke        width of the lift and pistons, and how fast they run
const settings = {
  easy: { turn: 0.35, board: 2.9, pace: 0.85, reach: 1.6, sweep: 1.6, block: 1.15, plate: 2.4, stroke: 0.9 },
  normal: { turn: 0.45, board: 2.3, pace: 1.1, reach: 1.8, sweep: 1.9, block: 1.45, plate: 2.2, stroke: 1.15 },
  hard: { turn: 0.6, board: 1.5, pace: 1.6, reach: 2.1, sweep: 2.4, block: 2, plate: 1.8, stroke: 1.6 },
}
const gantry = ledges.find(l => l.part === 'gantry')
export function moving(difficulty) {
  const { turn, board, pace, reach, sweep, block, plate, stroke } = settings[difficulty]
  return {
    turn,
    movers: [
      ...rim(turn),
      { part: 'weight', width: board, ...hang(24.5, 2.5, reach, pace) },
      { part: 'lift', width: plate, buffer: true, ...pump(16, 2.8, 2.4, stroke) },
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
  directions: 'The trapdoor at the left end leads to the Grinding Floor, and the tunnel at the right end leads to the Underwheel. Cross the stone platforms on the big gear and climb to the bell in the middle, or walk the maintenance tunnel underneath. Once the mill is repaired the gear turns, so wait for a platform to come around. Press K to roll under the swinging block. The bell starts the counterweights, which run the brass lift and pistons up to the shelves.',
  hint: 'Climb over the gears or walk the tunnel below them. Strike the bell to start the brass lift and pistons. Falling into either pit costs a heart and returns you to the last end you reached.',
}
