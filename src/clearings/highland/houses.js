import { Cut, TAU, cream, gold, glow, group, lightPool, shadow } from '../../paper.js'
import { lamp } from '../foxShrine/pavilion.js'

const beam = '#502539', oak = '#a44a33', trim = '#ffb756', snow = '#e2edff'
const paints = ['#ba3931', '#277478', '#da732d', '#925472']

// A folded paper star with the creases running to the centre.
export function star(m, x, y, z, size, lit) {
  const point = j => {
    const a = TAU * j / 16, r = size * (j % 2 ? 0.37 : j % 4 ? 0.74 : 1)
    return [x + r * Math.sin(a), y + r * Math.cos(a), z]
  }
  for (let j = 0; j < 16; j++) m.triangle(point(j), point(j + 1), [x, y, z + size * 0.29],
    lit ? j % 2 ? '#fff5ac' : '#ffad25' : j % 2 ? '#97c0e2' : '#41728b')
}

function windowPane(m, lit, x, y, z, w, h) {
  m.box(x, y, z, w + 0.22, h + 0.22, 0.16, beam)
  lit.box(x, y, z + 0.1, w, h, 0.04, '#ffb442')
  lit.box(x, y + h * 0.19, z + 0.13, w * 0.97, h * 0.55, 0.03, '#ffe187')
  m.box(x, y, z + 0.16, 0.056, h, 0.06, beam)
  m.box(x, y, z + 0.16, w, 0.059, 0.06, beam)
  m.box(x, y - h * 0.5 - 0.11, z + 0.1, w + 0.37, 0.11, 0.36, snow)
}

function chimney(g, m, side) {
  const x = 1.44 * side
  m.box(x, 4.43, -0.63, 0.65, 2.73, 0.73, '#7b4249')
  m.box(x, 5.72, -0.63, 0.85, 0.24, 0.9, beam)
  m.box(x, 5.86, -0.63, 0.92, 0.17, 0.97, snow)
  m.tube(x, 5.9, -0.63, 0.23, 0.17, beam, 7)
  // The strip of smoke thins as it curls up over the eaves.
  const smoke = new Cut()
  const edge = (j, d) => {
    const t = j / 22
    return [0.28 * Math.sin(11 * t) + t ** 2 * 1.9 + d * (0.07 + 0.12 * t) * (1 - t ** 4), 3.7 * t, t * 0.36]
  }
  for (let j = 0; j < 22; j++)
    smoke.quad(edge(j, -1), edge(j, 1), edge(j + 1, 1), edge(j + 1, -1), j < 9 ? '#bfbbd8' : '#979bc5')
  return smoke.mesh(g, x, 6.03, -0.63, undefined, false)
}

