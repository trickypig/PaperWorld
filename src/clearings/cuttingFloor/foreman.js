import { Cut, cream, gold, group, ink, paper, shadow } from '../../paper.js'
import { brass, parchment, slate, star, starlight } from '../oldQuarry/stone.js'
import { clamp } from './layout.js'

const steel = '#625d73', teal = '#276567', trim = '#74b6a6', leather = '#693743', red = '#b82e2c'
const sides = [-1, 1]
// Keep the red hood visible when the knight slips behind the Foreman.
const faded = paper.clone()
faded.transparent = true
faded.opacity = 0.23

function head(parent) {
  const pivot = group(parent, 0, 3.25, 0.16)
  const m = new Cut()
  m.rings(0, 0, 0, [[-0.45, 0.72, 0.66], [-0.14, 1.1, 0.84], [0.9, 1, 0.86], [1.26, 0.52]], 9, [slate, steel, '#978299'])
  for (const k of sides) {
    m.box(k * 0.4, 0.34, 0.825, 0.68, 0.33, 0.12, ink, k * 0.1)
    m.box(k * 0.4, 0.35, 0.9, 0.23, 0.26, 0.08, starlight)
    // Swept-back paper whiskers.
    for (let i = 0; i < 3; i++)
      m.blade([0, 0.04, 1], [k * (1.1 - i * 0.12), 0.01 - i * 0.25, 0.92], 0.18, i ? parchment : cream, [0, 0.05, 0])
    m.box(k * 1.04, 0.42, 0, 0.24, 0.64, 0.6, brass, k * 0.12)
  }
  m.rings(0, -0.05, 1, [[0, 0.32, 0.26], [0.21, 0.28], [0.33, 0.12]], 6, '#9c7b75')
  m.mesh(pivot)
  const brows = sides.map(k => {
    const b = new Cut()
    b.box(0, 0, 0, 0.8, 0.18, 0.27, cream)
    return b.mesh(pivot, 0.43 * k, 0.57, 0.9)
  })
  const h = new Cut()
  h.rings(0, 0, 0, [[0, 1.43, 1.34], [0.13, 1.44, 1.35], [0.18, 1.16, 1.08], [0.36, 1.13, 1.07], [0.82, 0.9, 0.85], [1.06, 0.48]], 14, [brass, gold, leather, gold, '#ffd163'])
  for (const k of sides) {
    h.box(k * 0.38, 0.94, 0, 0.18, 0.36, 1.02, brass, -k * 0.23)
    for (let j = 1; j < 7; j++) {
      const a = k * j * 0.47
      h.tube(1.14 * Math.sin(a), 0.22, 1.06 * Math.cos(a), 0.068, 0.1, gold, 6)
    }
  }
  h.beam([0, 0.57, 0.75], [0, 0.57, 1.24], 0.42, slate, 10)
  h.beam([0, 0.57, 1.24], [0, 0.57, 1.3], 0.35, brass, 10)
  h.beam([0, 0.57, 1.3], [0, 0.57, 1.33], 0.27, '#fff9ce', 10)
  star(h, 0, 0.57, 1.345, 0.25, gold, { up: true })
  const hat = h.mesh(pivot, 0, 0.73, 0)
  return { pivot, hat, brows }
}

function arm(parent, k) {
  const m = new Cut()
  m.rings(0, 0, 0, [[-1.14, 0.44], [-0.4, 0.55], [0.1, 0.48]], 7, steel)
  m.rings(0, 0, 0, [[-0.48, 0.74], [-0.36, 0.75], [0.2, 0.62], [0.48, 0.3]], 8, [brass, teal, trim])
  m.tube(0, -1.15, 0, 0.58, 0.36, leather, 8)
  m.tube(0, -1.07, 0, 0.6, 0.12, gold, 8)
  m.box(0, -1.49, 0, 1.07, 0.85, 1.08, slate, 0.08 * k)
  for (let i = -1; i <= 1; i++) m.box(k * 0.51, -1.53, i * 0.35, 0.22, 0.68, 0.29, steel, -k * 0.12)
  m.box(-k * 0.5, -1.36, 0.35, 0.42, 0.46, 0.51, steel, k * 0.28)
  return m.mesh(parent, k * 1.76, 2.95, 0)
}

