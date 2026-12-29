export const heart = { x: 4, s: 3.5 }
export const birches = [[-7.2, 18.9], [-6.8, 16.8], [-2.4, 17.8], [5.76, 17.7], [6.62, 18.1]]

export function canStand(x, s) {
  if (Math.abs(x) > 12.5 || s < -0.5 || s > 18.5 || pool.blocked(x, s)) return false
  return pool.trees.every(([u, v]) => Math.hypot(u - x, v - s) >= 0.82) &&
    birches.every(([u, v]) => Math.hypot(u - x, v - s) >= 0.58)
}

// Jumping follows the same safe corridor as walking. Quiet time belongs to this visit.
export function pondMotion(hero) {
  let remaining = 0
  hero.height = hero.quiet = 0
  return {
    jump() {
      if (remaining) return false
      remaining = 0.58
      hero.quiet = 0
      return true
    },
    tick(dt, active) {
      remaining = Math.max(0, remaining - dt)
      const f = remaining / 0.58
      hero.height = 4.8 * f * (1 - f)
      hero.quiet = active || remaining ? 0 : hero.quiet + dt
    },
  }
}

export const pool = {
  name: 'Frog Pool',
  floor: canStand,
  motion: pondMotion,
  focus: { x: 2, s: 9 },
  goal: 'East across the stones · North to the bridge',
  trees: [[-9, 14], [8, 15], [-8, 4], [9, 4]],
  blocked: (x, s) => Math.hypot((x - 2) / 5.3, (s - 9) / 5) < 1 && Math.abs(s - 9) > 1.1,
  points: [['coin', 0, 9], ['coin', 2, 9], ['coin', 4, 9], ['heartPiece', heart.x, heart.s]],
}
