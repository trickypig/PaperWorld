import { Cut, TAU, choose, clamp, cream, group, random, shadow } from '../paper.js'
import { heron, husk, inkwell, pulp } from '../clearings/reeds/plants.js'
import { loop } from './wakes.js'

const slate = '#4d626e', quill = '#3f5360', pale = '#a9bac0', shin = '#b58845'
const mix = (a, b, t) => a + (b - a) * t
const smooth = t => clamp(t, 0, 1) ** 2 * (3 - 2 * clamp(t, 0, 1))

// On the wing, heading right: neck folded, legs out behind. Returns (place, beat, effort) => {}, where `beat`
// is how far through a wingbeat she is, in radians, and `effort` runs from 0 for a glide to 1.
function soarer(parent, r, size) {
  const g = group(parent), lean = group(g), m = new Cut()
  g.name = 'heron'
  g.scale.setScalar(size)
  m.beam([-0.64, 0.02, 0], [-0.2, -0.03, 0], 0.09, slate, 8, 0.19)
  m.beam([-0.2, -0.03, 0], [0.32, 0.01, 0], 0.19, heron, 8, 0.17)
  m.beam([0.32, 0.01, 0], [0.5, 0.05, 0], 0.17, pale, 8, 0.1)
  m.blade([0.4, -0.1, 0], [-0.3, -0.24, 0], 0.1, pulp)
  for (const [a, b, from, to] of [[[0.46, 0.04, 0], [0.66, -0.12, 0], 0.1, 0.09], [[0.66, -0.12, 0], [0.74, 0.1, 0], 0.09, 0.07], [[0.69, 0.13, 0], [0.92, 0.13, 0], 0.09, 0.055]])
    m.beam(a, b, from, pulp, 7, to)
  m.beam([0.9, 0.13, 0], [1.44, 0.08, 0], 0.045, '#e7b94c', 5, 0.006)
  for (const s of [-1, 1]) {
    m.blade([0.88, 0.19, s * 0.05], [0.4, 0.27, s * 0.07], 0.035, inkwell)
    m.beam([0.82, 0.16, s * 0.06], [0.82, 0.16, s * 0.085], 0.024, inkwell, 6)
    m.beam([-0.5, -0.06, s * 0.07], [-1.42, -0.02, s * 0.05], 0.026, shin, 5)
    for (const k of [-1, 0, 1]) m.beam([-1.42, -0.02, s * 0.05], [-1.62, -0.02, s * 0.05 + k * 0.05], 0.014, shin, 3)
  }
  for (const k of [-1, 0, 1]) m.blade([-0.5, 0.03, k * 0.05], [-0.96, 0.02, k * 0.15], 0.09, k ? slate : heron, [0, 0.02, 0], [0, 1, 0])
  m.mesh(lean)
  const wings = [-1, 1].map(s => {
    const inner = group(lean, 0.06, 0.1, s * 0.12), outer = group(inner, 0.08, 0, s * 0.92), a = new Cut(), b = new Cut()
    a.beam([0.16, 0, -s * 0.06], [0.14, 0, s * 0.94], 0.045, slate, 5)
    a.quad([0.16, 0.02, 0], [0.14, 0.03, s * 0.94], [-0.14, 0.05, s * 0.94], [-0.16, 0.05, 0], heron)
    for (let j = 0; j < 7; j++) a.blade([-0.02, 0.02, s * (0.02 + j * 0.145)], [-0.56 - 0.03 * Math.sin(j), -0.02, s * (0.05 + j * 0.155)], 0.11, j % 2 ? slate : quill, [0, 0.03, 0], [0, 1, 0])
    for (let j = 0; j < 6; j++) a.blade([0.1, 0.05, s * (0.08 + j * 0.15)], [-0.26, 0.05, s * (0.1 + j * 0.155)], 0.09, choose(r, [pale, heron]), [0, 0.02, 0], [0, 1, 0])
    for (let j = 0; j < 8; j++) {
      const at = 0.02 + j * 0.19, long = 1.16 - j * 0.07
      b.blade([0.03 - j * 0.03, 0, 0], [0.06 - long * Math.sin(at), 0, s * long * Math.cos(at)], 0.1, j % 2 ? slate : quill, [0, 0.03, 0], [0, 1, 0])
    }
    for (let j = 0; j < 4; j++) b.blade([0.06, 0.03, 0], [-0.1 - j * 0.09, 0.04, s * (0.5 - j * 0.09)], 0.08, j % 2 ? pale : heron, [0, 0.02, 0], [0, 1, 0])
    a.mesh(inner)
    b.mesh(outer)
    return { s, inner, outer }
  })
  return Object.assign(({ x, y, z, turn, climb = 0 }, beat, effort) => {
    const wide = 0.2 + 0.62 * effort, arm = 0.14 + wide * Math.sin(beat), hand = 0.75 * wide * Math.sin(beat - 0.95) - 0.1
    g.position.set(x, y - 0.1 * size * wide * Math.sin(beat), z)
    g.rotation.y = turn
    // She leans into the turns, and shows a little of her back the rest of the way.
    lean.rotation.set(0.2 * Math.cos(turn) - 0.42 * Math.abs(Math.sin(turn)), 0, climb)
    for (const { s, inner, outer } of wings) {
      inner.rotation.x = -s * arm
      outer.rotation.x = -s * hand
    }
  }, { g })
}