function hammer(parent) {
  const m = new Cut()
  m.beam([0, -1.5, -1.5], [0, -1.5, 2.4], 0.17, leather, 8)
  for (const z of [-1.5, -0.72, 0.73, 1.36]) m.beam([0, -1.5, z], [0, -1.5, z + 0.16], 0.21, brass, 8)
  m.box(0, -1.5, 2.25, 1.22, 1.97, 1.27, slate)
  for (const k of sides) {
    m.box(0, -1.5 + k * 0.91, 2.25, 1.47, 0.36, 1.49, steel)
    m.box(0, -1.5 + k * 0.68, 2.25, 1.32, 0.14, 1.34, gold)
    m.box(k * 0.62, -1.5, 2.25, 0.08, 1.17, 0.77, brass)
  }
  star(m, 0, -1.5, 2.9, 0.48, gold, { up: true })
  return m.mesh(parent)
}

function bird(parent) {
  const m = new Cut()
  m.rings(0, 0, 0, [[0.04, 0.12], [0.27, 0.38, 0.23], [0.52, 0.19, 0.17, -0.13]], 6, '#fff8e5')
  m.blade([0, 0.2, 0], [0.68, 0.43, 0], 0.12, cream)
  m.blade([-0.27, 0.37, 0], [-0.53, 0.34, 0], 0.07, gold)
  m.box(-0.2, 0.4, 0.17, 0.068, 0.07, 0.06, ink)
  for (const k of sides) m.beam([0, 0.1, k * 0.075], [0.01, -0.1, k * 0.09], 0.028, brass, 5)
  const body = m.mesh(parent)
  const wings = sides.map(k => {
    const w = new Cut()
    w.triangle([-0.2, 0, 0], [0.25, 0, 0], [0.35, 0.11, k * 0.63], '#fff9ea')
    return w.mesh(body, 0, 0.28, 0)
  })
  return { body, wings }
}

