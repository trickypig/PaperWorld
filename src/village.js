import { Vector3 } from 'three'
import { Cut, group, gold, cream, ink, red, shade, choose, shadow, glow, TAU } from './paper.js'
const timber = '#5b312d',
  oak = '#88442d',
  iron = '#332134',
  copper = '#b96337'

function lanternGlass(parent, lit) {
  const glass = new Cut()
  glass.rings(
    0, 0, 0,
    [
      [0.13, 0.247],
      [0.31, 0.292],
      [0.65, 0.312],
    ],
    6,
    lit ? ['#ffb627', '#fff181'] : ['#37334b', '#504c66'],
  )
  const panes = glass.mesh(parent, 0, 0, 0, lit ? 'light' : undefined)
  if (lit) glow(panes, 0, 0.418, 0.22, 2.55)
  return panes
}

export function lantern(parent, x, y, z, s = 1, post = false) {
  const g = group(parent, x, y, z),
    b = new Cut()
  if (post) {
    b.tube(0, -y / s, 0, 0.082, y / s, iron, 8)
    b.tube(0, -y / s, 0, 0.198, 0.48, iron, 8, 0.13)
    b.tube(0, -y / s + 0.44, 0, 0.15, 0.066, copper)
    b.tube(0, -0.28, 0, 0.092, 0.29, copper, 8, 0.223)
  }
  b.tube(0, 0, 0, 0.305, 0.08, iron, 6)
  b.tube(0, 0.075, 0, 0.263, 0.057, gold, 6)
  b.tube(0, 0.641, 0, 0.408, 0.091, iron, 6)
  b.tube(0, 0.71, 0, 0.384, 0.267, iron, 6, 0.065)
  b.tube(0, 0.965, 0, 0.066, 0.122, copper)
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6
    b.beam(
      [Math.sin(a) * 0.249, 0.084, Math.cos(a) * 0.249],
      [Math.sin(a) * 0.32, 0.668, Math.cos(a) * 0.32],
      0.028,
      iron,
      4,
    )
  }
  b.mesh(g)
  g.scale.setScalar(s)
  return { head: g, light: lanternGlass(g, true) }
}