// The same houses seen high above the last turn in the road surround the square.
export function cottage(parent, x, y, z, yaw, size, paint, far = false) {
  const g = group(parent, x, y, z), m = new Cut(), lit = new Cut(), color = paints[paint]
  g.rotation.y = yaw
  g.scale.setScalar(size)
  m.box(0, 0.16, 0, 5.7, 0.94, 4.53, '#605066')
  m.box(0, 1.9, 0, 5.4, 2.71, 4.25, color)
  for (const d of [-1, 1]) {
    m.triangle([-2.7, 3.2, d * 2.12], [2.7, 3.2, d * 2.12], [0, 5.61, d * 2.12], oak)
    m.box(d * 2.6, 1.84, 0, 0.24, 2.97, 4.49, beam)
    const pitch = -d * 0.74
    m.box(d * 1.61, 4.21, 0, 4.56, 0.34, 5.48, beam, pitch)
    m.box(d * 1.64, 4.4, 0, 4.69, 0.42, 5.52, snow, pitch)
    m.box(d * 1.64, 4.21, 2.78, 4.49, 0.09, 0.1, trim, pitch)
    m.box(0, 2.95, d * 2.18, 5.47, 0.23, 0.25, beam)
    windowPane(m, lit, 1.63 * d, 1.76, 2.18, 0.98, 1.19)
    if (far) continue
    glow(g, 1.63 * d, 1.76, 2.45, 3.58)
    for (const k of [-1, 1]) {
      lit.box(d * 2.736, 1.67, k * 1.07, 0.11, 1.24, 0.97, '#ffb145')
      m.box(d * 2.82, 1.67, k * 1.07, 0.11, 0.09, 1.07, beam)
      m.box(d * 2.82, 1.67, k * 1.07, 0.11, 1.27, 0.09, beam)
    }
    for (let j = 0; j < 9; j++) {
      const u = 0.32 + j * 0.36, h = 5.78 - u * 0.91, drop = 0.17 + 0.4 * Math.sin(j * 7 + x) ** 2
      m.tube(d * u, h - drop, 2.7, 0.004, drop, '#a5dafa', 5, 0.079)
      m.box(d * (0.25 + j * 0.28), 2.94, 2.322, 0.11, 0.11, 0.03, j % 2 ? cream : '#c84431', 0.78)
    }
    for (let j = 0; j < 6; j++)
      m.rings(d * 3.39, 2.97, -2.23 + j * 0.9, [[-0.3, 0.15], [0, 0.47], [0.31, 0.41]], 6, snow, j)
    m.beam([0, 3.14, 2.17], [d * 1.42, 4.25, 2.17], 0.088, beam, 5)
  }
  m.box(0, 1.45, 2.23, 1.24, 2.29, 0.21, beam)
  m.box(0, 1.39, 2.36, 0.93, 2.05, 0.08, '#843326')
  windowPane(m, lit, 0, 3.98, 2.21, 0.86, 0.91)
  star(lit, 0, 1.85, 2.46, 0.32, true)
  for (let j = 0; j < 3; j++) m.box(0, 0.38 - j * 0.15, 2.54 + j * 0.26, 1.8, 0.25, 0.41, j === 2 ? snow : oak)
  const smoke = chimney(g, m, paint % 2 ? 1 : -1)
  m.mesh(g)
  lit.mesh(g, 0, 0, 0, 'light', false)
  if (!far) {
    glow(g, 0, 4, 2.54, 3)
    shadow(g, 0, 0.3, 8.5, 7)
    lightPool(group(g, 0, 0, 2.6), 7.7, 4.5)
  }
  return t => {
    smoke.rotation.z = 0.13 * Math.sin(t * 1.48 + x)
    smoke.scale.x = 0.84 + 0.22 * Math.sin(t + z)
  }
}

export function belfry(parent) {
  const g = group(parent, 0, 0, -24.7), m = new Cut(), light = new Cut()
  m.box(0, 1.76, 0, 4.32, 3.84, 4.67, '#9f3842')
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    m.box(1.74 * x, 3.62, 2 * z, 0.34, 7.45, 0.34, beam)
    m.box(1.74 * x, 5, 2 * z, 0.38, 0.24, 0.38, trim)
    m.beam([x * 1.74, 5.67, z * 2], [x * 0.55, 6.96, z * 2], 0.16, oak, 6)
  }
  for (const [y, w, h, c] of [[3.36, 5.2, 0.52, beam], [3.8, 5.5, 0.44, snow], [6.85, 4.6, 0.3, trim],
    [7.12, 5.47, 0.41, beam], [7.42, 5.8, 0.26, snow]]) m.box(0, y, 0, w, h, w, c)
  for (const d of [-1, 1]) {
    windowPane(m, light, d * 1.22, 1.67, 2.44, 0.86, 1.72)
    lamp(g, 1.78 * d, 5.34, 2.39, 0.84, true)
  }
  const bell = new Cut()
  bell.rings(0, 0, 0, [[-2.16, 1.15], [-1.89, 0.91], [-0.48, 0.62], [-0.25, 0.28], [0, 0.14]],
    12, ['#f29531', '#ca7029', gold, beam])
  bell.tube(0, -1.71, 0, 0.94, 0.12, gold, 12)
  bell.tube(0, -2.41, 0, 0.19, 0.42, beam, 7)
  const swinging = bell.mesh(g, 0, 6.91, 0)
  m.rings(0, 7.53, 0, [[0, 4.24], [1.4, 2.08], [4.6, 0.08]], 4, ['#517695', '#25506c'], Math.PI / 4)
  m.rings(0, 7.84, 0, [[0, 4.26], [1.42, 2.13], [4.68, 0.06]], 4, [snow, '#b5d1ee'], Math.PI / 4)
  m.tube(0, 12.23, 0, 0.068, 1.38, beam, 6)
  star(light, 0, 13.47, 0, 0.95, true)
  glow(g, 0, 13.5, 0, 5.6)
  light.mesh(g, 0, 0, 0, 'light', false)
  m.mesh(g)
  return age => { swinging.rotation.z = Math.sin(age * 6) * 0.48 * Math.exp(-age * 0.69) }
}
