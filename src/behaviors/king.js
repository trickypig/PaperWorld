import { fx } from '../audio.js'
import { tuning } from '../tuning.js'
import { crab } from './crab.js'
import { dist, enraged, statsOf } from './shared.js'

// Amethyst Deep is straight. Reserve a landing spot one lateral dodge away,
// then scatter the other strikes over a staggered grid around the knight.
function markRockfall(p, king, zone) {
  const { radius, rocks, enragedRocks } = statsOf(king).rockfall
  const limit = zone.width - 0.73
  const step = tuning.knight.dodgeSpeed * tuning.knight.dodgeTravel
  const safeSide = Math.abs(p.x) + step > limit ? -Math.sign(p.x) : Math.random() < 0.5 ? -1 : 1
  const safe = { x: p.x + safeSide * step, s: p.s }
  const sites = [{ x: p.x, s: p.s }]
  const candidates = []
  for (let row = -1; row <= 2; row++) {
    for (let col = -2; col <= 2; col++) {
      if (!row && !col) continue
      const x = p.x + (col + Math.abs(row % 2) / 2) * 3.4
      const s = p.s + row * 2.95
      if (Math.abs(x) > limit || s < 0 || s > zone.length - 1.55) continue
      const site = { x, s }
      if (dist(site, safe) < radius + 0.85 || dist(site, king) < 1.65) continue
      candidates.push(site)
    }
  }
  const count = enraged(king) ? enragedRocks : rocks
  while (candidates.length && sites.length < count) {
    const index = Math.floor(Math.random() * candidates.length)
    sites.push(candidates.splice(index, 1)[0])
  }
  return { sites, age: 0 }
}

export const king = {
  prepare: crab.prepare,
  strike(f, d, { p, zone, world }) {
    const { fallTime, cooldown } = statsOf(f).rockfall
    f.swipeAge = 0
    world.spark(f.x, f.s, 0.18, 12)
    f.rockfall = markRockfall(p, f, zone)
    f.cd = fallTime + cooldown
    fx('rumble')
  },
  busy(f, dt, { p, world, damage, heavy }) {
    const fall = f.rockfall
    if (!fall) return false
    const stats = statsOf(f)
    const { fallTime, radius } = stats.rockfall
    const falling = fall.age < fallTime
    fall.age += dt
    if (falling && fall.age >= fallTime) {
      fx('crash')
      for (const site of fall.sites) world.spark(site.x, site.s, 0.24, 8)
      if (fall.sites.some((site) => dist(p, site) < radius)) damage(heavy(stats.damage))
    }
    if (fall.age >= fallTime + 0.45) f.rockfall = null
    return true
  },
  defeated(f) {
    f.rockfall = null
  },
}
