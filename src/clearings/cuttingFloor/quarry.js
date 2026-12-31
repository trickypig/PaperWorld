import { Cut, TAU, choose, glow, gold, group, random, shadow } from '../../paper.js'
import { brass, clay, mauve, parchment, receding, rose, rubble, sheet, slate, star, starlight, sunlit, torn, track, turquoise } from '../oldQuarry/stone.js'
import { bell, chute, clamp, foot, height, lane, pit, summit } from './layout.js'

export const seed = 4407
const paint = '#337674', dark = '#453048', wood = '#854536', timber = '#aa6947'

function cliffs(m, r, x, s, width, depth, count, step, dx, ds) {
  for (let k = 0; k < count; k++) {
    const ring = torn(r, { x: x + k * dx, s: s + k * ds, width, depth, power: 5 }, 38, 0.74)
    sheet(m, r, ring, k * step - (k ? 0 : 5), (k + 1) * step, k > 1 ? receding : sunlit, { foil: 0.31 })
  }
}

function yard(parent, m, r, ahead) {
  // Boulder Run brings its own ground up to the entrance. Cut the pieces in front of it
  // all the same, so every other rock keeps its place, then leave them out.
  const front = ahead ? new Cut() : m
  // Leave a notch in the mountain for the bell, high above the floor.
  for (const k of [-1, 1]) {
    cliffs(m, r, k * 16.4, k > 0 ? -1.4 : 4, 5.1, 10, 6, 1.9, k * 1.75, 0.64)
    cliffs(m, r, k * 25, 23, 11, 10, 7, 2, k, 2)
    cliffs(front, r, k * 7, -10, 4.7, 10.3, 2, 0.75, 0, -2)
    for (let i = 0; i < 52; i++) {
      const z = -r() * 12
      if (k > 0 && z < -8) continue
      rubble(m, r, k * (10.9 + r() * 1.3), -0.04, z, 0.16 + r() * 0.8, receding)
    }
    for (let i = 0; i < 4; i++) {
      const x = k * (2.6 + i * 2.6)
      m.box(x, 0.4, -0.24, 0.23, 1.1, 0.28, wood)
      m.box(x, 0.94, -0.24, 0.28, 0.15, 0.32, brass)
      if (i) m.beam([x, 0.65, -0.24], [x - k * 2.6, 0.65, -0.24], 0.13, turquoise, 4)
    }
  }
  cliffs(m, r, 8.6, 24, 9.5, 7.7, 5, 2.1, 1.7, 1.5)
  cliffs(m, r, -14, 20, 4, 6, 3, 1.75, -1, 0.8)
  cliffs(m, r, -2, 18.7, 1.8, 5.7, 2, 1.4, 0.3, 1.4)
  cliffs(m, r, 9.7, 17.5, 2.8, 4.3, 3, 1.7, 1, 1)
  // The floor is scored into staggered sandstone blocks.
  m.box(0, -1.65, -9.75, 26, 3, 19.5, mauve)
  front.box(0, -1.65, 9.75, 26, 3, 19.5, mauve)
  front.box(0, -0.14, 12, 6, 0.26, 16, clay)
  for (let j = -2; j < 8; j++) for (let i = -4; i < 4; i++) {
    const x = (i + 0.5 * (j % 2)) * 4.2, z = -(j + 0.5) * 2.1, row = j < 0 ? front : m
    row.box(x, -0.12, z, 4.18, 0.24, 2.08, choose(r, ['#cb987b', '#d6a380', '#d49f7c', '#d9ab87', '#cd9979']))
    for (let a = 0; a < 8; a++) row.box(x + 3.8 * (r() - 0.5), 0.003, z + 1.9 * (r() - 0.5), 0.08 + r() * 0.28, 0.005, 0.043, choose(r, [rose, clay, parchment]), 0, 0, r() * 0.4)
  }
  // Surveyor's compass around the Foreman's station.
  for (let j = 0; j < 64; j++) {
    const a = j * TAU / 64, x = Math.sin(a), z = Math.cos(a)
    for (const d of [2.46, 2.93])
      m.box(x * d, 0.016, z * d - 6.35, d * 0.099, 0.014, 0.062, parchment, 0, 0, a)
    m.box(x * 2.7, 0.017, z * 2.7 - 6.35, 0.08, 0.015, j % 4 ? 0.12 : 0.41, parchment, 0, 0, a)
  }
  star(m, 0, 0.02, -6.35, 2.18, parchment)
  track(front, random(seed), -19.7, 1.5)
  for (const k of [-1, 1]) {
    m.box(k * 2, 0.66, -0.5, 0.38, 1.48, 0.36, paint)
    m.tube(k * 2, 1.39, -0.5, 0.25, 0.28, starlight)
    // Shallow striped refuges at the front corners.
    for (let i = 0; i < 16; i++) {
      const a = Math.PI * i / 15
      m.box(k * 8.3 + 2 * Math.cos(a), 0.02, -1.8 - 2 * Math.sin(a), 0.27, 0.025, 0.12, paint, 0, 0, a)
    }
    star(m, k * 8.3, 0.027, -2.1, 0.79, paint)
  }
  // Overhead ore cable, well behind the action.
  for (let i = 0; i < 20; i++) {
    const at = j => [-24 + 2.6 * j, 9 + (j - 8) ** 2 * 0.043, -31 + 0.4 * j]
    m.beam(at(i), at(i + 1), 0.065, dark)
    if (i % 5 !== 3) continue
    const [x, y, z] = at(i)
    m.beam([x, y, z], [x, y - 1.35, z], 0.08, dark)
    m.rings(x, y - 2.2, z, [[0, 0.59], [1, 0.89], [1.1, 0.94]], 8, [paint, brass])
    star(m, x, y - 1.63, z + 0.83, 0.31, starlight, { up: true })
  }
  shadow(parent, bell.x, -foot - 1, 11, 6)
}

