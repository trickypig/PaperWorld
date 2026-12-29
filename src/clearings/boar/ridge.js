import { Cut, TAU, choose, cream, gold, group, random, red } from '../../paper.js'
import { lantern, tree } from '../../village.js'
import { crossing } from '../birch/crossing.js'
import { fishing } from '../birch/fishing.js'
import { trailDistance } from '../trail.js'
import { gap, log, patrol, rim } from './layout.js'

const bark = '#582e34', wood = '#95512f', cut = '#f5ba68'
const grass = ['#839443', '#9ba045', '#afb345', '#b4a63c']
const path = [
  [[-16, 9], [-8.7, 9], [-5, patrol.s], [1, patrol.s], [4, log.s], [7, log.s]],
  [[gap.x, gap.s], [-1, 6], [-2.5, 8.6], [-4, 10]],
]

function turf(parent, r) {
  const m = new Cut()
  m.box(-17.5, -2, -16.375, 50, 4, 27.25, '#99a044')
  m.box(27.5, -2, -16.375, 30, 4, 27.25, '#929c43')
  // Worn earth, with a darker seam where the boar turns around.
  for (const line of path) {
    for (let i = 1; i < line.length; i++) {
      const [ax, as] = line[i - 1], [bx, bs] = line[i]
      const steps = Math.ceil(Math.hypot(bx - ax, bs - as) * 4)
      for (let j = 0; j < steps; j++) {
        const x = ax + j / steps * (bx - ax), s = as + j / steps * (bs - as)
        const width = Math.min(s - gap.s, (s === patrol.s ? 1.58 : 0.89) + 0.26 * r())
        if (width < 0.1) continue
        m.tube(x, 0, -s, width, 0.012, '#bd904b', 9)
        m.tube(x, 0, -s, width * 0.81, 0.017, '#da9d59', 9)
      }
    }
  }
  for (let i = 0; i < 3200; i++) {
    const x = r() * 24 - 16.5, s = r() * 15 + 2.9, z = -s
    const d = trailDistance(path, x, s)
    if (d < 0.93 + r() * 0.4) {
      m.rings(x, 0.019, z, [[0, 0.13, 0.071], [0.002 + r() * 0.006, 0.13, 0.071]], 5,
        choose(r, ['#ce8245', '#edb76e', '#b87a41', '#f5c57d']), r())
    } else if (r() < 0.47) {
      m.tube(x, 0, z, 0.09 + r() * 0.36, 0.003 + r() * 0.006, choose(r, grass), 6)
    } else {
      const h = 0.08 + r() ** 2 * 0.39, c = choose(r, ['#476e38', '#687f2d', '#d0be38', '#c9922d'])
      for (const j of [-1, 0, 1])
        m.blade([x, 0, z], [x + j * h, j ? h * 0.6 : h, z + r() * 0.18], 0.066, c)
      if (r() < 0.135) {
        m.tube(x, h, z, 0.114, 0.086, choose(r, [cream, gold, '#f85727']), 5, 0.07)
        m.tube(x, h + 0.086, z, 0.045, 0.04, gold, 5)
      }
    }
    if (r() < 0.085)
      m.box(x, 0.033, z, 0.11, 0.014, 0.21, choose(r, [gold, red, '#e95c19']), 0, 0, r() * TAU)
  }
  // Pairs of cloven hoofprints lead from the lookout into the mud.
  for (let j = 0; j < 17; j++) {
    const x = -12 + j * 0.84, s = Math.min(10.46, 9 + Math.max(0, x + 9) * 0.4)
    for (const sign of [-1, 1]) {
      const z = -s + (j % 2 ? 0.21 : -0.21) + sign * 0.081
      m.rings(x, 0.035, z, [[0, 0.17, 0.071], [0.006, 0.15, 0.059]], 6, '#88472d')
    }
  }
  m.mesh(parent, 0, 0, 0, undefined, false)
}