// One of the colony at rest, seen from a distance.
export function roosting(parent, x, y, z, size, way) {
  const m = new Cut()
  m.rings(0, 0.95, 0, [[-0.34, 0.08, 0.1, -0.24], [-0.12, 0.25, 0.2, -0.06], [0.18, 0.24, 0.2, 0.04], [0.4, 0.12, 0.12, 0.1]], 8, [slate, heron, pale])
  m.beam([0.1, 1.3, 0], [0.24, 1.48, 0], 0.1, pulp, 6, 0.08)
  m.beam([0.18, 1.52, 0], [0.34, 1.5, 0], 0.085, pulp, 6, 0.05)
  m.beam([0.32, 1.5, 0], [0.72, 1.36, 0], 0.04, '#e7b94c', 5, 0.006)
  m.blade([0.3, 1.57, 0], [-0.12, 1.5, 0], 0.035, inkwell)
  for (const k of [-0.05, 0.07]) m.beam([k, 0.68, 0], [k, 0, 0], 0.03, shin, 4)
  const mesh = m.mesh(parent, x, y, z)
  mesh.name = 'roosting'
  mesh.scale.set(size * way, size, size)
  return mesh
}

// Scraps and straws that go up with the air, where and while it will carry a jump.
function updraft(stage, r, [from, to]) {
  const meshes = Array.from({ length: 5 }, () => {
    const m = new Cut()
    for (let j = 0; j < 6; j++) {
      const x = from + r() * (to - from), y = r() * 2 - 1, z = r() * 2.6 - 1.5, tall = 0.3 + r() * 0.5
      m.blade([x, y - tall, z], [x + (r() - 0.5) * 0.16, y + tall, z], 0.028 + r() * 0.03, choose(r, [cream, '#ffffff', husk, '#e6f3dd']))
    }
    const mesh = m.mesh(stage, 0, 0, 0, 'light', false)
    mesh.name = 'updraft'
    return mesh
  })
  return (t, strength, low, reduce) => meshes.forEach((mesh, j) => {
    const u = reduce ? (j + 0.5) / 5 : (t * 0.85 + j / 5) % 1
    mesh.visible = strength > 0.02
    mesh.position.y = low - 2.4 + u * 7.5
    mesh.scale.y = Math.max(0.01, strength * Math.sin(Math.PI * u))
  })
}

// How many of the colony join in over the last gap. The rest are out of sight from there, and slip off.
const crowd = 18

