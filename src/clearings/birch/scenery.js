import { Cut, choose, clamp, cream, gold, group, random, shadow } from '../../paper.js'
import { lantern, tree } from '../../village.js'
import { fx } from '../../audio.js'
import { bank, elevation, trees, water } from './layout.js'
import { crossing } from './crossing.js'
import { fishing } from './fishing.js'
import { river } from './river.js'

function ground(parent, r) {
  const m = new Cut()
  for (const side of [-1, 1]) {
    for (let j = -76; j < 210; j++) {
      const s = j / 5
      const edge = (s, depth = 0) => {
        const x = bank(side, s)
        return [x, Math.max(water - 0.1, elevation(x, s) - depth), -s]
      }
      const back = s => [side * 48, elevation(side * 48, s), -s]
      m.quad(edge(s), edge(s + 0.2), back(s + 0.2), back(s), '#929940')
      for (const [h, d, c] of [[0, 0.18, '#a7ac46'], [0.18, 0.37, '#b48246'],
        [0.37, 0.85, '#88504b'], [0.85, 4, '#674459']])
        m.quad(edge(s, h), edge(s, d), edge(s + 0.2, d), edge(s + 0.2, h), c)
      if ((s < 6.6 || s > 11.3) && r() < 0.26) {
        const [x, y, z] = edge(s)
        m.rings(x, water, z, [[0, 0.63], [y - water - 0.5, 0.47], [y - water + 0.09, 0.31]], 6,
          ['#775267', choose(r, ['#a18a76', '#b29373', '#939344'])], s)
      }
    }
  }
  // A paved cart road, thinning out to a trail beside the river.
  const road = x => 9 + 0.39 * Math.sin(x * 0.86) * clamp((Math.abs(x) - 5) / 4, 0, 1)
  for (let i = -34; i < 35; i++) {
    if (Math.abs(i) >= 7)
      m.box(i * 0.64, 0, -road(i * 0.64), 0.65, 0.007, 2.85, '#b6804d')
    for (let k = -3; k <= 3; k++) {
      const x = (i + 0.5 * (k % 2)) * 0.64
      if (Math.abs(x) < 4.5 || (Math.abs(k) === 3 && r() < 0.48)) continue
      m.box(x, 0.001, -road(x) + k * 0.49, 0.632, 0.03, 0.48,
        choose(r, ['#de9965', '#e6a26d', '#eba868', '#db9969', '#ecb575']), 0, 0, r() * 0.032)
    }
  }
  for (const side of [-1, 1])
    m.box(side * 4.46, 0.009, -9, 0.24, 0.027, 3.82, '#f8d19a')
  m.box(-5.22, 0.005, -7.46, 2.22, 0.012, 1.08, '#d79b60')
  for (let j = -10; j < 54; j++) {
    const s = j * 0.44
    if (s > 3.58 && s < 10.7) continue
    for (let k = -1; k <= 1; k++) {
      const x = -5.23 + k * 0.53 - Math.sin(s * 0.58) * 0.21
      if (s > 11 && r() < 0.32) continue
      m.tube(x, elevation(x, s), -s, 0.34 + r() * 0.08, 0.012 + r() * 0.024,
        choose(r, ['#c19254', '#d2a356', '#ecbb6a']), 7)
    }
  }
  for (let j = 0; j < 4600; j++) {
    const x = r() * 40 - 20, s = r() * 30 - 5
    if (Math.abs(x) < Math.abs(bank(Math.sign(x), s)) + 0.08) continue
    const y = elevation(x, s)
    if (Math.abs(s - road(x)) < 1.58 || Math.abs(x + 5.22) < 1.08) {
      if (r() < 0.23 && Math.abs(x) > 4.45 && (s > 7 || s < 3.75))
        m.box(x, y + 0.042, -s, 0.147, 0.008, 0.085, choose(r, ['#e7561d', gold, '#b72a26']), 0, 0, r() * 6)
      continue
    }
    if (r() < 0.47 && (s > 7.45 || s < 3.42)) {
      m.tube(x, y, -s, 0.1 + r() * 0.36, 0.002 + r() * 0.004,
        choose(r, ['#8d8836', '#a7a63b', '#839340', '#b4a53d']), 6)
      continue
    }
    const h = 0.11 + r() * 0.37
    const c = choose(r, ['#517534', '#718b34', '#dae24a', '#df8826', '#9c9d31'])
    for (const dir of [-1, 0, 1])
      m.blade([x, y, -s], [x + dir * h * 0.74, y + h * (1 - r() * 0.32), -s + r() * 0.12], 0.061, c)
    if (r() < 0.16) {
      m.tube(x, y + h * 0.69, -s, 0.122, 0.1, choose(r, [cream, gold, '#fb6436']), 5, 0.083)
      m.tube(x, y + h * 0.69 + 0.1, -s, 0.049, 0.048, gold, 5)
    }
  }
  m.mesh(parent, 0, 0, 0, undefined, false)
}

