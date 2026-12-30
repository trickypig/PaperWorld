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
const warning = 0.3, rollTime = 2.58
export const danger = m => m.clock !== null && m.clock < warning + 2.16
// Uphill, space the four encounters a quarter cycle apart relative to
// a running knight. Moving the start time cannot line up all four gaps.
const downhill = { period: 5.75, phases: [null, null, 1.1, 4.3, 1.7, 5.1], loadAt: warning + rollTime }
const uphill = { period: 3.52, phases: [null, null, 2.343, 1.731, 2.654, 2.697], loadAt: 1.62 }
const contact = 0.86
function feed(lane, t) {
  // Build speed right up to the stop, then rebound a short way up the ramp.
  const u = clamp(t / contact)
  const bounce = clamp((t - contact) / 0.56)
  const x = source + 3.4 * (1 - u * (0.55 + 0.45 * u)) + 0.4 * 4 * bounce * (1 - bounce)
  return { x, s: along(lane, x), y: bed(lane, x) }
}

// Roll from rest. The lip of the bin is below the track and the stone drops
// inside it. The same coordinates drive the chutes, pebbles and collisions.
export function roll(lane, t) {
  // Accelerate on the ramp, then coast at the speed reached on the rails.
  const ramp = Math.min(t, 1.2)
  const x = source - 2 * ramp * ramp - 4.8 * (t - ramp)
  const drop = Math.max(0, -x - 2.4)
  return { x, s: along(lane, x), y: bed(lane, x) - 0.25 * drop * drop }
}

export function visit(turned = false, play = () => {}, campaign = false) {
  const { period, phases, loadAt } = turned ? uphill : downhill
  const entrance = { x: 0, s: turned ? boulderRun.length - top : top, angle: turned ? 0 : Math.PI, y: 0 }
  const p = { ...entrance, hp: knight.hearts, pace: 0 }
  const machines = lanes.map((lane, i) => ({
    lane, demo: i < 2, clock: phases[i], recoil: 0, gate: 0,
    blocked: !turned && i < 2, ball: turned && i < 2 ? null : roll(lane, 0), dust: 0,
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
    const starting = machine.clock === null
    if (starting) {
      if (lesson === 2 || lanes[lesson] !== lane || p.s < 3) return
      machine.clock = 0
    }
    const prev = machine.clock - warning
    machine.clock += dt
    const repeat = machine.clock >= period
    if (repeat) machine.clock -= period
    if ((starting || repeat) && Math.abs(p.s - lane) < 12) play('rumble')
    const t = machine.clock - warning
    machine.recoil = Math.max(0, machine.recoil - dt)
    machine.gate = clamp((t + warning) / warning) * clamp((1.65 - t) / 0.32)
    for (let i = 0; i < 6; i++) {
      const age = (t + warning - i * 0.052) * 1.32
      if (age < 0 || age > rollTime) continue
      const pebble = roll(lane, age)
      pebble.lane = lane
      pebble.s += (i % 3 - 1) * 0.44
      state.pebbles.push({ ...pebble, i })
    }
    // The shorter uphill cycle loads the next stone while the last one
    // is still crossing. Both use the same ramp and gate physics.
    const elapsed = machine.clock - loadAt
    const load = !demo && elapsed >= 0 ? feed(lane, elapsed) : null
    machine.incoming = t <= rollTime ? load : null
    if (load && elapsed - dt < contact && elapsed >= contact) {
      machine.recoil = 0.2
      if (Math.abs(p.s - lane) < 10) play('hit')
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
      machine.ball = load
    }
  }

  function restart() {
    Object.assign(p, entrance)
    if (!p.hp && !campaign) p.hp = knight.hearts
    state.safe = knight.fallSafe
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
      // Pause on contact, then slide straight back along the grade.
      const t = clamp((hit.age - 0.14) / 0.62)
      const slide = t * (2 - t)
      p.s = hit.s + (hit.to - hit.s) * slide
      p.x = hit.x * (1 - slide)
      p.y = hit.y * (1 - slide)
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
    // The campaign uses its regular interaction prompt at either end.
    if (campaign) {
      p.s = Math.max(1, Math.min(boulderRun.length - 1, p.s))
      return
    }
    if (p.s <= 1) state.exit = 'oldQuarry'
    if (p.s >= boulderRun.length - 1) state.exit = 'cuttingFloor'
  }
  for (const machine of machines) if (!machine.demo) advance(machine, 0)
  return Object.assign(state, { jump, tick })
}