export function foreman(parent) {
  const root = group(parent), body = group(root)
  shadow(root, 0, 0, 6, 4.5)
  const boots = sides.map(k => {
    const m = new Cut()
    m.tube(0, 0.55, 0, 0.5, 0.97, slate, 7)
    m.rings(0, 0, 0.19, [[0.03, 0.71, 0.94], [0.2, 0.71, 0.94], [0.65, 0.65, 0.84], [0.85, 0.51, 0.58, 0, -0.18]], 8, [ink, leather, '#9d644b'])
    m.box(0, 0.53, 0.98, 0.81, 0.17, 0.16, brass)
    return m.mesh(root, k * 0.76)
  })
  const socks = sides.map(k => {
    const m = new Cut()
    for (let j = 0; j < 6; j++) m.tube(0, 0.26 * j, 0, 0.46, 0.26, j % 2 ? red : cream, 8)
    m.rings(0, 0, 0.2, [[0.01, 0.44, 0.68], [0.28, 0.52, 0.78], [0.55, 0.42, 0.56]], 8, [red, cream])
    return m.mesh(root, k * 0.76, 0.65, 1.32)
  })
  const m = new Cut()
  m.rings(0, 0, 0, [[0.96, 1, 0.75], [1.47, 1.49, 1.03], [2.68, 1.62, 1.13], [3.21, 1.3, 0.94]], 10, [slate, teal, trim])
  for (const k of sides) {
    m.box(0.95 * k, 2.32, 0.88, 0.33, 1.49, 0.2, leather, -k * 0.19)
    m.box(0.92 * k, 2.18, 1, 0.36, 0.24, 0.11, gold)
    m.beam([0.68 * k, 3.04, 0.95], [0, 2.25, 1.19], 0.044, starlight)
    m.box(0.12 * k, 2.31, 1.28, 0.12, 0.16, 0.27, brass)
  }
  m.beam([-0.19, 2.13, 1.3], [0.19, 2.13, 1.3], 0.16, gold, 8)
  m.box(0, 2.12, 1.49, 0.18, 0.08, 0.23, brass)
  m.tube(0, 1.38, 0, 1.53, 0.31, leather)
  m.box(0, 1.54, 1.53, 0.68, 0.46, 0.12, gold)
  star(m, 0, 1.54, 1.61, 0.23, leather, { up: true })
  m.rings(0, 0, 0, [[2.78, 1.12, 1.1], [3, 1.38, 1.16], [3.26, 1.1, 1]], 9, [red, '#e05332'])
  m.mesh(body)
  const { hat, brows, pivot } = head(body)
  const right = arm(body, -1), left = arm(body, 1)
  hammer(right)
  const w = new Cut()
  w.beam([0, 0, -0.13], [0, 0, 0], 0.43, gold, 12)
  w.beam([0, 0, 0], [0, 0, 0.04], 0.33, '#fff6cd', 12)
  w.box(0, 0.13, 0.06, 0.046, 0.26, 0.05, ink)
  w.box(0.08, 0.02, 0.06, 0.18, 0.05, 0.05, ink)
  w.tube(0, 0.41, 0, 0.08, 0.12, brass)
  const watch = w.mesh(left, 0, -2.29, 0)
  const friend = bird(root)
  let angle = 0, stride = 0
  let obscured = false
  return (f, dt, reduce, p) => {
    const { phase, u, time, age } = f
    const behind = !!p && phase !== 'ending' && Math.abs(p.x - f.x) < 2.5 && p.s > f.s + 0.2 && p.s < f.s + 7
    if (behind !== obscured) {
      obscured = behind
      root.traverse(o => {
        if (o.material === paper || o.material === faded) o.material = behind ? faded : paper
      })
    }
    const barefoot = !!p?.flags.foremanBoots
    const stuck = phase === 'stuck', running = phase === 'charge'
    const end = phase === 'rest' ? 9 : phase === 'ending' ? age : 0
    const sit = clamp((end - 5.25) / 0.45) ** 2
    const look = clamp((end - 2) * 2) * clamp((4.1 - end) * 3)
    const lift = phase === 'lift' ? clamp(u * 1.5) * clamp((1 - u) * 8) : 0
    const sweep = phase === 'wind' ? -u : phase === 'sweep' ? (2 * clamp(u * 2) - 1) * clamp(2 - u * 2) : 0
    const crouch = stuck || running ? 1 : phase === 'brace' ? u : 0
    const pull = phase === 'pull' ? clamp(u * 3) * clamp((0.82 - u) * 4) : 0
    const speed = Math.min(1, (f.walked - stride) / Math.max(0.001, dt * 2))
    stride = f.walked
    const step = stuck ? Math.sin(time * 24) : Math.sin(f.walked * 1.8) * speed
    const breath = reduce ? 0 : Math.sin(time * 3) * 0.052
    const tap = Math.max(0, 1 - Math.min(Math.abs(end - 3.05), Math.abs(end - 3.42)) * 8)
    const wipe = clamp((end - 4.1) * 3) * clamp((5.3 - end) * 3)
    angle += Math.atan2(Math.sin(f.angle - angle), Math.cos(f.angle - angle)) * (1 - Math.exp(-dt * 12))
    root.position.set(f.x, 0, -f.s)
    root.rotation.y = angle
    boots.forEach((b, i) => {
      b.visible = !barefoot
      socks[i].visible = barefoot
      socks[i].rotation.x = -1.1
      const t = step * sides[i]
      b.position.y = Math.max(0, t * 0.39) + sit * 0.4
      b.position.z = t * 0.58 + sit * 1.55
      b.rotation.x = -sit * 1.1
    })
    body.position.y = breath + 0.11 * Math.abs(step) - 0.88 * sit - crouch * 0.15
    body.rotation.set(crouch * 0.43 - lift * 0.14, sweep * 1.48, 0.03 * step + 0.08 * sit)
    pivot.rotation.x = 0.22 + look * 0.09 - wipe * 0.58 - sit * 0.32
    brows.forEach((b, i) => b.rotation.z = sides[i] * (end ? -0.18 : 0.31))
    right.rotation.x = 0.15 - lift * 2.1 - Math.abs(sweep) * 0.23 - crouch * 0.33 + (phase === 'wave' ? 0.13 : 0) - sit * 0.25
    right.rotation.z = -0.13 - 0.58 * sit
    left.rotation.set(-pull * 2.37 - look * 1.95 - wipe * 2.35 + 0.25 * step - sit * 0.8, 0, 0.14 - look * 0.55 - wipe * 0.65)
    watch.visible = look > 0.05
    watch.rotation.x = 1.9 + tap * 0.4
    watch.position.y = -2.22 + tap * 0.15
    const off = clamp((end - 4.25) / 1.22)
    hat.position.set(off * 2.52, 0.73 + 1.45 * Math.sin(off * Math.PI) - 2.66 * off - (stuck ? 0.39 : 0), off * 0.9)
    hat.rotation.set((stuck ? 0.14 : 0) - off * 0.38, -off * 0.5, -off * 0.42 + (stuck ? step * 0.08 : 0))
    friend.body.visible = end > 5.85
    const fly = clamp((7.2 - end) / 1.35)
    friend.body.position.set(2.65 + fly * 5, 1.74 + fly * 2.6 + breath, 1.02)
    friend.wings.forEach((wing, i) => wing.rotation.x = sides[i] * (fly ? Math.sin(end * 24) : 0.85))
  }
}