export function birch(parent, r) {
  const m = new Cut(), bark = '#fff4d5'
  m.rings(0, 0, 0, [[0, 0.52], [0.52, 0.31], [3, 0.25, 0.25, 0.11], [5.3, 0.13]], 9, bark)
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4, h = 0.12 + i * 0.15, d = 0.31 - h * 0.021
    m.box(0.09 * h / 3 + Math.sin(a) * d, h, Math.cos(a) * d, 0.15 + r() * 0.28, 0.035 + r() * 0.083,
      0.048, '#4a3340', 0.11, 0, a)
  }
  for (let i = 0; i < 8; i++) {
    const a = i * 2.4, x = 1.24 * Math.sin(a), z = 1.24 * Math.cos(a), y = 3.27 + i * 0.29
    m.beam([0.09, y - 1.16, 0], [x, y + 0.21, z], 0.135, bark, 7, 0.06)
    m.rings(x, y, z, [[0, 0.6], [0.5, 1.17], [1.38, 0.6]], 7,
      ['#c16b1e', choose(r, ['#f4ac2c', '#ffcc38', '#e3821a'])], a)
    for (let j = 0; j < 15; j++) {
      const b = j * 2.4, u = Math.sin(b), v = Math.cos(b)
      const h = y + r() * 0.83
      m.blade([x + u * 0.64, h + 0.55, z + v * 0.64], [x + u * 1.38, h - 0.11, z + v * 1.38],
        0.24, choose(r, [gold, '#f19319', '#ffe35b', '#e78019']), [0, 0, 0], [u, 0, v])
    }
  }
  m.mesh(parent)
  shadow(parent, 0, 0, 3.1)
}

function woods(parent, r) {
  const m = new Cut()
  const grove = trees.map(([x, s], i) => {
    const g = group(parent, x, elevation(x, s), -s)
    if (i === 3 || i === 7) tree(g, 0, 0, r, 0.91)
    else birch(g, r)
    return g
  })
  for (const side of [-1, 1]) {
    for (let i = 0; i < 16; i++) {
      const x = side * (4.3 + i * 1.26), s = 23 + r() * 4
      tree(parent, x, -s, r, 0.85 + r() * 0.66, i % 3 !== 0)
    }
    for (let i = 0; i < 13; i++) {
      const s = i * 2.36 - 6
      if (Math.abs(s - 9) > 2) {
        const g = tree(parent, side * (15.8 + r() * 3.1), -s, r, 0.85 + r() * 0.43, i % 3 === 0)
        g.position.y = elevation(g.position.x, s)
      }
    }
    for (const s of [6.94, 11.16]) {
      const x = side * 11.19
      lantern(parent, x, 1.72, -s, 1.13, true)
      for (let j = 0; j < 6; j++) {
        const z = -s + (s > 9 ? -1 : 1) * j * 1.35
        const y = elevation(x, -z)
        m.box(side * 13, y + 0.46, z, 0.17, 1.08, 0.16, '#783931')
        if (j > 0)
          for (const h of [0.34, 0.73]) {
            const prev = z + (s > 9 ? 1 : -1) * 1.35
            m.beam([side * 13, y + h, z], [side * 13, elevation(x, -prev) + h, prev], 0.086, '#aa5c31', 4)
          }
      }
    }
    for (let j = 0; j < 34; j++) {
      const x = side * (6.4 + r() * 7), z = -19 - r() * 1.5, h = 0.54 + r()
      m.rings(x, 0, z, [[0, 1.15], [h * 0.75, 0.88], [h, 0.4]], 7, ['#44603c', '#70933a'], j)
    }
  }
  m.mesh(parent)
  return (s, dt, x, reduce) => {
    for (const g of grove) {
      const behind = s + g.position.z
      const down = Math.abs(x - g.position.x) < 3 && behind > -0.1 && behind < 6.2
      g.scale.y += ((down ? 0.09 : 1) - g.scale.y) * (reduce ? 1 : 1 - Math.exp(-dt * 13))
    }
  }
}

export function birchScenery(parent) {
  const r = random(468)
  ground(parent, r)
  crossing(parent, r)
  const flow = river(parent, r), fish = fishing(parent), fold = woods(parent, r)
  let time = 0, call = 0
  return (s, dt, x, reduce) => {
    if (!reduce) time += dt
    flow(time)
    fish(time)
    fold(s, dt, x, reduce)
    call -= dt
    if (call <= 0 && x < -3 && s < 5.5) {
      fx('frog', 265)
      call = 4.2
    }
  }
}
