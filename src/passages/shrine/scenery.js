import { Cut, TAU, choose, clamp, cream, glow, gold, group } from '../../paper.js'
import { passageCenter, rise } from '../../passages.js'
import { bucket, cable, pylon } from '../../clearings/west/oreCable.js'
import { star } from '../../clearings/oldQuarry/stone.js'
import { autumn, cedar, oldMaple } from '../../clearings/foxShrine/grove.js'
import { beacon, lacquer, lamp, pavilion, timber, wine } from '../../clearings/foxShrine/pavilion.js'
import { fireflies } from '../../clearings/foxShrine/fireflies.js'
import { lotus } from '../../clearings/foxShrine/pond.js'

const center = (area, s) => passageCenter(area.length, s, area.waves)
const shale = ['#71556a', '#766174', '#947080', '#a78281']
const moss = ['#305a53', '#437154', '#5c7a47']

function scatter({ start, step, r, details, mid, y }, count) {
  for (let i = 0; i < count; i++) {
    const s = start + r() * step, x = mid(s) + (r() - 0.5) * 10, z = -s
    const a = r() * TAU, size = 0.09 + r() * 0.24
    details.blade([x, y(s) + 0.05, z], [x + Math.sin(a) * size, y(s) + 0.09, z + Math.cos(a) * size],
      size * 0.33, choose(r, autumn), undefined, [0, 1, 0])
  }
}

// High red gates straddle the trail. When the combat camera rises above
// a lintel behind the player, lift that part of the scenery out of the way.
export function gate(parent, area, s) {
  const g = group(parent, center(area, s), rise(area, s), -s), foot = new Cut()
  const top = group(g), m = new Cut()
  for (const d of [-1, 1]) {
    const x = d * 4.96
    foot.tube(x, -0.1, 0, 0.41, 1.08, timber, 8)
    foot.tube(x, 0.95, 0, 0.36, 0.12, gold, 8)
    foot.tube(x, 1, 0, 0.303, 4.84, lacquer, 8, 0.24)
    m.box(x, 5.76, 0, 0.86, 0.28, 0.84, wine)
    m.tube(d * 3.68, 3.85, 0, 0.034, 0.89, gold, 5)
    lamp(top, d * 3.68, 3.43, 0, 1.1, true)
    m.box(d * 5.88, 6.15, 0, 1.95, 0.41, 0.75, lacquer, d * 0.19)
    m.box(d * 5.87, 6.45, 0, 2.08, 0.22, 1.02, timber, d * 0.19)
  }
  m.box(0, 5.99, 0, 10.19, 0.43, 0.78, lacquer)
  m.box(0, 6.29, 0, 10.1, 0.19, 1.05, timber)
  m.box(0, 4.84, 0, 11.9, 0.28, 0.44, lacquer)
  m.box(0, 5.36, 0, 0.96, 1.36, 0.83, gold)
  m.box(0, 5.36, 0, 0.83, 1.23, 0.88, timber)
  for (const d of [-1, 1]) star(m, 0, 5.36, d * 0.45, 0.35, gold, { up: true })
  foot.mesh(g)
  m.mesh(top)
  return { top, s }
}

function quarryCable(parent, area, r) {
  const m = new Cut()
  const points = [[-1, -18], [-1, 2], [1, 21], [-1, 39], [-1, 57]].map(([side, s]) => {
    const x = center(area, s) + side * 5.58, y = rise(area, s)
    pylon(parent, x, y, -s, 6.82)
    return [x, y + 6.82, -s]
  })
  const at = cable(m, points, 0.56)
  m.mesh(parent)
  const loads = Array.from({ length: 9 }, () => bucket(parent, r))
  return t => {
    for (const [i, b] of loads.entries()) {
      const u = (i / loads.length + 0.012 * t) % 1
      b.position.set(...at(u))
      b.rotation.z = 0.08 * Math.sin(i + t * 1.75)
      b.scale.setScalar(1.23 * Math.min(1, u * 30, (1 - u) * 30))
    }
  }
}