export function questLantern(parent) {
  const foot = new Cut(), stem = new Cut(), finial = new Cut()
  foot.tube(0, 0.018, 0, 0.56, 0.23, '#635266', 8, 0.494)
  foot.tube(0, 0.243, 0, 0.506, 0.08, gold, 8, 0.427)
  foot.mesh(parent)
  stem.box(0, 0.51, 0, 0.43, 1.04, 0.424, red)
  stem.sprig(0, 0.16, 0.24, 0.718)
  const post = stem.mesh(parent, 0, 0.32, 0)
  const { head, light } = lantern(parent, 0, 0, 0)
  const dark = lanternGlass(head, false)
  finial.blade([0, 0.9, 0], [0, 1.35, 0], 0.12, gold)
  finial.mesh(head)

  // Start saved lanterns at rest. Only a change during play triggers the spring.
  let wasLit, started = -Infinity
  return (lit, time, reducedMotion) => {
    if (wasLit !== undefined && lit !== wasLit) started = time
    wasLit = lit
    light.visible = lit
    dark.visible = !lit
    const age = time - started
    const bounce = reducedMotion || age >= 0.62 ? 0 : Math.exp(-8 * age) * Math.cos(17 * age)
    const extension = lit ? 1 - bounce : bounce
    post.scale.y = 0.26 + 0.76 * extension
    head.position.y = post.position.y + post.scale.y
    head.scale.setScalar(0.98 + 0.41 * extension)
    return head.position.y + 1.35 * head.scale.y
  }
}
export function maple(m, x, y, z, s, color, a = 0) {
  // Five creased lobes on a single stem.
  const u = [Math.cos(a), Math.sin(a), 0],
    v = [-Math.sin(a), Math.cos(a), 0]
  const p = (i, j, d = 0) => [x + s * (i * u[0] + j * v[0]), y + s * (i * u[1] + j * v[1]), z + s * d]
  for (let i = -2; i <= 2; i++) {
    const len = 1 - Math.abs(i) * 0.134,
      rot = i * 0.665
    m.blade(p(0, 0), p(Math.sin(rot) * len, Math.cos(rot) * len), s * 0.194, color, [0, 0, s * 0.036])
  }
}
export function tree(parent, x, z, r, size = 1, pine = false) {
  const g = group(parent, x, 0, z),
    m = new Cut(),
    bark = '#462334'
  g.scale.setScalar(size)
  if (pine) {
    m.tube(0, 0, 0, 0.28, 4, timber, 7, 0.146)
    for (let j = 0; j < 4; j++) {
      const radius = 1.8 - j * 0.328
      m.tube(0, 1 + j * 1.14, 0, radius, 3.1, ['#143c44', '#225257', '#2d5c59', '#397269'][j], 8, 0.01)
    }
  } else {
    m.beam([0, 0, 0], [0.07, 2.65, 0.16], 0.52, bark, 8, 0.292)
    m.beam([0.07, 2.65, 0.16], [-0.63, 4.95, 0], 0.32, bark, 7, 0.149)
    for (let i = 0; i < 9; i++) {
      const a = (TAU * i) / 9,
        tx = Math.sin(a) * 2.25,
        tz = Math.cos(a) * 2.04,
        h = 3.49 + r() * 2
      m.beam([0.07, 1.75 + r(), 0.14], [tx * 0.68, h - 0.54, tz * 0.68], 0.212, bark, 6, 0.119)
      m.beam([tx * 0.68, h - 0.54, tz * 0.68], [tx, h, tz], 0.124, bark, 6, 0.05)
      m.rings(
        tx,
        h,
        tz,
        [
          [0, 1.09, 0.96],
          [0.65, 1.57, 1.31],
          [1.6, 0.62, 0.68],
        ],
        7,
        ['#89152e', '#c31f32'],
      )
      for (let k = 0; k < 12; k++) {
        const l = r() * TAU
        maple(
          m,
          tx + Math.sin(l) * 1.19,
          h + 0.34 + r() * 1.04,
          tz + Math.cos(l) * 1.16,
          0.58 + r() * 0.64,
          choose(r, ['#ef3929', '#a20b30', '#de192c', '#ff6231', '#8c1330']),
          r() * TAU,
        )
      }
    }
  }
  m.mesh(g)
  shadow(g, 0, 0, 3)
  return g
}
export function banner(m, x, y, z, s = 1) {
  m.box(x, y, z, s * 1.24, 0.069, 0.09, copper)
  m.quad(
    [x - s * 0.5, y, z],
    [x + s * 0.5, y, z],
    [x + s * 0.5, y - 1.39 * s, z],
    [x - s * 0.5, y - 1.39 * s, z],
    red,
  )
  m.triangle([x - s * 0.5, y - 1.39 * s, z], [x + s * 0.5, y - 1.39 * s, z], [x, y - s * 1.91, z], red)
  for (const a of [-1, 1]) {
    m.box(x + a * 0.45 * s, y - s * 0.687, z + 0.012, s * 0.024, s * 1.366, 0.016, gold)
    m.beam([x + a * 0.45 * s, y - s * 1.37, z + 0.02], [x, y - s * 1.81, z + 0.02], s * 0.013, gold, 4)
  }
  m.sprig(x, y - 1.34 * s, z + 0.023, s * 1.08)
}
function windowPane(m, l, x, y, z, w, h) {
  m.box(x, y, z, w + 0.18, h + 0.21, 0.16, timber)
  l.box(x, y, z + 0.09, w, h, 0.03, '#ffc342')
  for (const s of [-1, 1]) {
    m.box(x + w * 0.238 * s, y + h * 0.09, z + 0.12, w * 0.052, h * 0.63, 0.064, oak, s * 0.63)
    m.box(x + w * 0.236 * s, y - h * 0.26, z + 0.12, w * 0.052, h * 0.61, 0.064, oak, -s * 0.63)
  }
  m.box(x, y, z + 0.12, 0.059, h, 0.08, timber)
  m.box(x, y - h * 0.5, z + 0.12, w + 0.34, 0.14, 0.42, oak)
  m.triangle(
    [x - w * 0.65, y + h * 0.55, z + 0.14],
    [x + w * 0.65, y + h * 0.55, z + 0.14],
    [x, y + h * 0.77, z + 0.14],
    timber,
  )
}
export function house(parent, x, z, r, stall = false) {
  const g = group(parent, x, 0, z),
    b = new Cut(),
    l = new Cut()
  g.rotation.y = -Math.sign(x) * (0.98 + r() * 0.21)
  const w = 2.65,
    h = 4.65 + r() * 0.8,
    plaster = choose(r, ['#f6bc80', '#e6a470', '#ecbf8d', '#dfa769'])
  g.userData.gable = new Vector3(0, h + 2.86, 0.8)
  b.box(0, h / 2, -2.62, w * 2, h, 5.2, plaster)
  b.box(0, 0.41, -2.62, w * 2 + 0.07, 0.82, 5.32, '#755361')
  for (const side of [-1, 1]) {
    b.triangle(
      [-w, h, side === 1 ? 0 : -5.24],
      [w, h, side === 1 ? 0 : -5.24],
      [0, h + 2.78, side === 1 ? 0 : -5.24],
      plaster,
    )
    b.box(0, 2.6, -2.61, 5.47, 0.26, 5.62, timber)
    b.box(side * w, 2.44, -2.66, 0.19, 4.88, 0.22, timber)
    for (const tz of [0, -5.24]) {
      b.box(side * (w - 0.055), h / 2, tz, 0.24, h, 0.27, timber)
      b.box(side * 1.085, h / 2, tz, 0.175, h, 0.198, timber)
      b.box(side * 2.14, h - 0.61, tz, 0.161, 1.68, 0.18, timber, side * -0.718)
      b.box(side * 2.08, 1.911, tz, 0.18, 1.66, 0.21, oak, side * -0.76)
    }
    windowPane(b, l, side * 1.81, 1.5, 0.095, 0.81, 1.11)
    windowPane(b, l, side * 1.73, h - 1.03, 0.075, 0.735, 1.17)
    b.box(side * 1.45, h + 1.286, -2.54, 4.52, 0.235, 6.27, '#352839', -side * 0.828)
    b.box(side * 1.46, h + 1.29, 0.62, 4.5, 0.245, 0.36, timber, -side * 0.827)
    for (let j = 0; j < 7; j++) {
      for (let k = 0; k < 9; k++) {
        const a = j * 0.57 + 0.307
        b.box(
          side * (a * 0.697 + 0.081),
          h + 2.94 - a * 0.74,
          -k * 0.71 + 0.437 + (j % 2) * 0.16,
          0.836,
          0.093,
          0.696,
          choose(r, ['#4a3950', '#51425a', '#48415e', '#635472', '#57506c']),
          -side * 0.76,
        )
      }
    }
    b.box(0, h, -2.62, 5.5, 0.21, 5.52, timber)
    b.box(0, h + 1.4, 0.02, 0.19, 2.96, 0.198, timber)
  }
  b.box(0, 1.13, 0.093, 1.69, 2.28, 0.17, timber)
  for (let i = 0; i < 6; i++) b.box((i - 2.5) * 0.236, 1.077, 0.19, 0.229, 2.14, 0.1, i % 2 ? oak : '#773921')
  b.box(0, 0.129, 0.38, 2.014, 0.245, 0.99, '#906458')
  for (const y of [0.54, 1.84]) b.box(-0.41, y, 0.269, 0.69, 0.085, 0.051, iron)
  b.tube(0.497, 1.03, 0.254, 0.081, 0.128, gold, 6)
  b.box(1.58, h + 1, -3.1, 0.6, 3.73, 0.7, '#674047')
  b.box(1.58, h + 2.89, -3.1, 0.78, 0.26, 0.856, timber)
  windowPane(b, l, 0, h + 0.957, 0.13, 0.78, 1.124)
  windowPane(b, l, 0, h - 1.07, 0.1, 1.15, 1.39)
  for (let j = 0; j < 14; j++)
    maple(
      b,
      (r() - 0.5) * 1.49,
      h - 1.76,
      0.349,
      0.239 + r() * 0.253,
      choose(r, [red, '#9d3a21', '#82913a']),
      r() * TAU,
    )
  if (stall) {
    for (let j = 0; j < 11; j++) {
      const x = (j - 5) * 0.426,
        paint = j % 2 ? '#ffd998' : red
      b.box(x, 2.766, 1.035, 0.432, 0.046, 2.39, paint, 0, 0.434)
      b.quad(
        [x - 0.212, 2.31, 2.12],
        [x + 0.212, 2.31, 2.12],
        [x + 0.212, 2.12, 2.12],
        [x - 0.212, 2.12, 2.12],
        paint,
      )
      b.triangle([x - 0.212, 2.12, 2.12], [x + 0.212, 2.12, 2.12], [x, 1.951, 2.121], paint)
    }
    for (const s of [-1, 1]) b.tube(s * 2.246, 0, 2.044, 0.059, 2.41, timber)
    b.box(0, 0.53, 1.6, 4.47, 1, 0.83, oak)
    b.box(0, 1, 1.619, 4.68, 0.147, 0.96, '#bb6b3a')
    for (let j = -2; j <= 2; j++) {
      b.tube(0.854 * j, 1, 1.65, 0.29, 0.28, timber, 8, 0.408)
      for (let k = 0; k < 10; k++)
        b.rings(
          0.854 * j + r() * 0.51 - 0.244,
          1.186 + r() * 0.136,
          1.346 + r() * 0.448,
          [
            [0, 0.077],
            [0.117, 0.135],
            [0.254, 0.057],
          ],
          6,
          j % 2 ? '#ed2133' : '#ff9a22',
        )
    }
  } else {
    banner(b, -1.19, 4.66, 0.449, 1.03)
    for (const s of [1, -1]) {
      b.box(2.15 * s, 3.47, 0.66, 0.094, 0.133, 1.3, timber)
      b.tube(2.15 * s, 2.89, 1.28, 0.039, 0.566, iron)
      lantern(g, 2.15 * s, 1.95, 1.28, 0.929)
    }
  }
  b.mesh(g)
  l.mesh(g, 0, 0, 0, 'light')
  shadow(g, 0, 0.35, 6, 2)
  g.scale.setScalar(0.89 + r() * 0.18)
  return g
}
function flagLine(parent, pos, count, drop) {
  const b = new Cut()
  for (let i = 0; i < count; i++) {
    const a = pos(i / count),
      v = pos((i + 1) / count)
    b.beam(a, v, 0.014, timber, 4)
    const tip = pos((i + 0.5) / count)
    tip[1] -= drop
    b.triangle(a, v, tip, i % 3 === 0 ? '#ffc452' : i % 2 ? red : '#ffe0a4')
  }
  return b.mesh(parent)
}
export function bunting(parent, x, z) {
  const pos = (i) => [x + i, 5.55 + i * i * 0.043, z + 0.77 * Math.sin(i * 0.54)]
  return flagLine(parent, t => pos(14 * t - 7), 28, 0.64)
}
export function gableBunting(parent, left, right) {
  // Both houses share the same parent. Include their different scales and rotations.
  const [start, end] = [left, right].map(house => {
    house.updateMatrix()
    return house.userData.gable.clone().applyMatrix4(house.matrix)
  })
  return flagLine(parent, t => {
    const point = start.clone().lerp(end, t)
    point.y -= 4 * 2.4 * t * (1 - t)
    return point.toArray()
  }, 24, 0.54)
}
export function millwheel(parent, x, z) {
  const m = new Cut(),
    g = group(parent, x, 2.15, z)
  g.rotation.y = -0.7 * Math.sign(x)
  for (let j = 0; j < 16; j++) {
    const a = (TAU * j) / 16
    m.box(1.97 * Math.sin(a), 1.97 * Math.cos(a), 0, 0.81, 0.19, 0.84, oak, -a)
    m.box(2.15 * Math.sin(a), 2.15 * Math.cos(a), 0, 0.18, 0.38, 1.06, timber, -a)
    m.beam([0, 0, 0.17], [Math.sin(a) * 2, Math.cos(a) * 2, 0.17], 0.098, timber, 5)
  }
  m.beam([0, 0, -0.72], [0, 0, 0.75], 0.398, copper, 10)
  return m.mesh(g)
}
