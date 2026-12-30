import { rise, slope } from '../../passages.js'
import { tuning } from '../../tuning.js'
import { boulderRun } from './area.js'

// Coordinates always count from camp, even when the camera faces back up the track.
export const height = s => rise(boulderRun, s)
export const pitch = s => Math.atan(slope(boulderRun, s))
export const gaps = [33, 43]
export const broken = s => gaps.some(at => Math.abs(at - s) < 1)
export const bays = [17, 24, 31, 35, 41, 45, 51]
export const inBay = s => bays.some(at => Math.abs(at - s) <= 1)
export const edge = s => inBay(s) ? boulderRun.width : 1.25
export const crossing = 10.75, pile = 14
export const runs = [
  { from: 20, to: 28, period: 4.8 },
  { from: 37.5, to: 48.5, period: 4.4 },
]
const top = 2.5
const airTime = 0.7
const { knight, hazards } = tuning

// The first two stones cross from the chute. Later ones turn onto the rails
// and roll off the opposite side. The last delivery skips the broken span.
function delivery(lane, age) {
  const { from, to } = lane
  const s = from + 7 * age
  const x = Math.max(0, from + 1 - s) * 5 - Math.max(0, s - to + 1) * 5
  return { x, s, lift: Math.max(0, 0.7 - (s - 43) ** 2 * 0.18), cross: false }
}

export function visit(turned = false, play = () => {}) {
  const start = turned ? boulderRun.length - top : top
  const p = { x: 0, s: start, angle: turned ? 0 : Math.PI, hp: knight.hearts, pace: 0, y: 0 }
  const state = { p, turned, clear: turned, stones: [], pebbles: [], warnings: [], debris: 0, safe: 0, exit: null, fall: 0 }
  let checkpoint = { x: 0, s: start }, lesson = 0, air = 0
  const clocks = runs.map(() => null)

  function jump() {
    if (air || state.fall || state.exit) return
    air = airTime
    play('jump')
  }

  // Loose stones share the delivery path, but never participate in collision checks.
  function scatter(age, lead, path) {
    for (let i = 0; i < 6; i++) {
      const t = age + lead * (1 - i * 0.095)
      if (t < 0) continue
      const pebble = path(t)
      if (!pebble) continue
      const offset = (i * 3 % 7 - 3) * 0.24
      if (pebble.cross) pebble.s += offset
      else pebble.x += offset
      state.pebbles.push({ ...pebble, i, t })
    }
  }

  function clearDeliveries() {
    state.stones.length = state.pebbles.length = state.warnings.length = 0
  }

  function deliveries(dt) {
    clearDeliveries()
    state.debris = Math.max(0, state.debris - dt)
    if (!state.turned && p.s >= 3 && !lesson) play('rumble')
    if (!state.turned && lesson < 4.2 && (lesson || p.s >= 3)) {
      const prev = lesson
      lesson += dt
      for (const [release, s] of [[0.35, crossing], [2.6, pile]]) {
        const age = lesson - release
        const path = t => {
          const x = 6 - (s === pile ? 8 : 12) * t
          return x >= -6 ? { x, s, lift: 0, cross: true } : null
        }
        scatter(age, s === pile ? 1 : 0.35, path)
        const ball = age >= 0 && path(age)
        if (ball) state.stones.push(ball)
      }
      if (prev < 1.6 && lesson >= 1.6) play('rumble')
      if (!state.clear && lesson >= 3.2) {
        state.clear = true
        state.debris = 1
        play('crash')
      }
    }
    runs.forEach((lane, i) => {
      if (p.s < lane.from - 4 || p.s > lane.to + 4) {
        clocks[i] = null
        return
      }
      if (clocks[i] === null || clocks[i] >= lane.period) {
        clocks[i] = 0
        play('rumble')
      }
      clocks[i] += dt
      const age = clocks[i] - 1.25
      scatter(age, 1.25, t => t * 7 <= lane.to - lane.from && delivery(lane, t))
      if (age < 0) state.warnings.push(lane)
      else if (age * 7 <= lane.to - lane.from) state.stones.push(delivery(lane, age))
    })
  }

  function recover(fell = false) {
    p.hp--
    if (fell) {
      // Resume at camp even after an uphill fall. Leave the rubble cleared.
      state.turned = false
      checkpoint = { x: 0, s: top }
      p.angle = Math.PI
      state.clear = true
      lesson = 4.2
      clocks.fill(null)
      clearDeliveries()
    } else if (!p.hp) checkpoint = { x: 0, s: state.turned ? start : top }
    if (!p.hp) p.hp = knight.hearts
    Object.assign(p, checkpoint, { y: 0 })
    air = 0
    state.safe = knight.fallSafe
  }

  function tick(dt, dx = 0, ds = 0) {
    if (state.exit) return
    deliveries(dt)
    state.safe = Math.max(0, state.safe - dt)
    if (state.fall) {
      state.fall = Math.max(0, state.fall - dt)
      p.y = -6 * (1 - state.fall / hazards.plungeTime) ** 2
      if (!state.fall) recover(true)
      return
    }
    const step = dt * knight.speed / Math.max(1, Math.hypot(dx, ds))
    const x = p.x + dx * step, s = p.s + ds * step
    const oldX = p.x, oldS = p.s
    p.x = Math.max(-edge(p.s), Math.min(edge(p.s), x))
    // Keep the approach clear until the second stone rolls past the rubble.
    if (Math.abs(p.x) <= edge(s)) p.s = state.turned || lesson >= 3.65 ? s : Math.min(s, pile - 2)
    if (dx || ds) p.angle = Math.atan2(dx, -ds)
    p.pace += 2.4 * Math.hypot(p.x - oldX, p.s - oldS)
    air = Math.max(0, air - dt)
    p.y = 5.6 * air * (airTime - air) / airTime ** 2
    if (!air && broken(p.s)) {
      state.fall = hazards.plungeTime
      play('fall')
      return
    }
    if (!air && (Math.abs(p.x) >= 2.4 || [16, 31, 35, 51].some(at => Math.abs(p.s - at) < 0.4)))
      checkpoint = { x: p.x, s: p.s }
    if (!state.safe && state.stones.some(b => !b.cross && Math.hypot(p.x - b.x, p.s - b.s) < 1.55)) {
      play('hurt')
      recover()
    }
    if (p.s <= 1) state.exit = 'oldQuarry'
    if (p.s >= boulderRun.length - 1) state.exit = 'cuttingFloor'
  }
  return Object.assign(state, { jump, tick })
}
