import { Cut, TAU, choose, clamp, glow, group } from '../../paper.js'
import { rise, passageCenter } from '../../passages.js'
import { autumn, cedar, oldMaple } from '../../clearings/foxShrine/grove.js'
import { beacon } from '../../clearings/foxShrine/pavilion.js'
import { cairn, drift, fir, icefall, prints, rock, snowfall, waylamp } from '../../clearings/snowbell/craft.js'
import { gate } from '../shrine/scenery.js'

const ice = ['#90a6c6', '#b1c2da', '#afb7cf', '#a1bbd6']
const needles = ['#65516a', '#716079', '#9f7982', '#81647a']
const first = ['#87859c', '#a7adbe', '#bdb1b4', '#b9b9cf']
const deep = area => area.path === 'hushwood'
const high = area => area.path === 'snowbellPass'
const cold = (area, s) => clamp(high(area) ? 0.48 + s / 110 :
  deep(area) ? (s - 12) / 86 : (s - 58) / 105, 0, 1)
const mid = (area, s) => passageCenter(area.length, s, area.waves)
const westBank = (area, s) => high(area) ? clamp(Math.min(s - 20, 96 - s) / 10, 0, 1) : 0

function land(area, off, s) {
  const shoulder = 4.5 + 2.6 * Math.cos(s * 0.32 + off)
  const slope = shoulder - (off < 0 ? westBank(area, s) * (14 + shoulder) : 0)
  return rise(area, s) + slope * clamp((Math.abs(off) - 5.6) / 8, 0, 1)
}

// Hushwood has old roots, blue foxfire and
// a single trail of prints that leaves the road at a hollow stump.
function giant(m, r, x, y, z, h, d) {
  m.rings(x, y, z, [[-1, 1.9], [2, 1.1], [h, 0.55, 0.6, d * 1.5]], 8, ['#39243b', '#332439'], r())
  for (let j = 0; j < 6; j++) {
    const a = j * TAU / 6
    m.beam([x, y + 2.8, z], [x + Math.sin(a) * 2.3, y - 0.3, z + Math.cos(a) * 2.3], 0.72, '#462d42', 5, 0.16)
  }
  for (const j of [-1, 1]) {
    const joint = [x - d * 2.25, y + 7 + j * 1.3, z + j * 1.4]
    m.beam([x, y + 5, z], joint, 0.44, '#362036', 6, 0.29)
    m.beam(joint, [x - d * 4, y + 10, z + j * 3], 0.31, '#362036', 5, 0.08)
  }
}