function hill(parent, m, r) {
  const { x, s } = bell
  for (let i = 0; i < 3; i++) {
    const w = 5.1 - i * 0.85
    sheet(m, r, torn(r, { x, s: 17.8 + i * 0.55, width: w, depth: 4.8 - i * 0.75 }, 32),
      i * height / 3 - 0.1, (i + 1) * height / 3, sunlit, { foil: 0.48 })
  }
  const length = summit - foot
  for (let i = 0; i < 12; i++) {
    const h = (i + 1) * height / 12, z = -foot - (i + 0.5) * length / 12
    m.box(x, h / 2, z, 3.48, h, 0.36, timber)
    m.box(x, h - 0.05, z + 0.03, 3.56, 0.1, 0.41, i % 2 ? parchment : '#f5d6a2')
  }
  m.box(x, height - 0.15, -s, 4.65, 0.28, 3.1, timber)
  for (const k of [-1, 1]) {
    const a = x + k * 1.78
    for (let i = 0; i < 5; i++) {
      const h = height * i / 4, z = -foot - length * i / 4
      m.box(a, h + 0.46, z, 0.17, 1.19, 0.19, paint)
      m.tube(a, h + 1.05, z, 0.17, 0.14, gold)
    }
    m.beam([a, 0.95, -foot], [a, height + 0.95, -summit], 0.14, turquoise, 4)
    m.box(a, height + 1.89, -s, 0.35, 3.83, 0.48, wood)
    m.box(a, height + 0.45, -s, 0.58, 0.95, 0.62, paint)
    m.beam([a, height + 2.53, -s], [x + k * 0.86, height + 3.6, -s], 0.14, timber, 4)
    m.box(a, height + 3.7, -s, 0.53, 0.74, 0.75, paint)
    m.tube(a, height + 4, -s, 0.27, 0.46, gold, 6, 0.02)
    m.triangle([a, height + 3.62, -s], [a + k * 1.25, height + 3.32, -s], [a, height + 3, -s], '#ca3c28')
  }
  m.box(x, height + 3.69, -s, 4.96, 0.4, 0.62, wood)
  m.box(x, height + 3.93, -s, 5.2, 0.15, 0.76, brass)
  const b = new Cut()
  b.rings(0, 0, 0, [[-2.35, 1.36], [-2.2, 1.39], [-2.04, 1.16], [-1.84, 1.04], [-1.72, 1], [-0.77, 0.85], [-0.5, 0.69], [-0.39, 0.58], [-0.28, 0.26], [0, 0.21]], 16,
    [brass, starlight, gold, brass, '#ffb425', gold, starlight, gold, slate])
  b.tube(0, -2.73, 0, 0.24, 0.48, brass, 8)
  star(b, 0, -1.23, 0.99, 0.48, '#fff2b2', { up: true })
  const gong = b.mesh(parent, x, height + 3.56, -s)
  glow(parent, x, height + 2.1, -s, 7.6)
  // Three separate courses fall away, exposing the rail, the treads and finally the landing.
  const pile = [0, 1, 2].map(i => {
    const a = new Cut()
    for (let j = 0; j < 14; j++) {
      const size = 0.46 + r() * 0.65
      const dx = (r() - 0.5) * (4.3 - i * 0.5)
      rubble(a, r, dx, (2 - i) * (1.18 - Math.abs(dx) * 0.27) + r() * 0.3, (r() - 0.5) * 1.36 - (2 - i) * 0.72, size, receding)
    }
    return a.mesh(parent, x, 0, -lane - 0.65)
  })
  const crack = new Cut()
  for (let i = 0; i < 8; i++) {
    const at = j => [Math.sin(j * 2.4) * 0.36 + j * 0.08, 0.28 + j * 0.24, -10.12 - j * 0.14]
    crack.beam(at(i), at(i + 1), 0.07, starlight, 5)
  }
  const seam = crack.mesh(parent, x, 0, 0, 'light')
  return (f, reduce) => {
    gong.rotation.z = (reduce ? 0.1 : 0.34) * f.ring * Math.sin(f.ring * Math.PI * 2)
    pile.forEach((o, i) => { o.visible = i >= f.cleared })
    seam.visible = f.cleared === 1
  }
}