export const shrineTrail = {
  land(area, off, s) {
    const steep = clamp((68 - s) / 23, 0, 1)
    return rise(area, s) + clamp((Math.abs(off) - 6) / 7, 0, 1) * (off < 0 ? -13 * steep : 1 + 5 * steep)
  },
  turf: (off, s) => s < 26 ? '#987765' : s < 48 ? '#8c874e' : '#5f7c44',
  bare: (off, s) => Math.abs(off) > 6 || (s < 27 && Math.abs(off) < 3),
  stretch(tools) {
    const { parent, start, step, r, details: m, mid, land, y } = tools
    scatter(tools, start < 32 ? 12 : 78)
    for (let s = start; s < start + step; s += 2) {
      const high = clamp((62 - s) / 27, 0, 1)
      const x = mid(s) + 7.5 + r(), h = high * (3.41 + r() * 4) + 0.48 + r() * 1.4
      // Seams of gold still show through the moss on the uphill side.
      m.rings(x, y(s) - 1, -s, [[0, 2.4], [h * 0.55, 2.12], [h * 0.55 + 0.09, 2.21], [h + 0.8, 1.64], [h + 1, 1.51]], 7,
        [choose(r, shale), high > 0.3 ? cream : '#717671', choose(r, shale), choose(r, moss)], r())
      cedar(m, x, y(s) + h, -s, 4 + r() * 6)
      for (let i = 0; i < 6; i++) {
        const off = -7 - r() * 23
        cedar(m, mid(s) + off, land(off, s) - 1.7, -s - r() * 2, 4 + r() * 8)
      }
      for (const d of [-1, 1]) {
        const w = 0.18 + r() * 0.36
        m.rings(mid(s) + d * (4.65 + r()), y(s) - 0.2, -s, [[0, w], [w, w], [1.5 * w, w * 0.55]], 6, choose(r, shale), r())
      }
    }
    if (start >= 32 && start < 88) {
      const s = start + 3
      beacon(parent, mid(s) + (start % 16 ? 1 : -1) * 4.5, y(s), -s, 0.81)
    }
    if (start >= 48 && start % 16 === 0) oldMaple(parent, mid(start) + 8.8, y(start) + 1, -start, r, 1.16, start === 64)
  },
  ends(parent, area, r, turned) {
    const haul = quarryCable(parent, area, r)
    const gates = [16, 46, 59, 71, 82].map(s => gate(parent, area, s))
    pavilion(parent, 1, area.climb.height + 0.2, -area.length - 14)
    // The timber crane above the landing, seen on the return trip.
    const beam = new Cut()
    for (const x of [-5.4, -3.2]) {
      beam.box(x, 5, 13, 0.35, 13, 0.35, '#416561')
      for (let i = 0; i < 5; i++)
        beam.beam([x, 2 * i, 13], [-8.6 - x, 2 * i + 2, 13], 0.1, '#7c9990')
      beam.beam([x, 10, 13], [-4.3, 13, 13], 0.2, timber)
    }
    beam.box(0, 10, 13, 17, 0.58, 0.58, timber)
    beam.beam([-4.3, 13, 13], [8, 10, 13], 0.059, timber)
    for (const x of [3, 6]) beam.beam([x, 10, 13], [x, 4, 13], 0.05, timber)
    beam.box(4.5, 4, 13, 4, 0.86, 1.33, '#c89e82')
    star(beam, 4.5, 4, 12.32, 0.39, gold, { up: true })
    beam.mesh(parent)
    let t = 0
    return (s, dt, reduce) => {
      if (!reduce) t += dt
      haul(t)
      for (const gate of gates) {
        const gap = (s - gate.s) * (turned ? -1 : 1)
        gate.top.visible = gap < 0 || gap > 10
      }
    }
  },
}

