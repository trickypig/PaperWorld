export const bell = { x: -6.3, s: 17.8 }
export const foot = 12.2, summit = 16.4, height = 3.4
export const lane = 11.1, chute = 13.5
export const guard = { x: bell.x, s: 10.25 }
export const post = { x: 0, s: 7.3 }
export const seat = { x: 1.5, s: 7.5 }
export const entrances = {
  boulderRun: { x: 0, s: 0, dx: 0, ds: -1, distance: 2.7 },
  pitDescent: { x: 4, s: 14.4, dx: 0, ds: 1, distance: 3.4 },
}
export const pit = entrances.pitDescent
export const clamp = t => Math.max(0, Math.min(1, t))
export const elevation = (x, s) => x < 0 ? height * clamp((s - foot) / (summit - foot)) : 0
export const near = (a, b) => Math.hypot(a.x - b.x, a.s - b.s)

export function floor(x, s) {
  if (s < 1) return s >= 0 && Math.abs(x) < 1.8
  if (s <= foot) return Math.abs(x) <= 10.5
  if (x > 0) return Math.abs(x - pit.x) <= 1.5 && s <= pit.s
  return Math.abs(x - bell.x) <= (s < summit ? 1.42 : 1.8) && s <= bell.s - 0.7
}

export function motion(hero) {
  let air = 0
  hero.height = 0
  return {
    jump() {
      if (air) return false
      air = 0.72
      return true
    },
    tick(dt) {
      air = Math.max(0, air - dt)
      const f = air / 0.72
      hero.height = 5.6 * f * (1 - f)
    },
  }
}