function oldPost(m) {
  const x = 16.8, z = -10.2
  m.box(x, 1.53, z - 1.7, 4.3, 3.1, 3.4, '#ffcf8d')
  m.triangle([x - 2.15, 3, z], [x, 5, z], [x + 2.15, 3, z], cream)
  m.box(x, 1, z, 1.24, 2.15, 0.21, wood)
  m.box(x, 2.99, z, 4.4, 0.22, 0.27, bark)
  m.box(x, 3.73, z + 0.035, 0.84, 0.66, 0.08, bark)
  for (const side of [-1, 1]) {
    m.box(x + side * 1.99, 1.5, z, 0.24, 3.03, 0.26, bark)
    m.box(x + side * 1.31, 1.7, z, 0.72, 1.12, 0.13, bark)
    for (const u of [-0.15, 0.15])
      m.box(x + side * 1.31 + u, 1.7, z + 0.07, 0.23, 0.93, 0.05, gold)
    for (let j = 0; j < 8; j++) {
      m.box(x + side * (0.18 + 0.32 * j), 5.1 - j * 0.29, z - 1.7, 0.55, 0.19, 4.4,
        j % 2 ? '#ae1e2e' : '#db3522', -side * 0.74)
    }
  }
  m.box(x, 5.22, z - 1.7, 0.23, 0.24, 4.5, bark)
}

function gorge(parent, m, r) {
  const river = 10, low = -1.6, water = -3.43
  const below = group(parent, river, low, 4.6 + 9 * 0.6)
  below.scale.setScalar(0.6)
  crossing(below, r)
  const bob = fishing(below)
  for (const side of [-1, 1]) {
    const x = river + 2.5 * side
    m.box(x + side * 18, low - 1.2, 6.15, 36, 2.4, 17.8, '#819344')
    m.box(x + side * 12, low, 4.6, 24, 0.04, 2.2, '#dfaa65')
    for (let j = 0; j < 42; j++) {
      const z = -19 + j * 0.69, top = z < -gap.s ? 0 : low
      m.rings(x, water, z, [[0, 0.62], [top - water - 0.27, 0.42], [top - water + 0.051, 0.33]], 6,
        [choose(r, ['#67506a', '#805568', '#93636a']), '#8c943f'], r())
    }
  }
  m.box(river, water - 0.1, -5, 6, 0.2, 40, '#218393')
  for (let i = 0; i < 140; i++)
    m.box(8 + r() * 4, water + 0.015, r() * 25 - 16, 0.054, 0.01, r() * 1.6, choose(r, ['#49abb3', '#92d6c2']))
  m.box(10, -1, -23, 5.4, 6.2, 14, '#319b9d')
  const spray = Array.from({ length: 5 }, () => new Cut())
  for (let i = 0; i < 24; i++) {
    const x = 7.5 + i * 0.21
    m.box(x, -0.68, -16 + r() * 0.32, 0.23, 5.6, 0.4, choose(r, ['#66c6cb', '#9edfd6', '#3aa7b2']))
    for (const row of spray)
      row.box(x, r() * 0.37, -15.45, 0.032, 0.23 + r() * 0.7, 0.021, '#c2f5df')
    m.tube(x, water, -15.45 + r(), 0.54, r() * 0.47, '#c2f5df', 7, 0.21)
  }
  const foam = spray.map(row => row.mesh(parent, 0, 0, 0, undefined, false))
  // A broad, weathered trunk with a worn upper face and two snapped boughs.
  const z = -log.s
  m.beam([log.west - 0.45, -1, z], [log.east + 0.6, -1, z], 1.04, bark, 10, 0.98)
  for (let j = -3; j <= 3; j++) {
    m.box(10, 0.095 - j * j * 0.026, z + j * 0.295, 7.2, 0.15, 0.36, j % 2 ? wood : '#b46c36', 0, j * 0.165)
    for (let i = 0; i < 4; i++)
      m.box(7.2 + r() * 5.5, 0.18 - j * j * 0.026, z + j * 0.295, 0.8 * r(), 0.014, 0.039, cut)
  }
  for (const side of [-1, 1]) {
    const a = [10 + side * 1.6, -0.5, z + side * 0.77], b = [a[0] + 0.38, 0.62, a[2] + side * 0.69]
    m.beam(a, b, 0.29, wood, 7, 0.19)
    m.beam(b, [b[0], 0.68, b[2]], 0.187, cut, 7)
    m.beam([a[0] + 0.18, 0.1, a[2] + side * 0.36], [a[0] - 0.37, 0.67, a[2] + side * 0.85], 0.098, bark, 6, 0.025)
    for (let j = 0; j < 3; j++) {
      const d = side * (0.97 - j * 0.07)
      m.beam([6.9, -0.49 - j * 0.17, z + d], [13.2, -0.41 - j * 0.17, z + d],
        0.137, j % 2 ? bark : '#793b2c', 6)
    }
    for (let i = 0; i < 14; i++) {
      const u = 10 + side * (2.85 - r() * 1.52)
      m.tube(u, -0.15, z + side * (0.78 + r() * 0.15), 0.18, 0.31, choose(r, grass), 6, 0.08)
    }
  }
  oldPost(m)
  m.box(13.55, 0.65, -9.33, 0.16, 1.4, 0.16, bark)
  m.box(13.55, 1.46, -9.33, 1.15, 0.72, 0.74, red)
  m.box(13.55, 1.53, -8.95, 0.78, 0.115, 0.04, bark)
  m.box(13.67, 1.48, -8.84, 0.43, 0.28, 0.03, cream, -0.22, -0.5)
  for (let j = 0; j < 130; j++) {
    const x = 13 + r() * 6, s = 3 + r() * 7
    const trail = Math.abs(s - log.s - (x - 14) * 0.8) < 0.84
    m.tube(x, 0, -s, 0.12 + r() * 0.32, 0.004 + r() * 0.01, trail ? '#d49b57' : choose(r, grass), 6)
  }
  return t => {
    bob(t)
    foam.forEach((row, i) => {
      const drop = (t * 4 + i * 1.1) % 5.5
      row.position.y = 2.08 - drop
      row.scale.y = Math.min(1, drop, 5.5 - drop)
    })
  }
}