// Draw the herons over each gap, the air they move, and the colony around the last one. `perches` are where the
// colony sits until the bell goes, as [x, y, z, size]. Returns (dt, t, reduce) => {}.
export function heronView(stage, { level, player: p }, perches) {
  const r = random(6507), colony = level.winds.find(w => w.powered)
  const above = x => level.ledges.reduce((best, l) => l.part !== 'eyrie' && l.part !== 'net' && Math.abs(x - l.x) <= l.width / 2 && l.y > best ? l.y : best, -Infinity)
  const gaps = level.winds.filter(w => w.bird).map(wind => ({
    wind, air: updraft(stage, r, wind.gap),
    birds: Array.from({ length: wind.birds }, (_, n) => ({ n, fly: soarer(stage, r, 1.3 + r() * 0.14), patch: shadow(stage, 0, 0, 3.6, 1.7), beat: r() * TAU })),
  }))
  const mid = (colony.from + colony.to) / 2, rush = updraft(stage, r, [colony.from + 0.8, colony.to - 0.8])
  const sitting = perches.map(([x, y, z, size], n) => ({ sat: roosting(stage, x, y, z, size, n % 2 ? 1 : -1), from: { x, y, z } }))
    .sort((a, b) => Math.abs(a.from.x - mid) - Math.abs(b.from.x - mid))
  const away = sitting.slice(crowd), flock = sitting.slice(0, crowd).map((one, n) => ({
    ...one, fly: soarer(stage, r, 0.95 + r() * 0.4),
    // Each has a ring of its own, so that they don't all follow one another.
    beat: r() * TAU, round: loop(mid + (r() - 0.5) * 9, 8 + r() * 6, 4 + r() * 4), at: r() * 90, up: 9.6 + (n * 5 % 11) * 0.85, out: -1.4 - r() * 5, late: r() * 0.5,
  }))
  return (dt, t, reduce) => {
    for (const { wind, air, birds } of gaps) {
      const near = p.x > wind.from - 34 && p.x < wind.to + 34, floor = Math.max(above(wind.gap[0] - 0.5), 0)
      air(t, near ? wind.strength(t) : 0, Math.min(floor, Math.max(above(wind.gap[1] + 0.5), 0)), reduce)
      for (const one of birds) {
        const o = wind.bird(t, one.n), next = wind.bird(t + 0.05, one.n)
        one.fly.g.visible = near
        one.patch.visible = false
        if (!near) continue
        one.beat += dt * (o.over ? 8.5 : 5.5)
        one.fly({ ...o, z: o.z - 1.5, climb: o.front ? Math.atan2(next.y - o.y, next.x - o.x) : 0 }, reduce ? 0.6 : one.beat, o.over ? 1 : 0.45)
        // Her shadow runs along the boards under her.
        const y = above(o.x)
        one.patch.visible = !!o.front && Number.isFinite(y)
        one.patch.position.set(o.x, y + 0.04, 0)
      }
    }
    const power = p.won ? p.power : 0
    rush(t, colony.powered && p.won ? colony.strength(power) : 0, Math.min(above(colony.from - 0.5), above(colony.to + 0.5)) + 1, reduce)
    for (const { sat } of away) sat.visible = !p.won
    for (const one of flock) {
      // Up off its branch, and into the ring with the rest.
      const k = p.won ? smooth((power - one.late) / 2.2) : 0, o = one.round.at(t * 6.4 + one.at), { from } = one
      one.sat.visible = !k
      one.fly.g.visible = k > 0
      if (!k) continue
      one.beat += dt * (k < 1 ? 11 : 7)
      const turn = k < 1 ? Math.atan2(-(o.z + one.out - from.z), o.x - from.x) : o.turn
      one.fly({
        x: mix(from.x, o.x, k), y: mix(from.y + 1, one.up, k) + 2 * Math.sin(Math.PI * k), z: mix(from.z, o.z + one.out, k),
        turn: k < 1 ? turn + Math.atan2(Math.sin(o.turn - turn), Math.cos(o.turn - turn)) * smooth(k * 2 - 1) : o.turn,
      }, reduce ? 0.6 : one.beat, 0.8)
    }
  }
}
