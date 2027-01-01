import { Cut, TAU, choose, cream, gold, group, red, shade } from '../../../paper.js'
import { clay, mauve, parchment, receding, rose, sheet, slate, star, starlight, torn, turquoise } from '../../../clearings/oldQuarry/stone.js'
import { cold, distant, frost } from '../slateSteps/rock.js'
import { ledges } from './level.js'

// Everything seen from the ridge: its own shoulders behind the path, then camp and the pit down on the
// left, and the first peak of the Frostpeaks up on the right.
const under = ['#5f6985', '#6d7690', '#545d79'], far = ['#9a9db4', '#a9a8bb', '#8c91ab'], deep = -14
const hill = x => ledges.filter(l => !['catch', 'sump', 'block'].includes(l.part)).findLast(l => l.x - l.width / 2 <= x)?.y ?? 0

function shoulders(m, r) {
  for (let x = -20; x < 150; x += 6.5) {
    const y = hill(x), u = x + (r() - 0.5) * 2
    // The ground drops away past the stair, and camp comes into view.
    let high = x > 90 ? y - 13.5 + r() * 1.2 : y - 2.2 + r() * 1.5
    for (let k = 0; k < 4; k++) {
      const low = k === 3 ? deep - 6 : high - 1.8 - r() * 2
      sheet(m, r, torn(r, { x: u, s: 9.6 - k * 0.5, width: 4.4 + k * 0.5, depth: 3.4 + k * 0.4 }, 18), low, high, k ? under : cold, k || x < 40 ? {} : { top: choose(r, frost) })
      high = low
    }
    if (x > 78) continue
    let top = y + 3.4 + r() * 3.6 - Math.max(0, x - 62) * 0.28
    for (let k = 0; k < 3; k++) {
      const low = k === 2 ? deep - 6 : top - 3 - r() * 2
      sheet(m, r, torn(r, { x: u + 3, s: 17 - k * 0.5, width: 4.6 + k, depth: 3.4 }, 16), low, top, far, { top: k || x < 20 ? undefined : choose(r, frost) })
      top = low
    }
  }
}

// Folded card with snow over its shoulders.
function summit(m, r, [x, z, high, wide], snow) {
  const n = 12, turn = r()
  const ring = (y, d, rough) => Array.from({ length: n }, (_, j) => {
    const a = turn + j * TAU / n, out = d * (0.88 + r() * 0.24)
    return [x + Math.sin(a) * out, y + (r() - 0.5) * rough, z + Math.cos(a) * out * 0.3]
  })
  const foot = ring(deep, wide, 0), line = ring(high - snow, wide * snow / (high - deep), 2.4), tip = [x, high, z]
  for (let j = 0; j < n; j++) {
    const k = (j + 1) % n
    m.quad(foot[j], foot[k], line[k], line[j], shade(choose(r, ['#a87c98', '#9c738f', '#b58aa2']), 0.94 + r() * 0.1))
    m.triangle(line[j], line[k], tip, choose(r, frost))
  }
}

