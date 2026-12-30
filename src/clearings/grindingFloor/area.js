import { fx } from '../../audio.js'
import { tuning } from '../../tuning.js'

// Two pairs of millstones, with the star stones between them against the back wall.
export const stones = [{ x: -7.5, s: 9, r: 2 }, { x: 7.5, s: 9, r: 2 }]
export const star = { x: 0, s: 12.4, r: 2.4 }
// Where the star stones empty into their bin.
export const spout = { x: 0, s: 9.2 }
export const scales = { x: -9, s: 3.8 }
export const hoist = { x: 10, s: 15 }
// The open trapdoor down to Gearworks.
export const hatch = { x: -5.2, s: 14.6 }
export const stacks = [{ x: 10.9, s: 3.4, w: 1.5, d: 1.5 }, { x: -11.3, s: 14.5, w: 1.5, d: 1.5 }, { x: 5.4, s: 15, w: 1.1, d: 1 }]

const pourTime = 1.6
const blocks = [
  { x: 0, s: 14, w: 2.7, d: 4 }, { x: 0, s: spout.s, w: 1.2, d: 0.9 },
  { ...scales, w: 1.9, d: 0.8 }, { ...hatch, w: 1.6, d: 1.4 }, ...stacks,
]

function floor(x, s) {
  // The loading dock is a gap in the front sill.
  if (s < 1) return s >= 0.3 && Math.abs(x) < 1.4
  if (Math.abs(x) > 12.8 || s > 15.9) return false
  return !stones.some(o => Math.hypot(x - o.x, s - o.s) < o.r + 0.35) &&
    !blocks.some(o => Math.abs(x - o.x) < o.w && Math.abs(s - o.s) < o.d)
}

// The last fallen star is still caught in the spout. One knock shakes its gold loose.
function stuckSpout({ p, hero, found }) {
  hero.pour = 0
  return {
    struck() {
      if (p.flags['40stardust'] || Math.hypot(p.x - spout.x, p.s - spout.s) > 2.5) return false
      hero.angle = Math.atan2(spout.x - p.x, p.s - spout.s)
      hero.pour = pourTime
      p.flags['40stardust'] = true
      const { gold } = tuning.rewards.chest
      p.coins += gold
      fx('crash')
      found(gold, 'Stardust  ·  ' + gold + ' gold')
      return true
    },
    advance(dt) {
      hero.pour = Math.max(0, hero.pour - dt)
    },
  }
}

export const grindingFloor = {
  id: 40,
  kind: 'diorama',
  phase: 4,
  name: 'Grinding Floor',
  title: 'Inside the mill',
  goal: 'South to the yard · Knock the star stones’ spout',
  width: 16,
  focus: { x: 0, s: 8.5 },
  light: { haze: '#4d2f3a', near: 25, far: 42, sun: [-10, 20, 7], target: [0, 0, -9], span: 20 },
  entrances: {
    loadingDock: { x: 0, s: 0.6, dx: 0, ds: -1, distance: 2.2 },
    millChute: { ...hatch, s: hatch.s - 0.6, dx: 0, ds: 1, distance: 2.4 },
    hoist: { ...hoist, dx: 0, ds: 1, distance: 2.6 },
  },
  floor,
  routine: stuckSpout,
  points: [['miller', 4.4, 5], ['coin', -9, 12.2], ['coin', -7.5, 12.2], ['coin', -6, 12.2]],
}
