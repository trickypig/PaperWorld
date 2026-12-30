import { Plane, Vector3 } from 'three'
import { Cut, paper, choose, gold, group, random, shadow } from '../../paper.js'
import { furnish } from '../../clearings/oldQuarry/camp.js'
import { mesa, trails } from '../../clearings/oldQuarry/layout.js'
import { sheet, torn, sunlit, receding, star } from '../../clearings/oldQuarry/stone.js'
import { boulderRun } from './area.js'
import { bays, broken, crossing, gaps, height, pitch, inBay, pile, runs } from './visit.js'

const slate = '#41445f', brass = '#c99a45', foil = '#ffe39a', teal = '#48847e'
const stone = ['#83677b', '#b98276', '#c99577', '#dba887']
const timber = '#704238'

function stripe(m, x, y, z, width) {
  m.box(x, y, z, width, 0.32, 0.15, gold)
  for (let u = 0.2; u < width; u += 0.38)
    m.box(x + u - width / 2, y, z, 0.16, 0.35, 0.16, slate, -0.4)
}

// Continue the actual camp rails through the north gate onto the trestle.
const gate = 5.5
function camp(parent, r) {
  const [[x, s]] = trails.boulderRun
  const terrace = group(parent, -x, 0, s - gate)
  const m = new Cut()
  for (let k = 0; k < 10; k++) {
    const shape = { ...mesa, width: mesa.width + k * 0.75, depth: mesa.depth + k * 0.6 }
    sheet(m, r, torn(r, shape, 60, 0.35), -2 * (k + 1), -2 * k, k > 3 ? receding : sunlit,
      { foil: 0.18, top: k ? undefined : '#d3a17f' })
  }
  // Worn ground and the two short lengths of rope around the camp overlook.
  for (let i = 0; i < 340; i++) {
    const u = x + r() * 10 - 5, v = s - r() * 5
    const d = 0.1 + r() * 0.25
    m.rings(u, 0.005, -v, [[0, d, d * 0.65], [0.01, d * 0.96, d * 0.62]], 6,
      Math.abs(u - x) < 1.5 ? '#e6bf98' : choose(r, stone.slice(1)), r())
  }
  for (const line of [[[3.6, 18.4], [5, 18.4], [6.4, 18.3]], [[11.6, 18.1], [13, 17.4], [14.4, 16.5], [15.4, 15]]]) {
    line.forEach(([u, v], i) => {
      m.box(u, 0.5, -v, 0.16, 1.05, 0.16, timber)
      m.box(u, 1.05, -v, 0.22, 0.08, 0.22, brass)
      if (!i) return
      const [a, b] = line[i - 1]
      const point = t => [a + (u - a) * t, 0.86 - 0.8 * t * (1 - t), -b - (v - b) * t]
      for (let k = 0; k < 5; k++) m.beam(point(k / 5), point((k + 1) / 5), 0.035, '#e8d2aa', 4)
    })
  }
  m.mesh(terrace)
  const props = group(terrace)
  furnish(props, r)
  for (const child of props.children)
    if (child.name === 'barrier' && child.position.x === x) child.visible = false
  // Cut away only the overhead timber once the camera looks through it.
  const ceiling = new Plane(new Vector3(0, -1, 0), 10)
  const cutaway = paper.clone()
  cutaway.clippingPlanes = [ceiling]
  props.traverse(obj => { if (obj.material === paper) obj.material = cutaway })
  return ceiling
}

// Keep the sandstone strata level. The shelves on the open side are well below the rails.
function pit(parent, r) {
  const m = new Cut()
  m.box(0, -32, -28, 120, 1, 130, slate)
  for (let s = 13; s < 80; s += 8) {
    for (const side of [-1, 1]) {
      const top = Math.round(height(s) / 2) + (side > 0 ? 3 : -2)
      for (let k = -16; k < top; k++) {
        const inset = Math.max(0, k - top + 6) * (side > 0 ? 0.95 : 0.65)
        const shape = { x: side * (12 + inset + r()), s, width: 8, depth: 5.5 }
        sheet(m, r, torn(r, shape, 18), k * 2, k * 2 + 2, k < top - 3 ? receding : sunlit, { foil: 0.33 })
      }
    }
  }
  m.mesh(parent)
}

// Bend the batched deck and warning paint before Cut computes the face normals.
function grade(m) {
  for (let i = 0; i < m.pos.length; i += 3) m.pos[i + 1] += height(-m.pos[i + 2])
  return m
}

function quarry(parent, r) {
  const m = new Cut()
  for (let s = 7; s < 70; s += 0.5) {
    if (broken(s + 0.25)) continue
    const z = -s - 0.25, w = inBay(s + 0.25) ? 8 : 3.4
    const rail = 0.48 + 0.35 * Math.min(1, (s - 7) / 4)
    m.box(0, -0.6, z, w, 1, 0.5, '#90615b')
    m.box(0, -0.13, z, w, 0.18, 0.49, choose(r, stone.slice(1)))
    m.box(0, -0.045, z, 2.45, 0.09, 0.26, timber, 0, 0, r() * 0.06)
    for (const side of [-1, 1]) {
      m.box(side * rail, 0.04, z, 0.13, 0.09, 0.5, slate)
      m.box(side * rail, 0.09, z, 0.09, 0.02, 0.5, brass)
      if (w === 8) m.box(side * 2.85, -0.02, z, 2.2, 0.08, 0.47, teal)
      else m.box(side * 1.55, -0.01, z, 0.12, 0.07, 0.48, foil)
    }
  }
  for (const side of [-1, 1]) {
    for (let s = 10; s < 70; s += 4) {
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
      star(m, side * 2.74, 0.04, -s, 0.65, foil)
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
  const arch = new Cut(), s = boulderRun.length
  for (const side of [-1, 1]) {
    arch.box(side * 2, 2, -s, 0.4, 4, 0.4, teal)
    arch.beam([side * 2, 3.8, -s], [0, 5.3, -s], 0.24, timber, 4)
  }
  arch.box(0, 3.85, -s, 4.9, 0.35, 0.5, brass)
  grade(m).mesh(parent)
  return grade(arch).mesh(parent)
}

export function scenery(parent) {
  const r = random(4314)
  const ceiling = camp(parent, r)
  pit(parent, r)
  const arch = quarry(parent, r)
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
    grade(m).mesh(root, 0, 0, 0, 'light')
    return { root, s }
  })
  return (state, time, reduce) => {
    ceiling.constant = !state.turned && state.p.s > gate + 0.8 ? 2.6 : 10
    arch.visible = !state.turned
    for (const { root, s } of alerts) {
      root.visible = state.warnings.some(w => (w.from ?? w.s) === s)
      root.position.y = reduce ? 0 : 0.06 * (1 + Math.sin(time * 22))
    }
    for (const { mesh, x, y, z, speed } of chips) {
      const t = state.clear ? 1 - state.debris : 0
      mesh.visible = !state.clear || (!reduce && t < 1)
      mesh.position.set(x - speed * t, height(pile) + y + speed * t - 13 * t * t, z + x * t)
      mesh.rotation.z = speed * t
    }
    balls.forEach(({ mesh, shade }, i) => {
      const b = state.stones[i]
      mesh.visible = shade.visible = !!b
      if (!b) return
      mesh.position.set(b.x, height(b.s) + 1.27 + b.lift, -b.s)
      mesh.rotation.set(-b.s / 1.2, 0, -b.x / 1.2)
      shade.position.set(b.x, height(b.s) + 0.13, -b.s)
      shade.rotation.x = -Math.PI / 2 + pitch(b.s)
      shade.visible = !broken(b.s)
    })
  }
}