function shaft(parent, m) {
  const { x, s } = pit
  const far = -s - 2
  m.rings(x, 0, far, [[0.02, 3.2, 2.47], [0.13, 3.05, 2.32]], 14, brass)
  m.rings(x, 0, far, [[0.14, 2.88, 2.19], [0.18, 2.85, 2.15]], 14, dark)
  for (let i = 0; i < 18; i++) m.tube(x + Math.cos(i * 2.3) * (0.8 + i * 0.1), 0.2, far + 1.46 * Math.sin(i * 2.3), 0.025 + i * 0.002, 0.01, '#e0eaff', 7)
  m.box(x, 0.04, -s + 0.32, 3.7, 0.12, 2.2, timber)
  for (const k of [-1, 1]) {
    m.box(x + k * 2.08, 2.2, -s + 1.56, 0.49, 4.42, 0.54, paint)
    m.box(x + k * 2.08, 0.56, -s + 1.56, 0.73, 1.14, 0.78, slate)
    m.beam([x + k * 2, 2.76, -s + 1.56], [x + k, 4, -s + 1.56], 0.15, brass)
  }
  m.box(x, 4.14, -s + 1.56, 5.4, 0.55, 0.75, paint)
  const gate = new Cut()
  for (let i = -4; i <= 4; i++) gate.box(i * 0.4, 1.27, 0, 0.19, 2.54, 0.25, wood)
  for (const y of [0.34, 2.18]) gate.box(0, y, 0.14, 4.12, 0.31, 0.21, timber)
  for (const k of [-1, 1]) gate.box(0, 1.27, 0.32, 3.02, 0.23, 0.13, gold, k * 0.72)
  const door = gate.mesh(parent, x, 0, -s + 1.56)
  return f => { door.position.y = -2.7 * (f.phase === 'rest' ? 1 : f.phase === 'ending' ? clamp(f.age / 1.6) : 0) }
}