// Camp and the pit, small enough to cover with a thumb. They are tipped toward the viewer, like a model
// on a table.
function below(parent, r) {
  const g = group(parent, 117.5, -1.6, -16.5), m = new Cut()
  g.name = 'camp'
  g.rotation.x = 0.62
  g.scale.setScalar(0.62)
  const disc = (x, z, high, wide, color, rough = 0.5) => sheet(m, r, torn(r, { x, s: -z, width: wide, depth: wide * 0.72, power: 3 }, 26, rough), high - 0.7, high, [color, shade(color, 0.9)], { top: color })
  // The pit's rings go down to a warm light at the bottom.
  for (const [k, color] of ['#c08a8f', '#b67d80', '#a96e74', '#97606b', '#845264', '#6f455b'].entries()) disc(13.5, -3.4, 0.3 - k * 0.16 + k * 0.001, 8.4 - k * 1.25, color)
  m.rings(13.5, -0.35, -3.4, [[0, 1.5, 1.1], [0.05, 1.3, 1]], 14, starlight)
  disc(0, 0, 1, 7.4, '#dba58c')
  disc(0, 0, 1.06, 6.7, '#e6b899', 0.3)
  // Two tents, the dial, the tubs on their rails and every lamp lit.
  for (const [x, z, color] of [[-3.6, -2.4, turquoise], [0.9, -2.7, '#c9705a']]) {
    for (const side of [-1, 1]) m.quad([x - 0.1, 2.6, z - 1], [x + 0.1, 2.6, z + 1], [x + side * 1.1, 1.1, z + 1.1], [x + side * 1, 1.1, z - 1], side > 0 ? parchment : color)
    m.triangle([x - 1.05, 1.1, z + 1.1], [x + 1.1, 1.1, z + 1.1], [x + 0.1, 2.6, z + 1], color)
  }
  m.rings(0.5, 1.06, 0.6, [[0, 1.05, 0.9], [0.3, 0.95, 0.82]], 16, [clay, parchment])
  m.triangle([0.5, 1.4, 0.6], [1.3, 1.42, 0.1], [0.7, 1.42, 0.9], slate)
  star(m, 0.1, 1.44, 0.2, 0.26, gold)
  for (let i = 0; i < 9; i++) m.box(-4.4 + i * 1.05, 1.1, 2 - Math.sin(i * 0.5) * 0.4, 0.62, 0.06, 0.5, i % 2 ? '#8b5540' : mauve)
  m.box(3.6, 1.45, 1.75, 0.9, 0.55, 0.6, turquoise)
  // The High Crane, over the pit.
  m.beam([7.2, 0.4, -1.6], [7.2, 4, -1.6], 0.16, rose, 5)
  m.beam([6, 3.7, -1.6], [11, 4.2, -1.9], 0.13, rose, 5)
  m.beam([10.7, 4.1, -1.9], [10.7, 2.5, -1.9], 0.05, mauve, 4)
  m.box(10.7, 2.3, -1.9, 0.7, 0.5, 0.5, red)
  m.mesh(g, 0, 0, 0, distant, false)
  const lamps = new Cut()
  for (const [x, z] of [[-5.4, 0.4], [-2, 1.5], [2.6, 1.1], [4.6, -1], [-1.4, -1.8], [5.3, 1.6], [9.4, -0.4], [16.8, -0.8], [18.4, -4.6], [11.6, -6.4]]) {
    lamps.rings(x, 1.3, z, [[0, 0.1], [0.14, 0.2], [0.32, 0.06]], 6, [cream, starlight])
  }
  lamps.mesh(g, 0, 0, 0, distant, false)
}

export function heights(parent, r) {
  const g = group(parent), m = new Cut(), peak = new Cut()
  shoulders(m, r)
  m.mesh(g, 0, 0, 0, undefined, false)
  for (const o of [[64, -23, 13.5, 12], [79, -24, 11, 10]]) summit(peak, r, o, 4.6)
  peak.mesh(g, 0, 0, 0, distant, false)
  const great = new Cut()
  summit(great, r, [121, -24, 23, 15], 8.6)
  summit(great, r, [136, -25, 17, 13], 5.6)
  great.mesh(g, 0, 0, 0, distant, false).name = 'peak'
  below(g, r)
  // Low cloud lies between the ridge and everything past it.
  const mist = new Cut()
  for (let x = 84; x < 150; x += 5) mist.rings(x + r() * 2, -4.6 + r() * 0.8, -20 + r() * 2, [[0, 4.2, 1], [0.6 + r() * 0.5, 3.4, 0.8], [1.2 + r() * 0.5, 1.2, 0.4]], 10, [choose(r, receding), '#f0c4b8', '#fbe3d2'])
  const bank = mist.mesh(g, 0, 0, 0, distant, false)
  return t => { bank.position.x = Math.sin(t * 0.07) * 2 }
}
