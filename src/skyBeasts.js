import { Cut, TAU, gold, cream, ink, red } from './paper.js'
import { tuning } from './tuning.js'

const navy = '#17264d', jade = '#008899', frost = '#c4fcff', plum = '#502275'

function eyes(m, x, y, z) {
  for (const side of [-1, 1]) {
    m.blade([side * 0.04, y - 0.07, z], [side * x, y + 0.12, z - 0.07], 0.077, gold)
    m.box(side * x * 0.59, y + 0.007, z + 0.012, 0.036, 0.095, 0.024, ink)
  }
}

export function galeRam(shape, m) {
  // A woolly cloud with curled brass horns and a flared windpipe.
  m.rings(0, 1, 0, [[-0.6, 0.25], [-0.26, 0.65], [0.23, 0.69], [0.62, 0.33]], 9, [navy, jade, frost])
  for (let j = 0; j < 9; j++) {
    const a = j * TAU / 9
    m.rings(0.61 * Math.sin(a), 1.02 + 0.57 * Math.cos(a), 0.04,
      [[-0.31, 0.16], [0, 0.36], [0.34, 0.2]], 7, ['#6cbace', frost])
  }
  m.beam([0, 1.15, 0.26], [0, 1, 0.76], 0.56, navy, 8, 0.41)
  eyes(m, 0.36, 1.09, 0.8)
  for (const side of [-1, 1]) {
    const at = j => {
      const a = j * 0.51, r = 0.56 - j * 0.033
      return [side * (0.78 - r * Math.cos(a)), 1.36 + r * Math.sin(a), 0.29 + 0.026 * j]
    }
    for (let j = 0; j < 12; j++)
      m.beam(at(j), at(j + 1), 0.215 - j * 0.014, j % 3 ? gold : '#be6024', 7, 0.201 - j * 0.014)
    m.blade([0, 0.68, 0.39], [side * 0.54, 0.09, -0.35], 0.17, jade)
  }
  const horn = new Cut()
  horn.beam([0, 0, 0], [0, 0, 0.36], 0.12, '#cf542b', 9, 0.25)
  horn.beam([0, 0, 0.36], [0, 0, 0.42], 0.29, gold, 9)
  horn.beam([0, 0, 0.42], [0, 0, 0.43], 0.21, ink, 9)
  const snout = horn.mesh(shape, 0, 0.83, 0.67)
  return (f, dt, t, reduce) => {
    const breath = f.gust ? 1 - f.wind / tuning.enemies.ram.windup : 0
    snout.scale.setScalar(1 + breath * 0.75)
    shape.scale.setScalar(1 + breath * 0.19)
    shape.position.y = reduce ? 0 : 0.09 * Math.sin(t * 4 + f.s)
    shape.rotation.x = f.flash > 0 ? -0.28 : -breath * 0.14
  }
}

export function stormJelly(shape, m) {
  m.rings(0, 1.04, 0, [[-0.15, 0.4], [0, 0.78], [0.16, 0.84], [0.62, 0.57], [0.83, 0.19]],
    10, [navy, '#24d4dd', plum, '#c256cb'])
  m.beam([0, 1.43, 0.52], [0, 1.37, 0.76], 0.34, navy, 8, 0.24)
  eyes(m, 0.26, 1.38, 0.8)
  m.blade([0, 1.7, 0], [0, 2.28, 0], 0.14, gold)
  const ribbons = []
  for (let j = 0; j < 8; j++) {
    const a = j * TAU / 8, strip = new Cut()
    const y = j % 2 ? -0.94 : -0.67
    strip.blade([0, 0, 0], [0.14, -0.45, 0], 0.09, jade)
    strip.blade([0.14, -0.38, 0], [-0.08, y, 0], 0.074, frost)
    ribbons.push(strip.mesh(shape, Math.sin(a) * 0.49, 1, Math.cos(a) * 0.49))
  }
  return (f, dt, t, reduce) => {
    const pulse = f.strike ? 1 - f.wind / tuning.enemies.jelly.windup : 0
    shape.position.y = pulse * 0.38 + (reduce ? 0 : 0.1 * Math.sin(t * 3))
    shape.scale.y = 1 + pulse * 0.18
    shape.rotation.z = f.flash > 0 ? 0.2 : 0
    if (!reduce) ribbons.forEach((mesh, j) => mesh.rotation.z = Math.sin(t * 5 + j) * (0.34 + pulse * 0.5))
  }
}

export function skyBird(shape, m, boss) {
  const plumage = boss ? plum : jade, edge = boss ? gold : red
  m.rings(0, 1, 0, [[-0.62, 0.1, 0.21], [-0.19, 0.43, 0.56], [0.27, 0.35, 0.51], [0.47, 0.14]],
    8, [plumage, navy, plumage])
  m.beam([0, 1.21, 0.19], [0, 1.17, 0.64], 0.42, navy, 7, 0.32)
  eyes(m, 0.32, 1.24, 0.68)
  m.beam([0, 1.11, 0.65], [0, 0.91, 1], 0.15, gold, 4, 0.02)
  const wings = []
  for (const s of [-1, 1]) {
    m.blade([0, 1.32, 0.56], [s * 0.55, 1.85, -0.16], 0.13, edge)
    m.blade([0, 0.94, 0.53], [s * 0.49, 1.18, 0.15], 0.084, cream)
    m.blade([0, 0.83, -0.1], [s * 0.53, 0.27, -1.09], 0.21, edge)
    if (boss) {
      m.blade([0, 1.4, 0.39], [s * 0.26, 2.14, -0.24], 0.12, frost)
      m.beam([s * 0.16, 0.68, 0.23], [s * 0.31, 0.39, 0.45], 0.085, gold)
      for (const u of [-1, 1]) m.blade([s * 0.31, 0.42, 0.45], [s * 0.31 + u * 0.12, 0.23, 0.62], 0.058, cream)
    }
    const wing = new Cut()
    for (let j = 0; j < 6; j++) {
      const tip = [s * (1.53 - j * 0.162), 0.66 - j * 0.25, -0.54 - j * 0.06]
      wing.blade([0, 0, 0], tip, 0.175, j % 2 ? navy : plumage)
      wing.blade([0, 0, 0.07], tip.map(v => v * 0.71), 0.117, j % 2 ? edge : plumage)
    }
    wing.blade([0, 0, 0.12], [s * 0.78, 0.27, -0.08], 0.12, cream)
    wings.push(wing.mesh(shape, s * 0.28, 1.16, 0))
  }
  return (f, dt, t, reduce) => {
    const diving = f.charge && !f.charge.rest && f.wind <= 0
    const spread = f.wind > 0
    shape.position.y = diving ? -0.17 : reduce ? 0 : 0.13 * Math.sin(t * 5)
    shape.rotation.x = diving ? 0.24 : spread ? -0.18 : 0
    shape.rotation.z = f.flash > 0 ? 0.17 : 0
    wings.forEach((w, i) => {
      const side = i ? 1 : -1
      w.rotation.y = side * (diving ? 1.1 : 0)
      w.rotation.z = side * (spread ? 0.65 : reduce || diving ? 0 : Math.sin(t * (boss ? 5 : 10)) * 0.58)
    })
  }
}
