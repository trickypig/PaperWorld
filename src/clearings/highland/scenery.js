import { Cut, choose, group, lightPool, random, shadow } from '../../paper.js'
import { lamp } from '../foxShrine/pavilion.js'
import { drift, fir, prints, rock, snowfall, waylamp } from '../snowbell/craft.js'
import { mountain } from '../snowbell/scenery.js'
import { arch } from './area.js'
import { belfry, cottage } from './houses.js'
import { nightWatch, owl } from './watch.js'

const red = '#cd3131', pine = '#66243a', white = '#d2e3fa'
const stone = ['#8891ba', '#9bafce', '#b0bad4', '#8095b0']

function footbridge(parent, m) {
  for (let j = 0; j < 20; j++) {
    const s = 8.125 + j * 0.25
    m.box(0, arch(s) - 0.11, -s, 4.57, 0.22, 0.238, j % 3 ? '#bd603a' : '#d17749', 0, Math.atan((arch(s + 0.125) - arch(s - 0.125)) * 4))
  }
  for (const d of [-1, 1]) {
    const x = 2.16 * d
    const at = (j, h) => [x, arch(8 + j / 2) + h, -8 - j / 2]
    for (let j = 0; j <= 10; j++) {
      const top = j === 0 || j === 10
      m.tube(...at(j, -0.51), top ? 0.16 : 0.075, top ? 2.07 : 1.56, red, 6)
      if (top) {
        m.tube(...at(j, 1.26), 0.18, 0.18, '#ffb53f', 7)
        lamp(parent, ...at(j, 1.82), 0.71)
        lightPool(group(parent, ...at(j, 0)), 4.2, 3.6)
      }
      if (j === 10) break
      for (const [h, w, c] of [[-0.27, 0.23, pine], [0.15, 0.12, red], [0.98, 0.112, red], [1.087, 0.086, white]])
        m.beam(at(j, h), at(j + 1, h), w, c, 6)
    }
  }
}

function stream(parent, m, r) {
  const ice = new Cut()
  m.box(0, -0.7, -10.5, 53, 0.22, 6, '#247893')
  for (let j = 0; j < 140; j++) {
    const x = (r() - 0.5) * 32, s = 8.1 + r() * 4.8
    ice.box(x, -0.56 + r() * 0.03, -s, 0.25 + r() * 1.6, 0.012, 0.03 + r() * 0.06,
      Math.abs(Math.abs(x) - 2.47) < 0.6 ? '#ffcc79' : choose(r, ['#a5e2f7', '#65b2df', '#377fba']), 0, 0, r() * 0.07)
  }
  for (const d of [-1, 1]) {
    for (let j = 0; j < 39; j++) {
      const x = j * 0.79 - 15, s = 10.5 + 2.5 * d
      m.rings(x, -1.05, -s, [[0, 0.76], [0.68, 0.54], [0.94, 0.38]], 6, choose(r, rock), r())
      if (Math.abs(x) > 2.4) drift(m, r, x, -0.1, -s, 0.56 + r() * 0.31, 0.2 + r() * 0.32)
    }
    for (let j = 0; j < 18; j++) {
      const x = d * (4 + r() * 10), s = 8 + r() * 5
      drift(m, r, x, -0.57, -s, 0.68 + r() * 0.42, 0.08)
    }
  }
  const reflections = ice.mesh(parent, 0, 0, 0, 'light', false)
  return t => { reflections.position.x = 0.17 * Math.sin(t * 1.8) }
}

