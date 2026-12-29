import { Cut, group, TAU, cream, ink, gold, clamp } from '../../paper.js'

export function pad(m, x, z, r, angle, bloom = false) {
  for (let i = 0; i < 13; i++) {
    const edge = j => {
      const a = angle + TAU * j / 14
      return [x + Math.sin(a) * r, 0.06, z + Math.cos(a) * r]
    }
    m.triangle([x, 0, z], edge(i), edge(i + 1), ['#84ae35', '#a2bf40', '#95b632'][i % 3])
    m.quad(edge(i), edge(i + 1), [edge(i + 1)[0], -0.02, edge(i + 1)[2]],
      [edge(i)[0], -0.02, edge(i)[2]], '#326847')
  }
  if (!bloom) return
  for (let j = 0; j < 14; j++) {
    const a = TAU * j / 14, d = j % 2 ? 0.68 : 0.47
    m.blade([x, 0.055, z], [x + Math.sin(a) * r * d, 0.08 + r * (1 - d), z + Math.cos(a) * r * d],
      r * 0.21, j % 2 ? '#fc7092' : '#ffe8d4', [0, -0.06, 0], [0, 1, 0])
  }
  m.tube(x, 0.05, z, 0.12, r * 0.35, gold, 7)
}

function ripple(parent, x, z, size, phase) {
  const m = new Cut()
  const p = (i, d) => [d * Math.sin(i * TAU / 32), 0, d * Math.cos(i * TAU / 32)]
  for (let j = 0; j < 32; j++)
    if (j % 9 < 7) m.quad(p(j, 1), p(j + 1, 1), p(j + 1, 0.974), p(j, 0.974), '#b2efe0')
  const ring = m.mesh(parent, x, -0.086, z, undefined, false)
  return t => {
    const f = (t * 0.45 + phase) % 1
    ring.scale.setScalar(size * (0.45 + 0.62 * f))
    ring.visible = f < 0.94
  }
}

export function frog(parent, x, z, size, angle) {
  const g = group(parent, x, -0.04, z), m = new Cut(), eyes = new Cut(), throat = new Cut()
  g.rotation.y = angle
  g.scale.setScalar(size)
  pad(m, 0, 0, 0.95, 2)
  m.rings(0, 0.07, 0, [[0, 0.34], [0.35, 0.53], [0.67, 0.36]], 9, '#69aa30')
  m.rings(0, 0.48, 0.12, [[0, 0.45, 0.35], [0.18, 0.64, 0.5], [0.45, 0.39, 0.31]], 10, [cream, '#92c333'])
  for (const side of [-1, 1]) {
    const u = 0.32 * side
    m.rings(u * 1.6, 0.08, -0.13, [[0, 0.2], [0.24, 0.26], [0.42, 0.12]], 7, '#529033')
    m.beam([u, 0.57, 0.29], [u, 0.14, 0.51], 0.096, '#91b834')
    for (let j = -1; j <= 1; j++)
      m.beam([u, 0.14, 0.5], [u + j * 0.13, 0.12, 0.72 - Math.abs(j) * 0.05], 0.046, gold)
    m.beam([0, 0.67, 0.624], [u, 0.72, 0.54], 0.018, ink)
    m.beam([u * 1.37, 0.73, 0.39], [u * 1.37, 0.74, 0.458], 0.079, '#fb9266')
    eyes.rings(u, 0, 0.2, [[0, 0.2], [0.24, 0.27], [0.44, 0.15]], 9, '#8ec43e')
    eyes.beam([u, 0.23, 0.33], [u, 0.31, 0.452], 0.192, '#fff2aa', 12)
    eyes.beam([u, 0.31, 0.45], [u, 0.35, 0.51], 0.123, ink, 10)
    eyes.tube(u - 0.036, 0.419, 0.48, 0.044, 0.033, '#ffffff', 6)
  }
  m.mesh(g)
  const lids = eyes.mesh(g, 0, 0.78, 0)
  throat.rings(0, 0, 0, [[-0.23, 0.13], [-0.04, 0.29], [0.14, 0.22]], 8, '#ffe883')
  const chin = throat.mesh(g, 0, 0.45, 0.38)
  return (t, quiet) => {
    lids.scale.y = 1 - 0.93 * Math.max(0, 1 - Math.abs((t + size) % 4 - 2) * 8)
    chin.scale.setScalar(quiet > 1 ? 1 + 0.48 * Math.max(0, Math.sin(t * 9 + x)) ** 4 : 1)
  }
}

