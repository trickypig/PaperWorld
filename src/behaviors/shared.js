import { tuning } from '../tuning.js'

export const dist = (a, b) => Math.hypot(a.x - b.x, a.s - b.s)
export const statsOf = (f) => tuning.enemies[f.type]
export const bearing = (f, p) => Math.atan2(p.x - f.x, p.s - f.s)
export const enraged = (f) => f.hp < f.max * tuning.hazards.enrageAt

// A unit vector from the enemy to the knight, or toward the entrance if they overlap.
export const heading = (f, p, d) => ({ x: d ? (p.x - f.x) / d : 0, s: d ? (p.s - f.s) / d : -1 })

// Most enemies attack from just inside their reach.
export const inRange = (f, d) => d < (statsOf(f).attackRange ?? f.range - 0.19)