function rail(parent, m, r) {
  for (let i = 0; i < 12; i++) {
    const z = -gap.s + (i + 0.5) / 3
    m.box(gap.x, -0.14 - i * 0.133, z, 2.24, 0.22, 0.35, i % 2 ? '#be7846' : '#d59a58')
  }
  for (const side of [-1, 1]) {
    const x = gap.x + side * 1.36
    for (let i = 0; i < 5; i++) {
      const u = x + side * i * 1.87
      m.box(u, 0.49, -gap.s, 0.21, 1.08, 0.24, bark)
      m.box(u, 1.04, -gap.s, 0.24, 0.084, 0.27, cut)
      for (const h of [0.38, 0.84]) {
        if (i < 4) m.box(u + side * 0.94, h, -gap.s, 1.87, 0.14, 0.13, wood)
        if (i === 0) {
          const end = [u - side * 0.46, h + side * 0.23, -gap.s]
          m.beam([u, h, -gap.s], end, 0.114, wood, 4)
          m.beam(end, [end[0] - side * 0.16, end[1] + 0.12, -gap.s], 0.097, cut, 4, 0)
        }
      }
    }
    lantern(parent, x + side * 1.84, 1.53, -gap.s - 0.18, 1.06, true)
    for (let i = 0; i < 19; i++) {
      const u = x + side * (0.6 + i * 0.42)
      m.rings(u, -1.65, -2.52, [[0, 0.72], [1.26, 0.54], [1.64 + r() * 0.12, 0.37]], 6,
        ['#8d5350', choose(r, grass)], i)
    }
  }
}

