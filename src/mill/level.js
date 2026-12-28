import { tuning } from '../tuning.js'
import { dodgeTime } from '../dodge.js'

const { knight } = tuning
export const water = -1.65
export const bell = { x: 46, y: 1 }
export const banks = [
  { x: -2, y: 0, width: 11 },
  { x: 6.8, y: 0.55, width: 2.8 },
  { x: 20.7, y: 0.65, width: 6, checkpoint: true },
  { x: 27, y: 1.65, width: 2.6 },
  { x: 31.3, y: 0.3, width: 2.6 },
  { x: 46.4, y: bell.y, width: 7.8 },
]
export const lanternBank = banks.find(b => b.checkpoint)
export const wheels = [
  { x: 12.95, y: -0.32, radius: 3.3, speed: 0.53, count: 6 },
  { x: 37.55, y: -0.18, radius: 3.6, speed: 0.68, count: 5 },
]
const trail = [
  [3.1, 1.45], [4.5, 2.4], [5.9, 1.8],
  [11.4, 3.6], [13, 4.15], [14.6, 3.6],
  [23.3, 2.35], [24.8, 3.25], [26.3, 2.88], [27.7, 2.88], [29.3, 4.18],
  [36, 4.1], [37.55, 4.65], [39.1, 4.1], [43.6, 2.18],
]

function place(paddle, time) {
  const { wheel, offset } = paddle
  const a = offset + time * wheel.speed
  paddle.x = wheel.x + Math.sin(a) * wheel.radius
  paddle.y = wheel.y + Math.cos(a) * wheel.radius
}

export function millRun(sound = () => {}, { check = 0, won = false, taken = () => false, collect } = {}) {
  const paddles = wheels.flatMap(wheel =>
    Array.from({ length: wheel.count }, (_, i) => {
      const paddle = { wheel, offset: i * Math.PI * 2 / wheel.count, width: 2.36 }
      place(paddle, 0)
      return paddle
    }),
  )
  const surfaces = [...banks, ...paddles]
  const coins = trail.map(([x, y], id) => ({ x, y, id, taken: taken(id) }))
  // A saved crossing resumes on a safe bank, even when saved over open water.
  let checkpoint = check === bell.x ? banks.at(-1) : check === lanternBank.x ? lanternBank : banks[0]
  const p = {
    x: checkpoint === banks[0] ? 0 : check, y: checkpoint.y, vy: 0, facing: 1, floor: checkpoint, time: 0,
    roll: 0, swing: 0, fall: 0, collected: coins.filter(c => c.taken).length, won, lit: checkpoint !== banks[0],
  }
  let grace = 0, buffer = 0, cooldown = 0

  function jump() {
    if (!p.fall) buffer = 0.14
  }

  function dodge(dir) {
    if (!p.floor || p.fall || cooldown) return
    p.facing = Math.sign(dir) || p.facing
    p.roll = dodgeTime
    cooldown = knight.dodgeCooldown
    sound('roll')
  }

  function attack() {
    if (p.swing || p.fall) return
    p.swing = knight.swingTime
    sound('strike')
  }

  function nearBell() {
    return Math.abs(p.x - bell.x) <= knight.reach && Math.abs(p.y - bell.y) < 1.5
  }

  // One-way tops. Compare both ends of the step so a rising paddle can catch a boot.
  function surface(landing, oldY) {
    let best = null
    for (const deck of surfaces) {
      if (Math.abs(p.x - deck.x) > deck.width / 2 + 0.085 || deck.y < water) continue
      if (landing && (oldY < (deck.previousY ?? deck.y) || p.y > deck.y)) continue
      if (!landing && p.y < deck.y) continue
      if (!best || deck.y > best.y) best = deck
    }
    return best
  }

  function step(dt, dir, holdingJump, swinging) {
    p.time += dt
    const oldY = p.y
    for (const deck of paddles) {
      const oldX = deck.x
      deck.previousY = deck.y
      place(deck, p.time)
      if (deck === p.floor) p.x += deck.x - oldX
    }
    if (p.fall) {
      p.fall = Math.max(0, p.fall - dt)
      if (!p.fall) {
        p.floor = checkpoint
        p.x = p.lit ? checkpoint.x : 0
        p.y = checkpoint.y
        p.facing = 1
      }
      return
    }
    cooldown = Math.max(0, cooldown - dt)
    p.swing = Math.max(0, p.swing - dt)
    if (swinging) attack()
    const rolling = p.roll > dodgeTime - knight.dodgeTravel
    p.roll = Math.max(0, p.roll - dt)
    if (!rolling && dir) p.facing = Math.sign(dir)
    const speed = rolling ? p.facing * knight.dodgeSpeed : dir * knight.speed
    p.x = Math.max(-3, Math.min(bell.x + 2, p.x + speed * dt))

    grace = p.floor ? 0.105 : Math.max(0, grace - dt)
    if (buffer && grace && !rolling) {
      p.vy = 11.5
      p.floor = null
      p.roll = grace = buffer = 0
      sound('jump')
    }
    buffer = Math.max(0, buffer - dt)
    if (!holdingJump && p.vy > 8.4) p.vy = 8.4
    p.vy -= 26 * dt
    p.y += p.vy * dt
    // Keep contact on a descending paddle without snapping to a ledge from below.
    if (p.floor) p.y = p.floor.y
    const floor = surface(true, oldY)
    if (floor) {
      if (!p.floor && p.vy < -2) sound('step')
      p.y = floor.y
      p.vy = 0
      if (floor.checkpoint && !p.lit) {
        checkpoint = floor
        p.lit = true
        sound('save')
      }
    }
    p.floor = floor
    if (p.y <= water) {
      p.fall = 0.58
      p.floor = null
      p.vy = p.roll = p.swing = grace = buffer = cooldown = 0
      sound('fall')
      return
    }
    for (const coin of coins) {
      if (coin.taken || Math.abs(coin.x - p.x) > 0.62 || Math.abs(coin.y - p.y - 1) > 1.14) continue
      coin.taken = true
      p.collected++
      collect?.(coin.id)
      sound('pickup')
    }
    if (!p.won && nearBell() && p.swing && p.swing < knight.swingTime * 0.68) {
      p.facing = Math.sign(bell.x - p.x) || p.facing
      p.won = true
      sound('bell')
    }
  }

  return { player: p, paddles, coins, jump, dodge, attack, step, nearBell, below: () => surface(false) }
}
