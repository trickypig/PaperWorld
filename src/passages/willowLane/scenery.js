import { Cut, TAU, choose, cream, gold, group, red } from '../../paper.js'
import { repaired } from '../../millRepair.js'
import { passageCenter } from '../../passages.js'
import { dragonfly, frog, pad } from '../../clearings/pool/wildlife.js'
import { oak, wood } from '../../clearings/west/farm.js'

// Long folded leaf strips hang in clusters, with little windows between the branches.
export function willowTree(m, x, z, r, size = 1) {
  const colors = ['#668b37', '#99b543', '#acc747', '#518345', '#427147']
  const at = (a, d, h) => [x + size * d * Math.sin(a), size * h, z + size * d * Math.cos(a)]
  m.rings(x, 0, z, [[0, 0.74], [1.2, 0.38], [3, 0.26, 0.3, 0.35]], 8, wood)
  for (let j = 0; j < 8; j++) {
    const a = TAU * j / 8, h = 3.7 + r() * 1.7, d = 1.4 + r() * 1.25
    m.beam([x + 0.22, 2, z], at(a, d, h), 0.2, wood, 6, 0.07)
    m.rings(...at(a, d, h), [[-0.5, 0.84], [0.21, 1.38], [0.97, 0.45]], 7, choose(r, colors))
    for (let k = 0; k < 11; k++) {
      const b = a + (r() - 0.5) * 0.89, span = d + r() + 0.12
      const length = 1.7 + r() * 2, c = choose(r, colors)
      m.blade(at(b, span, h + 0.5), at(b, span + 0.38, h - length), 0.24, c,
        [0.42 * Math.sin(b), 0.6, 0.42 * Math.cos(b)], [Math.sin(b), 0, Math.cos(b)])
    }
  }
}

export function cattails(m, x, z, r, y = 0) {
  for (let j = 0; j < 5; j++) {
    const h = 0.53 + r() * 0.85, u = x + r() * 0.52
    m.blade([u, y, z], [u + r() - 0.5, y + h, z + 0.15], 0.1, j % 2 ? '#608934' : '#9bb739')
    if (j % 2) {
      m.tube(u, y, z, 0.025, h, '#879639', 4)
      m.tube(u, y + h, z, 0.074, 0.33, '#af4f26', 6)
    }
  }
}

function pier(m, x, s) {
  for (let i = 0; i < 9; i++) m.box(x + i * 0.45, 0.08, -s, 0.43, 0.19, 2.52, i % 2 ? oak : '#cc8747')
  for (const k of [-1, 1]) {
    m.tube(x + 3.48, -0.55, -s + k, 0.14, 1.12, wood)
    m.tube(x + 3.48, 0.36, -s + k, 0.16, 0.11, cream)
  }
  m.beam([x + 2.8, 0.15, -s], [x + 5.3, 2.3, -s], 0.059, wood, 6, 0.02)
  m.tube(x + 5.3, -0.2, -s, 0.012, 2.5, cream, 3)
  m.tube(x + 5.3, -0.26, -s, 0.1, 0.2, red, 6)
}

export const willow = {
  land: (_, off) => off >= 6.3 && off <= 13.2 ? -0.26 : 0,
  turf: off => off > 6.3 && off <= 13.2 ? '#25989e' : off === 6.3 || off === 13.6 ? '#94643f' : '#8eaa4a',
  bare: off => off > 5.9 && off < 13.6,
  stretch({ parent, start, step, mid, details: m, r }) {
    const lilies = new Cut()
    for (let s = start; s < start + step; s++) {
      if (s % 12 === 0) willowTree(m, mid(s) - 6.7, -s, r)
      if (s % 12 === 6) willowTree(m, mid(s) + 14, -s, r, 1.3)
      if ([10, 36, 65].includes(s)) pier(m, mid(s) + 4.5, s)
      if (r() < 0.7) cattails(m, mid(s) + 5.4, -s, r)
      if (s % 3 === 1) pad(lilies, mid(s) + 11.7, -s, 0.58, s, r() < 0.55)
      for (let j = 0; j < 7; j++)
        m.box(mid(s) + 6.8 + r() * 5.75, -0.239, -s - r(), 0.09, 0.014, r() + 0.2, choose(r, ['#7cdbcc', '#48b9b1', '#4ba8be']))
    }
    if (lilies.pos.length) lilies.mesh(parent, 0, -0.25, 0)
  },
  ends(parent, area) {
    const mid = s => passageCenter(area.length, s, area.waves)
    const stream = group(parent, 0, -0.22)
    const frogs = [6, 18, 29, 52, 61, 74].map(s => frog(stream, mid(s) + 7, -s, 0.82, -1.42))
    const flies = [10, 26, 41, 59, 76].map((s, i) => dragonfly(group(parent, mid(s) + 2, 0, 9 - s), i))
    const bill = new Cut()
    bill.rings(0, 0, 0, [[0, 0.19, 0.36], [0.26, 0.32, 0.67]], 4, '#fff5cb')
    bill.triangle([0, 0.26, -0.41], [0, 0.26, 0.41], [0, 0.67, 0], cream)
    bill.box(0, 0.32, 0, 0.04, 0.09, 0.15, gold)
    // The boats sail from the pond toward Wheatfields. Short, staggered tributaries join on the way.
    const fleet = group(stream)
    fleet.name = 'boats'
    const boats = [0, 27, 53].flatMap((from, lane) =>
      Array.from({ length: 4 }, (_, j) => ({ mesh: bill.mesh(fleet), j, from, lane })))
    let t = 0
    return (_, dt, reduce, p) => {
      fleet.visible = !repaired(p)
      if (!reduce) t += dt
      frogs.forEach(update => update(t, 2))
      flies.forEach(update => update(t))
      for (const { mesh, j, from, lane } of boats) {
        const span = area.length + 6 - from
        const sailed = (t * 1.23 + span * (j + 0.3 * lane) / 4) % span, s = span - sailed
        mesh.position.set(mid(s) + 8.2 + lane * 1.22, 0.02 * Math.sin(s), -s)
        mesh.rotation.y = Math.atan(mid(s - 1) - mid(s))
        mesh.scale.setScalar(Math.min(1, sailed, s))
      }
    }
  },
}