function square(parent, m, r) {
  for (const [w, s, length] of [[5.98, -4, 15.6], [19.2, 5.76, 4.48], [28, 21.5, 17]]) {
    m.box(0, -4.3, -s, w, 8, length, '#494566')
    m.box(0, -0.156, -s, w, 0.31, length, white)
  }
  // Scalloped caps run over the edge of the snow shelf.
  for (const d of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const x = d * (3.4 + i * 0.72)
      m.rings(x, -7, -3.66, [[0, 1.08], [5.82, 0.84], [6.71, 0.62]], 6, choose(r, rock), r())
      drift(m, r, x, -0.18, -3.6, 0.66, 0.32 + r() * 0.31)
      m.tube(x, -1.44, -3.01, 0.016, 1.26, '#a1cbec', 5, 0.14)
    }
    // Short stretches of rail behind the spring and the chest.
    for (let n = 0; n <= 4; n++) {
      const x = (4.42 + n * 1.14) * d
      m.tube(x, 0, -4.12, 0.11, 0.98, pine, 6)
      m.tube(x, 0.98, -4.12, 0.15, 0.115, white, 6, 0.082)
    }
    for (const h of [0.36, 0.79]) m.box(6.7 * d, h, -4.12, 4.65, 0.13, 0.15, red)
  }
  for (let i = 0; i < 43; i++) {
    const s = i * 0.51 - 0.6
    if (s > 7.86 && s < 13.13) continue
    for (let k = -2; k <= 2; k++) {
      if (k && r() < 0.23) continue
      const x = k * 0.62 + Math.sin(s * 1.6) * 0.16
      m.rings(x, 0, -s, [[0, 0.36, 0.28], [0.031, 0.31, 0.26]], 6, choose(r, stone), r())
    }
  }
  for (const d of [-1, 1]) {
    for (let i = 0; i < 24; i++) {
      const x = d * (i * 0.32 + 0.8)
      prints(m, x, 0.055, -16.6 + Math.cos(x) * 0.85 + i % 2 * 0.27, d * Math.PI / 2)
    }
    for (let i = 0; i < 12; i++) {
      const x = d * (3.09 + r() * 0.3)
      drift(m, r, x, 0, 9 - i, 0.79, 0.38 + r() * 0.79)
    }
    for (const s of [1, 4.25]) waylamp(parent, m, d * 3.12, 0, -s, -d, 0.9)
    for (let i = 0; i < 28; i++) {
      const s = -5 + r() * 35, w = 1.5 + r() * 1.55
      const pass = d > 0 && s > 12.9 && s < 17.2
      const x = d * (s < 3 ? 6.7 + r() * 10 : (pass ? 15.7 : 11.4) + r() * 7)
      if (s > 7.6 && s < 13.1) continue
      const top = r() * 2.1
      m.rings(x, -6, -s, [[0, w * 1.46], [6 + top, w]], 7, choose(r, rock), r())
      drift(m, r, x, top - 0.08, -s, w, 0.84)
      fir(m, x, top, -s, 4.8 + r() * 8, 1, d * 0.32)
    }
    for (let j = 0; j < 10; j++) {
      const x = d * (1.4 + j * 0.95)
      drift(m, r, x, -0.083, -21.84, 0.81, 0.31 + r() * 0.3)
    }
    // Firewood and split rounds by the bridge.
    for (let j = 0; j < 6; j++) {
      const x = d * (3.23 + j % 3 * 0.39), y = j < 3 ? 0.19 : 0.54
      m.beam([x, y, -7.84], [x, y, -6.42], 0.19, pine, 8)
      m.beam([x, y, -6.42], [x, y, -6.39], 0.152, '#f6b369', 8)
    }
    drift(m, r, 3.6 * d, 0.65, -7.1, 0.76, 0.21)
    shadow(parent, d * 3.7, -7, 2, 2)
  }
}

export function highlandScenery(parent) {
  const m = new Cut(), r = random(7406)
  const animate = [stream(parent, m, r)]
  square(parent, m, r)
  footbridge(parent, m)
  for (let i = -4; i <= 4; i++)
    mountain(m, r, i * 10.7 + 2, -46 - r() * 8, 15 + 12 * r(), 11 + 4 * r())
  for (const d of [-1, 1]) {
    animate.push(cottage(parent, 6.68 * d, 0, -24.75, -d * 0.17, 1.12, d < 0 ? 1 : 0))
    animate.push(cottage(parent, 11.46 * d, -0.02, -17.87, -d * 1.21, 0.89, d < 0 ? 0 : 2))
    for (const [x, s, h] of [[3.6, 22.58, 5.3], [9.85, 21.78, 7.9], [8.9, 14.1, 4.26], [8.9, 6.9, 6.3]]) {
      if (d === 1 && s === 14.1) continue
      fir(m, x * d, 0, -s, h, 1)
      drift(m, r, x * d, 0, -s, 1.43, 0.54)
    }
    for (let j = 0; j < 5; j++) {
      const x = d * (4.6 + j * 5.2), s = 33 + r() * 3.3, y = 3.2 + 3.3 * r()
      m.rings(x, -5, -s, [[0, 7.4], [y + 3.5, 5.4], [y + 5, 4.17]], 9, ['#504977', white])
      animate.push(cottage(parent, x, y, -s, -d * r() * 0.34, 0.64 + r() * 0.34, j % 4, true))
    }
  }
  // Snow prints lead east along the stream, below the waystar.
  for (let i = 0; i < 21; i++) prints(m, 2.7 + i * 0.4, 0.02, -14 + (i % 2 - 0.5) * 0.33, Math.PI / 2)
  waylamp(parent, m, 9.37, 0, -15.08, 1, 0.84)
  const bell = belfry(parent), watch = nightWatch(parent, m), oona = owl(parent)
  const flakes = snowfall(parent, r, 39, 37, 110)
  m.mesh(parent)
  let t = 0
  return (s, dt, x, reduce, hero, p) => {
    if (!reduce) t += dt
    for (const move of animate) move(t)
    const age = watch(t, p.flags, reduce)
    bell(reduce ? 0 : age)
    oona(t, x, s)
    flakes(t, 0, 0, -13)
  }
}