function woods(parent, m, r, foreground) {
  for (let x = -16; x < 7; x += 0.77) {
    const s = (x < -8.7 ? 10 : rim(x)) + 0.64
    const h = 0.62 + r() * 1.73
    m.rings(x, 0, -s, [[0, 1.14], [h * 0.69, 0.89], [h, 0.67], [h + 0.09, 0.63]], 7,
      ['#805261', '#a06c58', choose(r, grass)], x)
    tree(parent, x, -s - 2 - r() * 3, r, 0.81 + r() * 0.65, r() < 0.86)
  }
  for (const [x, s, size] of [[-8.5, 13.5, 1.1], [-2.6, 17.2, 0.89], [6, 15, 0.98], [14.7, 14, 1.4]])
    tree(parent, x, -s, r, size)
  for (const x of [-12, -9.8, 15.7, 18.5, -16, -19, 21]) {
    foreground.push(tree(parent, x, -4, r, 0.89, x !== -12 && x !== 18.5))
    tree(parent, x, -16, r, 1.2, true)
  }
  for (const side of [-1, 1])
    for (let i = 0; i < 12; i++) tree(parent, side * (20 + r() * 9), -i * 1.7, r, 1.3, true)
  for (let i = 0; i < 13; i++)
    tree(parent, -19 + 3.2 * i, -22 - r() * 3, r, 1.4 + r() * 0.6, true)
  // Rope ladder on the great oak just beyond the western approach.
  m.beam([-13.7, 0, -10.9], [-14, 9, -11.5], 1.6, bark, 9, 1.12)
  for (let i = 0; i < 11; i++)
    m.box(-13.27 + i * 0.35, 3.5, -9.74, 0.33, 0.24, 2.5, i % 2 ? wood : '#ab6b3a')
  for (const x of [-11.83, -10.96]) m.beam([x, 0, -8.21], [x, 3.65, -8.66], 0.045, cut)
  for (let i = 0; i < 9; i++) m.box(-11.4, 0.24 + i * 0.38, -8.24 - i * 0.048, 1.07, 0.12, 0.13, wood)
  lantern(parent, -10.06, 3.6, -8.85, 1)
  for (let i = 0; i < 160; i++) {
    const x = r() * 23 - 16, s = r() * 13 + 2.9
    if (s < rim(x) - 0.38 && x > -8.7 && s > 3.44 && x < 6.5) continue
    if (trailDistance(path, x, s) < 1.52 || (s < 4 && Math.abs(x - gap.x) < 3.5)) continue
    const size = 0.36 + r() * 0.82
    m.rings(x, 0, -s, [[0, size], [size * 0.61, size * 0.94], [size, size * 0.43]], 7,
      ['#315541', choose(r, ['#71872d', '#4d793d', '#9e9b2e'])], s)
    for (let j = 0; j < 4; j++) m.tube(x + (r() - 0.5) * size, size * 0.85, -s + size * 0.46, 0.085, 0.13, red, 6)
  }
}

function lowerBank(parent, m, r, foreground) {
  const bank = group(parent, 0, -1.6, 0)
  for (const x of [-10, -7, 15, 18]) foreground.push(tree(bank, x, 0.42, r, 0.84, x !== -7))
  for (let j = 0; j < 600; j++) {
    const x = r() * 19 - 12, z = r() * 10 - 2
    if (z > 3.43 && z < 5.8) continue
    const lane = Math.abs(x - gap.x - Math.max(0, z - 1.3) * 0.55) < 1
    if (lane && z < 3.5) {
      m.tube(x, -1.6, z, 0.26, 0.02, '#d9a459', 7)
    } else {
      m.tube(x, -1.6, z, 0.36, 0.003 + r() * 0.006, choose(r, grass), 6)
      m.blade([x, -1.6, z], [x + 0.22, -1.38, z], 0.085, '#436237')
    }
  }
}

export function ridge(parent) {
  const r = random(247), m = new Cut(), foreground = []
  turf(parent, r)
  const flow = gorge(parent, m, random(764))
  rail(parent, m, r)
  woods(parent, m, r, foreground)
  lowerBank(parent, m, r, foreground)
  m.mesh(parent)
  return (p, time, dt, reduce) => {
    flow(time)
    // Fold foreground trees like the neighbouring clearings when the knight passes behind them.
    for (const g of foreground) {
      const behind = p.s + g.position.z
      const fold = Math.abs(p.x - g.position.x) < 4 && behind > -0.4 && behind < 8
      g.scale.y += ((fold ? 0.24 : g.scale.x) - g.scale.y) * (reduce ? 1 : 1 - Math.exp(-dt * 12))
    }
  }
}
