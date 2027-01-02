import { ahead, radius } from '../../boulders.js'

const shelf = (a, b, y, checkpoint = false) => ({ x: (a + b) / 2, width: b - a, y, checkpoint })

// A vertical boulder course. The first second of falling chips and the
// rumble use the same clock as the boulders in the quarry. The bell stops
// further drops, but any shard already in flight still hits the ground.
function icicle(x, y, delay, every) {
  const drop = 6.5, flight = ahead
  const age = t => (t + delay) % every - ahead
  const path = t => {
    const a = age(t)
    return a < 0 || a > flight ? null : [x, y + radius + drop * (1 - (a / flight) ** 2)]
  }
  return {
    icicle: { x, y, drop }, loader: true, way: -1, radius, damage: 1, path,
    struck: (t, dt) => age(t) >= flight && age(t) - dt < flight ? [x, y] : null,
  }
}

const crossing = difficulty => {
  const hold = { easy: 1.65, normal: 1.2, hard: 0.88 }[difficulty]
  const every = { easy: 4.8, normal: 3.8, hard: 3.1 }[difficulty]
  return {
    movers: [[25, 0.5], [49, 2.2], [54.5, 3], [80, 4.5], [89.5, 4.8], [100.5, 4.8],
      [106, 5.3], [111.5, 5.8], [117, 6.3]].map(([x, y]) => ({ x, y, width: 3, rot: { hold, mend: 2.15 } })),
    boulders: [icicle(40, 1.3, 0, every), icicle(71, 4, 0.7, every),
      icicle(75, 4, 2, every), icicle(129, 6.8, 1, every)],
  }
}

function warning(f) {
  if (!f.move) return 'Snow Golem  ·  Watch its hands'
  if (f.move === 'smash') return f.wind ? 'Roll as both fists fall' : 'Its fists are stuck  ·  Strike now!'
  if (!f.wind && !f.shot) return 'Get close and strike'
  return f.move === 'throw' ? 'Move away from the red ring' : 'Jump over the ice wave'
}

export const hangingGlacier = {
  bottom: -8, follow: 1, wide: 1.16, twoWay: true, end: 140,
  backdrop: { width: 0.72, height: 0.94, left: 0.35, top: 0, drift: 0.0011 },
  vista: { from: 43, to: 77, ease: 10, wide: 1.24, rise: 0.8 },
  ledges: [
    { ...shelf(-6, 21, 0), depth: 0.56 }, shelf(29, 36, 1.3, true), shelf(36, 45, 1.3),
    shelf(58.5, 65.5, 4, true), shelf(65.6, 68.4, 6.25), shelf(68.5, 77, 4),
    shelf(83, 88, 4.8, true), { ...shelf(91, 99, 4.8), depth: 0.56 },
    shelf(121, 126, 6.8, true), shelf(126, 146, 6.8),
  ],
  ...crossing('normal'), adjust: crossing,
  foes: [{ type: 'snowGolem', x: 12.8 }, { type: 'snowGolem', x: 95 }],
  chest: { x: 67, y: 6.25 }, bell: { x: 138, y: 6.8 },
  verb: 'Ring the glacier bell', rung: 'The ice falls silent',
  coins: [
    [3, 1.2], [6.5, 1.2], [18.5, 1.2], [22.3, 2.7], [25, 1.7], [27.7, 3.1], [34, 2.5],
    [43, 2.5], [46, 4], [49, 3.5], [54.5, 4.3], [57.3, 5.9], [64, 5.4], [67, 7.7],
    [71.8, 5.2], [77.9, 6.6], [80, 5.7], [85, 6.1], [91, 6], [100, 6],
    [103.2, 7.3], [106, 6.6], [111.5, 7.1], [117, 7.6], [120, 9], [132, 8], [135, 8],
  ],
  signs: [
    { from: 5, to: 16, foe: 0, text: warning },
    { from: 17, to: 29, text: 'Cracked ice gives way  ·  Keep moving' },
    { from: 33, to: 43, won: false, text: 'Falling chips warn of an icicle' },
    { from: 56, to: 65, text: 'Hold jump from the edge to reach the chest' },
    { from: 88, to: 102, foe: 1, text: warning },
  ],
  directions: 'The last lamps of Highland Village lie to the left. Climb past the frozen falls to the glacier bell. Its echo stills the icicles for the return trip. Lanterns mark safe ground.',
  hint: 'Keep moving over cracked ice. Wait for falling chips to clear before passing under an icicle. Move away from the snowball’s mark, jump over the ice wave and roll as both fists fall. Strike while the golem pulls them free.',
}