function turtle(parent, x, z, size, angle, delay) {
  const root = group(parent, x, -0.04, z)
  root.scale.setScalar(size)
  root.rotation.y = angle
  const shell = new Cut(), body = new Cut()
  pad(shell, 0, 0, 0.88, 0.23)
  shell.rings(0, 0.05, 0, [[0, 0.77], [0.1, 0.82], [0.48, 0.49], [0.6, 0.32]], 8,
    ['#ffd562', '#488859', '#7cb346'])
  for (let i = 0; i < 8; i++) {
    const a = (i + 0.5) * TAU / 8
    shell.blade([0.72 * Math.sin(a), 0.2, 0.72 * Math.cos(a)],
      [0.48 * Math.sin(a), 0.49, 0.48 * Math.cos(a)], 0.16, '#c0d64d', [0, 0.035, 0], [0, 1, 0])
  }
  const lid = shell.mesh(root)
  body.rings(0, 0, 0.92, [[0, 0.22], [0.16, 0.38], [0.52, 0.33], [0.64, 0.18]], 9, [cream, '#99c844', '#bcd347'])
  for (const side of [-1, 1]) {
    for (const end of [-1, 1])
      body.blade([side * 0.4, 0.08, end * 0.28], [side * 1.04, 0.11, end * 0.72], 0.235, '#a2c84e',
        [0, 0.05, 0], [0, 1, 0])
    const u = side * 0.23
    for (const j of [-1, 1])
      body.beam([u, 0.46, 1.21], [u + j * 0.084, 0.523, 1.21 - j * side * 0.063], 0.025, ink, 5)
  }
  const head = body.mesh(root)
  head.name = 'turtle'
  return (t, quiet) => {
    const f = clamp((quiet - 3.5 - delay) / 1.4, 0, 1)
    const open = f * f * (3 - 2 * f)
    lid.scale.y = 0.095 + open * 0.91
    head.visible = open > 0.08
    head.scale.set(0.4 + open * 0.6, open, open)
    root.rotation.y = angle + Math.sin(t * 0.8 + delay) * 0.13
    root.position.y = -0.045 + Math.sin(t * 2 + x) * 0.026
  }
}

export function dragonfly(parent, i) {
  const m = new Cut(), wings = new Cut()
  m.beam([0, 0, -0.55], [0, 0, 0.21], 0.036, '#413151', 6, 0.086)
  for (let j = 1; j <= 4; j++) m.tube(0, 0, -j * 0.1, 0.037, 0.064, '#ff802f', 5)
  for (const sign of [-1, 1]) {
    m.tube(sign * 0.068, -0.03, 0.22, 0.072, 0.115, gold, 7)
    for (const end of [-1, 1])
      wings.blade([0, 0, 0], [sign * 0.65, 0.19, end * 0.28], 0.11,
        end === 1 ? '#efffff' : '#8efff1', [0, 0, 0], [0, 1, 0])
  }
  const insect = m.mesh(parent)
  const wing = wings.mesh(insect, 0, 0, 0, 'light')
  return t => {
    const a = t * 0.68 + i * 2.1
    insect.position.set(2 + 4.6 * Math.sin(a), 1.22 + Math.sin(4 * a) * 0.36, -9 + 3.4 * Math.sin(2 * a))
    insect.rotation.y = Math.atan2(4.6 * Math.cos(a), 6.8 * Math.cos(2 * a))
    wing.scale.y = 1.35 * Math.sin(t * 42 + i)
  }
}

export function wildlife(parent) {
  const m = new Cut(), animate = []
  for (const [x, s, size, bloom] of [
    [-1.9, 10.5, 0.48, true], [-0.98, 12.3, 0.52], [1.2, 11.45, 0.69, true],
    [1.8, 12.65, 0.44], [3.9, 12.64, 0.6, true], [5.4, 11.48, 0.48], [5.94, 11, 0.33],
    [-1.6, 6.76, 0.64, true], [-0.94, 6, 0.36], [1.48, 4.89, 0.37, true],
    [4.94, 6.26, 0.5, true], [5.75, 7, 0.35], [2.1, 15.7, 0.44, true], [8.7, 9.89, 0.39],
  ]) pad(m, x, -s, size, x * 5, bloom)
  m.mesh(parent, 0, -0.057, 0)
  for (const [x, s, size, angle] of [[-0.33, 11.34, 1.1, 0.29], [4.48, 11.3, 0.74, -0.52], [-0.42, 7.52, 0.62, 0.5]]) {
    animate.push(frog(parent, x, -s, size, angle), ripple(parent, x, -s, size * 1.38, size))
  }
  for (const [x, s, size, angle, delay] of [[2.08, 6.95, 1.21, -0.38, 0], [0.21, 6.07, 0.65, -0.64, 0.56], [3.82, 6.02, 0.75, 0.31, 1.2]]) {
    animate.push(turtle(parent, x, -s, size, angle, delay), ripple(parent, x, -s, size * 1.4, delay))
  }
  for (let i = 0; i < 3; i++) animate.push(dragonfly(parent, i))
  return (time, quiet) => {
    for (const update of animate) update(time, quiet)
  }
}
