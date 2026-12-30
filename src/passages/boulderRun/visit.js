import { rise, slope } from '../../passages.js'
import { tuning } from '../../tuning.js'
import { boulderRun } from './area.js'

// Track coordinates always count from camp, including the uphill trip.
export const height = s => rise(boulderRun, s)
export const pitch = s => Math.atan(slope(boulderRun, s))
export const gaps = [33, 44]
export const broken = s => gaps.some(at => Math.abs(at - s) < 1)
export const bays = [17, 24, 31, 35, 42, 46, 53]
export const inBay = s => bays.some(at => Math.abs(at - s) <= 1)
export const edge = s => inBay(s) ? boulderRun.width : 1.25
export const crossing = 10, pile = 13.5
export const lanes = [crossing, pile, 20.5, 27.5, 38.5, 49.5]
export const source = 4.6, bin = -5.2
export const along = (lane, x) => lane - 0.23 * x
export const bed = (lane, x) => height(along(lane, x)) + Math.max(0, x - 1.7) * 0.24
const top = 2.5, airTime = 0.7
const { knight, hazards } = tuning
const clamp = t => Math.max(0, Math.min(1, t))
const warning = 0.3, rollTime = 2.58, reload = 1.6
export const danger = m => m.clock !== null && m.clock < warning + 2.16
const cycle = warning + rollTime + reload

// Roll from rest. The lip of the bin is below the track and the stone drops
// inside it. The same coordinates drive the chutes, pebbles and collisions.
export function roll(lane, t) {
  // Accelerate on the ramp, then coast at the speed reached on the rails.
  const ramp = Math.min(t, 1.2)
  const x = source - 2 * ramp * ramp - 4.8 * (t - ramp)
  const drop = Math.max(0, -x - 2.4)
  return { x, s: along(lane, x), y: bed(lane, x) - 0.25 * drop * drop }
}