// The same lamps and fireflies are visible through a gap in Lantern Wood.
export function woodEntrance(parent, { x, s }) {
  const g = group(parent, x, 0, -s), m = new Cut()
  m.box(4, -0.18, 0, 7.4, 0.34, 3.7, '#646343')
  for (let j = 0; j < 12; j++) {
    const u = 0.84 + j * 0.62, v = Math.sin(j * 0.46) * 0.41
    m.rings(u, 0, v, [[0, 0.57, 1.15], [0.065, 0.46, 0.98]], 7, j % 2 ? '#e3a969' : '#d39765', j)
  }
  for (const d of [-1, 1]) {
    const z = d * 1.67
    m.tube(2.46, 0, z, 0.11, 3.05, timber, 6)
    m.box(2.05, 2.91, z, 1.34, 0.1, 0.1, lacquer, -0.14)
    lamp(g, 1.61, 2.51, z, 0.93, true)
    for (let j = 0; j < 6; j++) {
      const x = 0.75 + j * 0.95, y = 0.83 + 0.51 * Math.cos(j * 2.7 + d)
      glow(g, x, y, d * (0.54 + 0.5 * Math.sin(j)), 0.85)
    }
  }
  m.mesh(g)
}

// A causeway between two long pools. The water follows the descent, in
// the same one-pace folds as the grass under the knight's boots.
export const fireflyPath = {
  flowerDensity: 0.65,
  land: (area, off, s) => rise(area, s) + (Math.abs(off) <= 5.5 ? 0 : Math.abs(off) <= 11.5 ? -1.46 : 1.38),
  turf: off => Math.abs(off) <= 5.5 ? '#446753' : '#233e4e',
  bare: off => Math.abs(off) > 5.15,
  stretch(tools) {
    const { parent, start, step, r, details: m, mid, y, flat, turn } = tools
    scatter(tools, 145)
    for (const d of [-1, 1]) {
      for (let s = start; s < start + step; s++) {
        const at = (s, w) => [mid(s) + d * w, y(s) - 0.41, -s]
        m.quad(at(s, 5.45), at(s, 12.8), at(s + 1, 12.8), at(s + 1, 5.45), '#186680')
        for (let j = 0; j < 8; j++) {
          const u = s + r(), w = 5.93 + r() * 5.3
          m.box(mid(u) + d * w, y(u) - 0.38, -u, r() * 0.65 + 0.16, 0.012, 0.055, choose(r, ['#46a7aa', '#248493', '#afc6a1']), ...flat(u, turn(u)))
        }
        const x = mid(s) + d * 5.44
        m.rings(x, y(s) - 0.65, -s, [[0, 0.92], [0.55, 0.65], [0.68, 0.47]], 6, ['#494257', choose(r, moss)], r())
        for (let j = 0; j < 4; j++) m.blade([x, y(s), -s], [x + r() - 0.5, y(s) + 0.45 + r() * 0.66, -s + r() * 0.45], 0.094, choose(r, moss))
        cedar(m, mid(s) + d * (13.5 + r() * 8), y(s), -s, 9 + r() * 13)
      }
      const s = start + (d > 0 ? 5 : 1)
      lotus(parent, mid(s) + d * (6.7 + r() * 3), y(s) - 0.39, -s, 1.28)
      oldMaple(parent, mid(s) + d * 9.7, y(s) - 0.83, -s, r, 1.2 + r() * 0.58, r() > 0.56)
      // Lamps hung on crooked posts, their little red tassels facing the path.
      const x = mid(s) + d * 4.76, h = 2.63 + r() * 1.04
      m.tube(x, y(s), -s, 0.106, h + 0.28, timber, 6, 0.074)
      m.box(x - d * 0.48, y(s) + h, -s, 1.82, 0.127, 0.148, lacquer, -d * 0.13)
      m.beam([x, y(s) + h - 0.84, -s], [x - d * 0.87, y(s) + h + 0.12, -s], 0.063, timber)
      lamp(parent, x - d * 1.12, y(s) + h - 0.44, -s, 1.06, true)
    }
  },
  ends(parent, area, r) {
    const dots = fireflies(parent, r, 280, i => {
      const s = r() * (area.length + 24) - 12
      return [center(area, s) + (i % 2 ? 1 : -1) * (1.68 + r() * 6), rise(area, s) + r() ** 2 * 3.71 + 0.26, -s]
    })
    pavilion(parent, 0, 0, 15).rotation.y = Math.PI
    let t = 0
    return (s, dt, reduce) => {
      if (!reduce) t += dt
      dots(t, s)
    }
  },
}