export const snowbell = {
  land,
  track(area, s) {
    const frost = cold(area, s)
    return frost > 0.68 ? ice : frost > 0.32 ? first : deep(area) ? needles : null
  },
  turf(off, s, area) {
    const f = cold(area, s) + Math.sin(0.6 * s + off) * 0.06
    if (f > 0.54) return '#d6e2f0'
    if (f > 0.34) return '#aab9ca'
    return deep(area) ? '#34485b' : f > 0.14 ? '#626c65' : '#81613d'
  },
  bare: (off, s, area) => deep(area) || cold(area, s) > 0.13 || Math.abs(off) > 5.8,
  flowerDensity: 0.06,
  stretch({ parent, area, start, step, r, details: m, mid, y }) {
    const dark = deep(area), upper = high(area)
    for (const d of [-1, 1]) {
      for (let j = 0; j < 7; j++) {
        const s = start + r() * step, f = cold(area, s), off = d * (7.6 + j * 2.4 + r())
        const x = mid(s) + off, h = land(area, off, s)
        if (upper) m.tube(x, h - 7, -s, 0.74, 6, '#392437', 6, 0.42)
        if (westBank(area, s) && d < 0 && j < 4) continue
        if (upper && d > 0 && s >= 23 && s < 81 && j < 2) continue
        if (f < 0.09) cedar(m, x, h - 1.8, -s, 9 + r() * 9)
        else fir(m, x, h - 1.8, -s, 7.8 + r() * (dark ? 13 : 9), f, r() - 0.5)
      }
      const s = start + (d < 0 ? 1.5 : 5.3), x = mid(s), h = y(s), f = cold(area, s)
      if (dark) {
        giant(m, r, x + d * 7.6, h - 0.3, -s, 17, d)
        const light = new Cut()
        for (let i = 0; i < 8; i++) {
          const X = x + d * (4.6 + r() * 1.8), Z = -s + r() * 2, size = 0.08 + r() * 0.19
          const base = y(-Z) + 0.04
          m.tube(X, base - 0.14, Z, size * 0.31, size * 1.7 + 0.14, '#98b1b9', 5)
          light.rings(X, base + size * 1.7, Z, [[0, size], [size * 0.53, size * 0.8], [size, 0.02]], 7, '#75ffed')
        }
        light.mesh(parent, 0, 0, 0, 'light', false)
        glow(parent, x + d * 5.3, h + 0.5, -s + 1, 2.4)
      } else if (!upper && s < 68) {
        oldMaple(parent, x + d * 8.35, h, -s, r, 0.92 + r() * 0.23, start % 16 === 0)
      }
      if (s >= -12 && s < area.length + 15 && d === (start % 16 ? -1 : 1)) {
        if (upper) {
          cairn(m, x + d * 4.97, h, -s)
          if (start % 24 === 0) waylamp(parent, m, x + d * 5.35, h, -s - 1, -d)
        } else if (!dark) beacon(parent, x + d * 4.84, h, -s, 0.9)
      }
      for (let i = 0; i < 10; i++) {
        const u = start + r() * step, off = d * (4.8 + r() * 1.85), w = 0.26 + r() * 0.69
        const X = mid(u) + off, Y = land(area, off, u)
        m.rings(X, Y, -u, [[-0.5, w], [w * 0.51, w * 0.95], [w * 0.99, w * 0.68]], 6, choose(r, rock), r())
        if (f > r() * 0.51) drift(m, r, X, Y + w * 0.92, -u, w * 0.84, w * 0.34)
      }
      if (upper && d === 1 && start >= 24 && start < 80) {
        const u = start + 4
        const wall = group(parent, mid(u) + 9.8, y(u), -u), icicles = new Cut()
        wall.rotation.y = -Math.PI / 2
        icefall(icicles, r, 0, -1, 0, 8, 8 + 2 * Math.sin(u))
        icicles.mesh(wall)
      }
    }
    if (upper && start >= 24 && start < 88) {
      const post = s => [mid(s) - 5.28, y(s), -s]
      for (let u = start; u < start + step; u += 4) {
        const [x, h, z] = post(u)
        m.tube(x, h - 0.2, z, 0.12, 1.37, '#4c2e3d', 6)
        m.tube(x, h + 0.84, z, 0.13, 0.22, '#ed4837', 6)
        if (u === 84) continue
        const [v, k, w] = post(u + 4)
        const knot = t => [x + (v - x) * t, h + 0.91 + (k - h) * t - 1.33 * t * (1 - t), z + (w - z) * t]
        for (let j = 0; j < 6; j++) m.beam(knot(j / 6), knot((j + 1) / 6), 0.048, '#845343', 4)
      }
    }
    if (dark && start >= 40 && start <= 56) {
      for (let j = 0; j < 9; j++) {
        const s = start + j * 0.88
        if (s > 61) break
        prints(m, mid(s) + 0.8 + Math.max(0, s - 54) * 0.41 + (j % 2 ? -0.11 : 0.11), y(s) + 0.057, -s, 0.35)
      }
    }
    if (!dark && !upper) for (let i = 0; i < 64; i++) {
      const s = start + r() * step, x = mid(s) + r() * 9 - 4.5, a = r() * TAU
      m.blade([x, y(s) + 0.05, -s], [x + 0.26 * Math.cos(a), y(s) + 0.09, -s + 0.26 * Math.sin(a)], 0.085, choose(r, autumn), undefined, [0, 1, 0])
    }
  },
  ends(parent, area, r, turned) {
    const gates = area.path === 'mapleAscent' ? [10, 24, 49, 75, 96].map(s => gate(parent, area, s)) : []
    const snow = snowfall(parent, r, 23, 32, 90)
    let t = 0
    return (s, dt, reduce) => {
      if (!reduce) t += dt
      for (const g of gates) g.top.visible = (g.s - s) * (turned ? -1 : 1) > -1.6
      snow(t, mid(area, s), rise(area, s), -s + (turned ? 6 : -6), cold(area, s))
    }
  },
}
