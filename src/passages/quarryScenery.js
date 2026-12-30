import { Color } from 'three'
import { Cut, choose } from '../paper.js'
import { passageCenter, rise } from '../passages.js'
import { tree } from '../village.js'
import { bucket, cable, pylon } from '../clearings/west/oreCable.js'

const slate = '#41445f', brass = '#c99a45', paint = '#67958f'
const ground = Array.from({ length: 32 }, (_, i) =>
  new Color('#95983f').lerp(new Color('#c99577'), i / 31).getHex())
const stone = ['#83677b', '#ac7775', '#b98276', '#c99577']
const clamp = t => Math.max(0, Math.min(1, t))
const spur = area => area.path === 'quarrySpur'
const exposure = (area, s) => clamp((s / area.length - 0.15) * 1.5)
const relief = (area, s) => spur(area) ? 0.65 + 0.35 * exposure(area, s) : exposure(area, s)

export const quarry = {
  land(area, off, s) {
    const face = off < 0 ? -8 : 6
    return rise(area, s) + face * relief(area, s) * clamp((Math.abs(off) - 6) / 5)
  },
  turf(off, s, area) {
    const t = relief(area, s)
    if (Math.abs(off) > 7 && t > 0.32) return off < 0 ? slate : '#83677b'
    return ground[Math.round(31 * clamp(t + 0.06 * Math.sin(s + off)))]
  },
  bare: (off, s, area) => Math.abs(off) > 6 - 5 * exposure(area, s) || (spur(area) && off > 2),
  stretch({ parent, area, start, step, r, m, details, mid, land, y, flat, turn }) {
    const t = exposure(area, start + 4)
    for (let j = 0; j < 7; j++) {
      const s = start + step * r(), off = (j % 2 ? 1 : -1) * (7 + r() * 15)
      if (r() > t && (!spur(area) || off < -10) && (spur(area) || s > 14))
        tree(parent, mid(s) + off, -s, r, 0.65 + 0.55 * r(), t > 0.25 || spur(area)).position.y = land(off, s)
    }
    // Torn strata rise on the right. Across the pit, benches descend to the left.
    for (let s = start; s < start + step; s += 2) {
      const h = relief(area, s)
      if (!h) continue
      for (const side of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          const x = mid(s) + side * (7.8 + i * 3.1 + r() * 0.6)
          const top = y(s) + side * h * (1.7 + i * 2 + r() * 0.55)
          m.box(x, top - 2.5, -s, 3.9, 5, 2.6, side < 0 ? stone[i % 2] : choose(r, stone), 0, 0, r() * 0.14)
          m.box(x, top, -s, 4.06, 0.14, 2.5, h > 0.8 && i === 1 ? '#ffe39a' : '#e8d2aa')
        }
      }
      for (let j = 0; j < h * 10; j++) {
        const off = (r() < 0.5 ? -1 : 1) * (3.7 + r() * 2.2), size = 0.07 + r() * 0.31
        details.rings(mid(s) + off, y(s), -s - r(), [[0, size], [size, size * 0.7], [size * 1.3, size * 0.35]], 6, choose(r, stone))
      }
    }
    if (spur(area)) {
      for (let s = start; s < start + step; s += 0.5) {
        const x = mid(s) + 2.6
        details.box(x, y(s) + 0.05, -s, 1.72, 0.08, 0.23, '#754139', ...flat(s, turn(s)))
        for (const rail of [-0.5, 0.5])
          details.beam([x + rail, y(s) + 0.11, -s], [mid(s + 0.5) + 2.6 + rail, y(s + 0.5) + 0.11, -s - 0.5], 0.058, slate, 4)
      }
    }
  },
  ends(parent, area, r) {
    const m = new Cut(), { length } = area, high = rise(area, length)
    // A striped timber barricade leaves room to turn back before camp.
    for (const x of [-4, 0, 4]) m.box(x, high + 0.86, -length - 1.6, 0.28, 1.9, 0.32, paint)
    for (const h of [0.54, 1.34]) {
      m.box(0, high + h, -length - 1.6, 9.4, 0.43, 0.18, slate)
      for (let j = -6; j <= 6; j++)
        m.box(j * 0.72, high + h, -length - 1.49, 0.32, 0.45, 0.05, brass, -0.48)
    }
    const points = []
    for (let s = spur(area) ? 32 : 0; s <= length + 16; s += 16) {
      const x = passageCenter(length, s) - 5.4, h = rise(area, s)
      pylon(parent, x, h, -s, 5.9)
      points.push([x, h + 5.9, -s])
    }
    const at = cable(m, points, 0.4)
    const loads = points.slice(1).map(() => bucket(parent, r))
    m.mesh(parent)
    let time = 0
    return (s, dt, reduce) => {
      if (!reduce) time += dt
      loads.forEach((load, i) => {
        load.position.set(...at((time * 0.018 + (i + 0.5) / loads.length) % 1))
        load.rotation.y = Math.PI / 2
      })
    }
  },
}
