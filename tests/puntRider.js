import { startBattle } from '../src/battle.js'
import { aboard } from '../src/behaviors/blot.js'
import { punts, reaches } from '../src/clearings/longPunt/layout.js'
import { setDifficulty } from '../src/difficulty.js'
import { defeat, foes, gone, points, zones } from '../src/story.js'
import { enemyHealth, tuning } from '../src/tuning.js'

// A ride down the Long Punt without a page, for the tests. Somebody else can move it, or rider() can.
export function setOut(p, { blots = true } = {}) {
  setDifficulty(p.difficulty)
  const enemies = blots ? foes(62).filter(f => !gone(p, f)).map(f => {
    const hp = enemyHealth(f.type, zones[62].healthArea)
    return { ...f, hp, max: hp, range: tuning.enemies[f.type].range, walked: 0, cd: 0.4, stun: 0, wind: 0, flash: 0 }
  }) : []
  const won = [], told = [], world = { items: points(62).map(o => ({ ...o })), enemies, spark() {}, hurt() {} }
  const battle = startBattle(p, world, f => { won.push(f.id); defeat(p, f) }, () => {}, (gold, text) => told.push(text))
  return { p, world, battle, hero: battle.hero, ride: battle.hero.punt, won, told }
}

// Somebody who does what the line at the top says, a moment after it says it, and nothing else. Returns
// dt => { dx, ds, tap }, where dx and ds are the arrow keys being held and `tap` is one more key, if any.
export function rider(w, { late = 0.35 } = {}) {
  const { p, hero, ride, world } = w
  let said = '', since = 0, t = 0, leap = 0
  const step = (x, s, slack = 0.12) => ({ dx: Math.abs(x - p.x) > slack ? Math.sign(x - p.x) : 0, ds: Math.abs(s - p.s) > slack ? Math.sign(s - p.s) : 0 })
  const still = { dx: 0, ds: 0 }, beside = (u, v) => { const o = hero.raft.spot(u, v); return step(o.x, o.s) }
  return dt => {
    t += dt
    const text = /Get out|Roll|Jump|jump|Knock|climbing|more of them/.exec(hero.hint)?.[0] ?? ''
    if (text !== said) { said = text; since = t }
    const ready = t - since > late
    if (ride.part === 0 || ride.part === 2) {
      const n = ride.part / 2
      return ride.on === n && p.s > punts[n].from - 2.5 ? { ...still, tap: 'KeyE' } : step(0, punts[n].from)
    }
    if (!hero.raft || hero.fall || ride.part === 4) return still
    // All the way across, and then a moment to look around.
    if (leap && hero.height) return { dx: leap, ds: 0 }
    if (leap) { leap = 0; said = ''; return still }
    const { u, v } = hero.raft.place(p.x, p.s), bar = ride.bars.find(o => !o.done && o.s > p.s && reaches(o, p.x)), far = bar ? bar.s - p.s : 99
    if (ready && /Roll under/.test(hero.hint) && far < 2.6) return { dx: 0, ds: 1, tap: 'KeyK' }
    if (ready && /Jump it/.test(hero.hint) && far < ride.speed * 0.36) return { ...still, tap: 'Space' }
    if (ready && /Jump across/.test(hero.hint)) {
      const other = ride.decks.find(o => o !== hero.raft && o.here && !o.gone && o.level)
      if (!other) return still
      const way = Math.sign(other.x - hero.raft.x)
      if (u * way < 0.7) return { dx: way, ds: 0 }
      leap = way
      return { dx: way, ds: 0, tap: 'Space' }
    }
    const blots = world.enemies.filter(f => f.hp && f.raft === hero.raft && aboard(f) && f.mood !== 'climb')
    const wind = blots.find(f => f.mood === 'wind' || f.mood === 'leap')
    if (ready && wind) return { dx: 0, ds: wind.aim.v > 0 ? -1 : 1 }
    const f = blots.sort((a, b) => Math.hypot(a.x - p.x, a.s - p.s) - Math.hypot(b.x - p.x, b.s - p.s))[0]
    // Otherwise near the middle, and not too far forward.
    if (!f) return beside(0.4, 0)
    // To the right of it, and swing.
    if (Math.hypot(f.x - p.x, f.s - p.s) < 2.2 && (u > f.u + 0.2 || u > 1 || f.small)) return { ...still, tap: 'KeyJ' }
    return beside(1.1, f.v + (Math.abs(f.v - v) < 0.3 ? 0 : Math.sign(v - f.v) * 0.4))
  }
}

// What those keys do to it.
export function press(w, { dx, ds, tap }, dt) {
  const { battle, ride } = w, len = Math.max(1, Math.hypot(dx, ds))
  const x = dx / len, s = ds / len
  if (tap === 'KeyE') ride.castOff()
  if (tap === 'KeyK') battle.dodge(x, s)
  if (tap === 'Space') battle.jump()
  if (tap === 'KeyJ') battle.attack()
  battle.tick(dt, x, s, tap === 'KeyJ')
}