export function visit(turned = false, play = () => {}) {
  const p = { x: 0, s: turned ? boulderRun.length - top : top, angle: turned ? 0 : Math.PI, hp: knight.hearts, pace: 0, y: 0 }
  const machines = lanes.map((lane, i) => ({
    lane, demo: i < 2, clock: null, gate: 0, blocked: !turned && i < 2, ball: turned && i < 2 ? null : roll(lane, 0), dust: 0,
  }))
  const state = { p, turned, clear: turned, machines, pebbles: [], debris: 0, safe: 0, exit: null, fall: 0, hit: null }
  let air = 0, lesson = turned ? 2 : 0

  function jump() {
    if (air || state.hit || state.fall || state.exit) return
    air = airTime
    play('jump')
  }

  function advance(machine, dt) {
    const { lane, demo } = machine
    machine.dust = Math.max(0, machine.dust - dt)
    if (machine.clock === null) {
      if (demo) {
        if (lesson === 2 || lanes[lesson] !== lane || p.s < 3) return
      } else {
        // Start the first real delivery as the demonstration rolls clear.
        if (state.hit || state.fall || !state.clear || Math.abs(p.s - lane) > 10.8) return
        if (lesson < 2 && machines[1].ball.x > -1.3) return
      }
      machine.clock = 0
    }
    if (machine.clock === 0 && Math.abs(p.s - lane) < 12) play('rumble')
    const prev = machine.clock - warning
    machine.clock += dt
    const t = machine.clock - warning
    machine.gate = clamp((t + warning) / warning) * clamp((1.65 - t) / 0.32)
    for (let i = 0; i < 6; i++) {
      const age = (t + warning - i * 0.052) * 1.32
      if (age < 0 || age > rollTime) continue
      const pebble = roll(lane, age)
      pebble.s += (i % 3 - 1) * 0.44
      state.pebbles.push({ ...pebble, i })
    }
    if (t <= rollTime) {
      machine.ball = roll(lane, Math.max(0, t))
      if (lane === pile && !state.clear && machine.ball.x <= 1.45) {
        state.clear = true
        state.debris = 1
        play('crash')
      }
      if (machine.blocked && machine.ball.x < -3) {
        machine.blocked = false
        lesson++
      }
      if (prev < 2.49 && t >= 2.49) {
        machine.dust = 0.65
        if (Math.abs(p.s - lane) < 10) play('crash')
      }
    } else if (demo) {
      machine.clock = null
      machine.ball = null
    } else {
      // Feed the next stone out of the dark throat, up to the closed stop.
      const x = source + 3.4 * (1 - clamp((t - rollTime) / reload)) ** 2
      machine.ball = { x, s: along(lane, x), y: bed(lane, x) }
      if (machine.clock >= cycle) machine.clock = Math.abs(p.s - lane) > 13 ? null : 0
    }
  }

  function restart() {
    Object.assign(p, { x: 0, s: top, angle: Math.PI, y: 0 })
    if (!p.hp) p.hp = knight.hearts
    state.turned = false
    state.safe = knight.fallSafe
    state.pebbles.length = 0
    for (const m of machines) {
      m.clock = null
      m.dust = m.gate = 0
      m.ball = m.demo ? null : roll(m.lane, 0)
    }
  }

  function tick(dt, dx = 0, ds = 0) {
    if (state.exit) return
    state.safe = Math.max(0, state.safe - dt)
    state.debris = Math.max(0, state.debris - dt)
    state.pebbles.length = 0
    for (const machine of machines) advance(machine, dt)
    if (state.fall) {
      state.fall = Math.max(0, state.fall - dt)
      p.y = -6 * (1 - state.fall / hazards.plungeTime) ** 2
      if (!state.fall) {
        p.hp--
        restart()
      }
      return
    }
    if (state.hit) {
      const hit = state.hit
      hit.age += dt
      // Hold the impact briefly, then tumble back onto the approach, in view.
      const t = clamp((hit.age - 0.14) / 0.62)
      p.s = hit.s + (hit.to - hit.s) * t * (2 - t)
      p.x = hit.x * (1 - t) - 0.5 * Math.sin(Math.PI * t)
      p.y = hit.y * (1 - t) + Math.sin(Math.PI * t) * 1.78
      if (hit.age >= 1) {
        state.hit = null
        if (!p.hp) restart()
      }
      return
    }

    const step = dt * knight.speed / Math.max(1, Math.hypot(dx, ds))
    const x = p.x + dx * step, s = p.s + ds * step
    const oldX = p.x, oldS = p.s
    p.x = Math.max(-edge(p.s), Math.min(edge(p.s), x))
    if (Math.abs(p.x) <= edge(s)) p.s = lesson < 2 ? Math.min(s, lanes[lesson] - 2.3) : s
    if (dx || ds) p.angle = Math.atan2(dx, -ds)
    p.pace += 2.4 * Math.hypot(p.x - oldX, p.s - oldS)
    air = Math.max(0, air - dt)
    p.y = 5.6 * air * (airTime - air) / airTime ** 2
    if (!air && broken(p.s)) {
      state.fall = hazards.plungeTime
      play('fall')
      return
    }
    for (const { ball, lane, demo } of machines) {
      if (demo || state.safe || !ball || Math.hypot(p.x - ball.x, p.s - ball.s) >= 1.58) continue
      const uphill = ds < 0 || (!ds && state.turned)
      const damage = Math.min(2, p.hp)
      state.hit = { damage, x: p.x, s: p.s, y: p.y, age: 0, to: lane + (uphill ? 3.5 : -3.5) }
      p.hp -= damage
      air = 0
      state.safe = 1.3
      play('hurt')
    }
    if (p.s <= 1) state.exit = 'oldQuarry'
    if (p.s >= boulderRun.length - 1) state.exit = 'cuttingFloor'
  }
  return Object.assign(state, { jump, tick })
}