function machine(parent, m) {
  const z = -lane
  for (const k of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const x = 10.9 + j * 2.25, h = 1.4 + j * 1.18
      m.box(x, h / 2, z + k * 1.48, 0.36, h, 0.38, wood)
      m.beam([x, 0.4, z + k * 1.48], [x + 2.25, h + 1, z + k * 1.48], 0.13, timber)
    }
    m.beam([9, 0.29, z + k * 1.49], [17, 4.46, z + k * 1.49], 0.26, paint, 4)
    m.box(1.9, 0.032, z + k * 1.46, 14.5, 0.046, 0.33, slate)
    for (let j = 0; j < 23; j++) m.box(-4.93 + j * 0.62, 0.061, z + k * 1.46, 0.28, 0.016, 0.34, gold, 0, 0, 0.56)
    m.box(11.95, 3, z + k * 1.65, 0.44, 6.32, 0.48, turquoise)
  }
  m.box(13, 1.96, z, 9.1, 0.29, 3, turquoise, 0.48)
  m.box(11.95, 6.11, z, 0.66, 0.43, 4.1, paint)
  const bar = new Cut()
  bar.box(0, 0, 0, 0.44, 0.82, 3.45, slate)
  for (let i = -2; i <= 2; i++) bar.box(-0.22, 0, i * 0.66, 0.1, 0.87, 0.32, gold, 0, 0.48)
  const stop = bar.mesh(parent, 11.95, 2.18, z)
  // A brass pull ring on the far end of a line of little links.
  const hoist = group(parent), chain = group(hoist, 2.2, 3.52, -6.1)
  const links = new Cut()
  for (let i = 0; i < 12; i++) links.box(0, i * 0.23, 0, i % 2 ? 0.08 : 0.19, 0.26, 0.11, i % 2 ? dark : brass)
  for (let i = 0; i < 12; i++) {
    const a = TAU * i / 12
    links.box(Math.sin(a) * 0.36, Math.cos(a) * 0.36, 0, 0.22, 0.11, 0.16, gold, -a)
  }
  links.mesh(chain)
  const cable = new Cut()
  cable.beam([2.2, 5.92, -6.1], [11.95, 6.32, z], 0.06, dark)
  for (const [x, y, depth] of [[2.2, 5.92, -6.1], [11.95, 6.32, z]]) {
    cable.beam([x, y, depth - 0.16], [x, y, depth + 0.16], 0.53, paint, 12)
    cable.beam([x, y, depth + 0.16], [x, y, depth + 0.24], 0.33, brass, 12)
  }
  cable.mesh(hoist)
  const ball = new Cut()
  ball.rings(0, 0, 0, [[-1.2, 0.64], [-0.66, 1.14], [0, 1.32], [0.14, 1.32], [0.93, 0.98], [1.27, 0.42]], 9, [mauve, slate, brass, mauve, rose])
  const stone = ball.mesh(parent)
  const shade = shadow(parent, 0, z, 3.9, 3.1)
  function draw(f) {
    const pulling = f.phase === 'pull'
    const raised = f.phase === 'rest' ? 1 : f.phase === 'ending' ? clamp(f.age / 1.6) : 0
    chain.scale.y = 1 - raised * 0.84
    chain.position.y = 3.52 + raised * 2 + (pulling ? Math.sin(f.u * TAU) * 1.13 : 0)
    stop.position.y = 2.18 + 2.9 * (pulling ? clamp((f.u - 0.6) * 3) : f.phase === 'roll' ? clamp((0.52 - f.u) * 5) : 0)
    shade.visible = stone.visible = !!f.ball || (f.cleared < 3 && f.phase !== 'break')
    const x = f.ball?.x ?? chute
    stone.position.set(x, 1.26 + Math.max(0, x - 9) * 0.52, z)
    stone.rotation.z = (chute - x) / 1.27
    shade.position.x = x
  }
  return { draw, hoist }
}

// Seen from `ahead` on Boulder Run, the yard starts at its entrance. The `hoist` hangs
// over the middle of it, in front of a camera looking back up the road.
export function quarry(parent, r, ahead = false) {
  const m = new Cut()
  yard(parent, m, r, ahead)
  const { hoist, draw: deliver } = machine(parent, m)
  const draw = [hill(parent, m, r), shaft(parent, m), deliver]
  m.mesh(parent)
  return { hoist, draw: (f, reduce) => draw.forEach(fn => fn(f, reduce)) }
}
