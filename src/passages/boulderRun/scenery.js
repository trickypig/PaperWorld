import { Cut, choose, gold, group, random, shadow } from '../../paper.js'
import { boulderRun } from './area.js'
import { bays, broken, crossing, gaps, inBay, pile, runs } from './visit.js'

const slate = '#41445f', brass = '#c99a45', foil = '#ffe39a', teal = '#48847e'
const stone = ['#83677b', '#b98276', '#c99577', '#dba887']
const timber = '#704238'

function stripe(m, x, y, z, width) {
  m.box(x, y, z, width, 0.32, 0.15, gold)
  for (let u = 0.2; u < width; u += 0.38)
    m.box(x + u - width / 2, y, z, 0.16, 0.35, 0.16, slate, -0.4)
}

function quarry(parent, r) {
  const m = new Cut()
  m.box(0, -9, -28, 80, 1, 110, slate)
  for (let s = -8; s < 70; s += 0.5) {
    if (broken(s + 0.25)) continue
    const z = -s - 0.25, w = inBay(s + 0.25) ? 8 : 3.4
    m.box(0, -0.6, z, w, 1, 0.5, '#90615b')
    m.box(0, -0.13, z, w, 0.18, 0.49, choose(r, stone.slice(1)))
    m.box(0, -0.045, z, 2.45, 0.09, 0.26, timber, 0, 0, r() * 0.06)
    for (const side of [-1, 1]) {
      m.box(side * 0.83, 0.04, z, 0.13, 0.09, 0.5, slate)
      m.box(side * 0.83, 0.09, z, 0.09, 0.02, 0.5, brass)
      if (w === 8) m.box(side * 2.85, -0.02, z, 2.2, 0.08, 0.47, teal)
      else m.box(side * 1.55, -0.01, z, 0.12, 0.07, 0.48, foil)
    }
  }
  for (const side of [-1, 1]) {
    for (let s = -10; s < 74; s += 4) {
      const high = side === 1 ? 7 + r() * 5 : 1 + r() * 4
      for (let i = -8; i < high; i++) {
        const x = side * (9 + Math.floor((i + 8) / 4) * 1.6 + r())
        m.rings(x, i, -s, [[0, 4, 4], [0.93, 4.2, 4], [1, 4, 4]], 8,
          [choose(r, stone), i % 4 === 0 ? foil : '#e8be97'], r() * 0.3)
      }
      m.box(side * 1.35, -4, -s, 0.32, 6.9, 0.36, timber)
      m.beam([side * 1.35, -4, -s], [side * 1.35, -0.7, -s - 4], 0.18, brass, 4)
    }
    for (const s of bays) {
      for (const t of [-1, 1]) {
        m.box(side * 3.9, 0.56, -s + t, 0.19, 1.25, 0.19, timber)
        m.tube(side * 3.9, 1.15, -s + t, 0.18, 0.24, foil)
        m.box(side * 2.9, 0.27, -s + t, 2, 0.22, 0.14, teal)
      }
      m.box(side * 3.9, 0.84, -s, 0.16, 0.2, 2, teal)
      for (let i = 0; i < 5; i++)
        m.box(side * 2.74, 0.04, -s, 0.14, 0.02, 1.08, foil, 0, 0, i * Math.PI / 5)
    }
    for (const at of gaps) {
      m.box(0, 0.025, -at + side * 1.18, 3.32, 0.04, 0.33, gold)
      for (let x = -1.5; x <= 1.5; x += 0.38)
        m.box(x, 0.05, -at + side * 1.18, 0.16, 0.02, 0.34, slate, 0, 0, 0.4)
    }
  }
  for (const s of [crossing, pile, ...runs.map(l => l.from)]) {
    m.box(6, 0.6, -s, 6, 0.32, 2.65, timber, 0.29)
    for (const side of [-1, 1]) {
      m.box(6, 1, -s + side * 1.32, 6, 0.68, 0.17, teal, 0.29)
      m.box(4, -1, -s + side * 1.4, 0.32, 6, 0.32, timber)
      stripe(m, 4, 1.48, -s + side * 1.4, 2.4)
    }
  }
  const arches = [0, boulderRun.length].map(s => {
    const m = new Cut()
    for (const side of [-1, 1]) {
      m.box(side * 2, 2, -s, 0.4, 4, 0.4, teal)
      m.beam([side * 2, 3.8, -s], [0, 5.3, -s], 0.24, timber, 4)
    }
    m.box(0, 3.85, -s, 4.9, 0.35, 0.5, brass)
    return m.mesh(parent)
  })
  m.mesh(parent)
  return arches
}

export function scenery(parent) {
  const r = random(4314)
  const arches = quarry(parent, r)
  const chips = Array.from({ length: 24 }, (_, i) => {
    const m = new Cut(), size = 0.32 + r() * 0.29
    m.rings(0, 0, 0, [[0, size], [size, size * 0.92], [size * 1.32, size * 0.52]], 6,
      [choose(r, stone), i % 4 ? '#dfac8d' : foil], r())
    const x = (i % 6 - 2.5) * 0.56
    return { mesh: m.mesh(parent), x, y: Math.floor(i / 12) * 0.54, z: -pile + (i % 12 < 6 ? -0.36 : 0.36), speed: 3 + r() * 5 }
  })
  const balls = Array.from({ length: 2 }, () => {
    const m = new Cut()
    m.rings(0, 0, 0, [[-1.2, 0.4], [-0.8, 0.96], [-0.12, 1.24], [0, 1.26], [0.72, 1], [1.2, 0.48]],
      10, [slate, '#72566b', foil, '#916576', '#b98276'])
    return { mesh: m.mesh(parent), shade: shadow(parent, 0, 0, 3.8) }
  })
  const alerts = [crossing, pile, ...runs.map(l => l.from)].map(s => {
    const root = group(parent), m = new Cut()
    const lane = runs.find(l => l.from === s)
    for (let i = 0; i < 16; i++) {
      const t = i / 16
      const z = lane ? -s - t * (lane.to - s) : -s
      if (!broken(-z)) m.box(lane ? 0 : 1.6 - t * 3.2, 0.12, z, lane ? 1.5 : 0.12, 0.02, lane ? 0.2 : 1.5, '#ff622b')
      m.box(2 + r() * 1.4, r() * 0.5, -s + r() * 2 - 1, 0.16, 0.15, 0.2, '#ecbd94', r())
    }
    m.mesh(root, 0, 0, 0, 'light')
    return { root, s }
  })
  return (state, time, reduce) => {
    arches[0].visible = state.turned
    arches[1].visible = !state.turned
    for (const { root, s } of alerts) {
      root.visible = state.warnings.some(w => (w.from ?? w.s) === s)
      root.position.y = reduce ? 0 : 0.06 * (1 + Math.sin(time * 22))
    }
    for (const { mesh, x, y, z, speed } of chips) {
      const t = state.clear ? 1 - state.debris : 0
      mesh.visible = !state.clear || (!reduce && t < 1)
      mesh.position.set(x - speed * t, y + speed * t - 13 * t * t, z + x * t)
      mesh.rotation.z = speed * t
    }
    balls.forEach(({ mesh, shade }, i) => {
      const b = state.stones[i]
      mesh.visible = shade.visible = !!b
      if (!b) return
      mesh.position.set(b.x, 1.27 + b.lift, -b.s)
      mesh.rotation.set(-b.s / 1.2, 0, -b.x / 1.2)
      shade.position.set(b.x, 0.13, -b.s)
      shade.visible = !broken(b.s)
    })
  }
}
