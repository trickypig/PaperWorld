import { fx } from '../../audio.js'

export const bank = (x, s) => Math.hypot(x / 10, (s - 9) / 6)
export const dam = { x: 10, s: 9 }
export const shrine = { x: 4, s: 9 }

function floor(x, s) {
  if (Math.abs(x) > 15.4 || s < 0.2 || s > 18) return false
  if (Math.abs(x + 9) < 3.2 && s > 13.6) return false
  return bank(x, s) >= 1.04 || Math.hypot(x + 2, s - 8.5) < 2 ||
    (Math.abs(x + 2) < 0.94 && s <= 8.5)
}

function sluice({ p, hero, found }) {
  let remaining = 0
  hero.drawdown = 0
  return {
    struck() {
      if (Math.hypot(p.x - dam.x, p.s - dam.s) > 2.5 || remaining) return false
      hero.angle = Math.atan2(dam.x - p.x, p.s - dam.s)
      remaining = 9
      fx('crash')
      found(0, 'The water drains away from the statue')
      return true
    },
    floor(x, s) {
      return floor(x, s) || (hero.drawdown === 1 && x >= shrine.x && x <= 11 && Math.abs(s - shrine.s) < 0.9)
    },
    advance(dt) {
      remaining = Math.max(0, remaining - dt)
      // Hold the water back until both boots are on the bank again.
      hero.drawdown = remaining || !floor(p.x, p.s) ? Math.min(1, hero.drawdown + dt) : Math.max(0, hero.drawdown - dt)
      if (!p.flags.pondPearl && hero.drawdown === 1 && Math.hypot(p.x - shrine.x, p.s - shrine.s) < 1.1) {
        p.flags.pondPearl = true
        found(0, 'Sunken Shrine  ·  You found the river pearl')
      }
    },
  }
}

export const millersPond = {
  id: 35,
  kind: 'diorama',
  phase: 2,
  name: "Miller's Pond",
  title: 'The waterways',
  goal: 'West to the river · Strike the dam in the east',
  width: 16,
  focus: { x: 0, s: 9 },
  floor,
  routine: sluice,
  entrances: {
    willowLane: { x: 11, s: 18, dx: 0, ds: 1 },
    spillway: { x: -15, s: 9, dx: -1, ds: 0 },
  },
  points: [['coin', -2, 3], ['coin', -2, 4.8], ['coin', -2, 6.6], ['chest', -2, 9]],
}
