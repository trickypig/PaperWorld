import { MeshBasicMaterial } from 'three'
import { Cut, choose, group, paper, shade } from '../../../paper.js'
import { mauve, parchment, receding, rubble, sheet, starlight, torn } from '../../../clearings/oldQuarry/stone.js'
import { ledges } from './level.js'

export const cold = ['#7c86a0', '#8f97ad', '#6d7690', '#a3a5b5']
const under = ['#5f6985', '#6d7690', '#545d79', '#7c86a0'], paving = ['#b9bfcd', '#adb4c5', '#c5c9d4']
export const frost = ['#fff8f0', '#ffffff', '#f3dfe4', '#e6ccd8'], straw = ['#b59a5a', '#9c8a55', '#c9ac66']
const deep = -12
// The peaks are past the end of the haze, so they are painted in its colors instead.
export const distant = new MeshBasicMaterial({ vertexColors: true, map: paper.map, side: paper.side, fog: false })

// Split slate under a ledge. The top sheet ends where the knight can stand, and the rest go straight
// down, so that a pit is as wide as it looks. `snow`, from 0 to 1, lies on top and hangs over the front.
export function steppe(m, r, { x, y, width }, snow = 0) {
  const half = width / 2 - 0.06
  sheet(m, r, torn(r, { x, s: 0.1, width: half, depth: 1.2, power: 8 }, 32, 0.07), y - 0.34, y, cold, { top: choose(r, paving), foil: 0.12 })
  for (let k = 0, top = y - 0.34; top > deep; k++) {
    const low = Math.max(deep, top - 0.7 - r() * 0.9 - k * 0.12)
    sheet(m, r, torn(r, { x: x + (r() - 0.5) * 0.12, s: 0.24 + r() * 0.1, width: half - 0.02 - r() * 0.1, depth: 1.2 + r() * 0.16, power: 7 }, 28, 0.16),
      low, top, k > 3 ? receding : k > 1 ? under : cold, { foil: 0.1 })
    top = low
  }
  // Loose roof-slates and dry grass along the back edge, clear of the way.
  for (let i = 0; i < width * 1.6; i++) {
    const u = x + (r() - 0.5) * (width - 0.6), pick = r()
    if (pick < 0.35) m.box(u, y + 0.05, -0.95, 0.3 + r() * 0.3, 0.06, 0.3, choose(r, cold), (r() - 0.5) * 0.3, 0, r() * 3)
    else if (pick < 0.6) rubble(m, r, u, y, -0.95, 0.06 + r() * 0.1, cold)
    else for (const k of [-1, 0, 1]) m.blade([u, y, -1], [u + k * 0.13, y + 0.18 + r() * 0.26, -0.95], 0.045, choose(r, straw))
  }
  if (snow) drift(m, r, { x, y, width }, snow)
}

// Patches of torn white, thickest at the back, with a ragged hem over the front edge.
function drift(m, r, { x, y, width }, snow) {
  for (let i = 0; i < width * snow * 3; i++) {
    const size = 0.3 + r() * 0.55, u = x + (r() - 0.5) * (width - size * 2 - 0.1), back = r() < 0.6
    m.rings(u, y - 0.005, back ? -0.75 - r() * 0.3 : 0.9 - r() * 0.3, [[0, size, size * 0.34], [0.02 + r() * 0.03, size * 0.9, size * 0.28]], 9, choose(r, frost), r())
  }
  for (let u = x - width / 2 + 0.25; u < x + width / 2 - 0.2; u += 0.2)
    if (r() < snow) m.blade([u, y + 0.03, 1.2], [u + (r() - 0.5) * 0.12, y - 0.1 - r() * 0.34 * snow, 1.27], 0.13, choose(r, frost))
}

export const wood = '#673e3e', oak = '#8d5b48'
const dark = '#241c33'
// A mouth in the rock that boulders roll out of: dark behind, with a timber frame around it.
export function mouth(m, x, y, reach) {
  // The rock's own face, and the back of the tunnel as far as the roof covers it.
  m.box(x - 0.03, y + 0.66, 0, 0.05, 1.32, 1.9, dark)
  m.box(x - reach / 2, y + 0.66, -1.06, reach, 1.32, 0.08, dark)
  for (const z of [-0.95, 1.08]) m.box(x - 0.12, y + 0.66, z, 0.2, 1.34, 0.2, wood)
}

// How high the ground is behind `x`, so that the hill climbs with the steps.
function hill(x) {
  const ahead = ledges.filter(l => l.part !== 'nook' && l.part !== 'hood').findLast(l => l.x - l.width / 2 <= x)
  return ahead?.y ?? 0
}

// The mountain behind: a near shoulder that stays below the steps, a far one above them, Hogback's
// warm cliffs down on the left, and the first white peak past the crest.
export function mountain(parent, r) {
  const g = group(parent), m = new Cut()
  g.name = 'mountain'
  for (let x = -20; x < 134; x += 6.5) {
    const y = hill(x), u = x + (r() - 0.5) * 2
    let high = y - 2.4 + r() * 1.6
    for (let k = 0; k < 4; k++) {
      const low = k === 3 ? deep - 4 : high - 1.8 - r() * 2
      sheet(m, r, torn(r, { x: u, s: 9.6 - k * 0.5, width: 4.4 + k * 0.5, depth: 3.4 + k * 0.4 }, 18), low, high, x < 14 ? [mauve, '#937084', '#8b6a7c'] : k ? under : cold, { foil: 0.05 })
      high = low
    }
    // It drops away at the top, and the peaks come into view.
    let far = x > 70 ? y - 0.6 + r() * 1.4 : y + 3.2 + r() * 3.4
    for (let k = 0; k < 3; k++) {
      const low = k === 2 ? deep - 4 : far - 3 - r() * 2
      sheet(m, r, torn(r, { x: u + 3, s: 17 - k * 0.5, width: 4.6 + k, depth: 3.4 }, 16), low, far, x < 8 ? receding : ['#9a9db4', '#a9a8bb', '#8c91ab'], {})
      far = low
    }
  }
  m.mesh(g, 0, 0, 0, undefined, false)
  // Peaks of folded card with snow over their shoulders.
  const peaks = new Cut()
  for (const [x, z, high, wide] of [[86, -23, 15.4, 12], [101, -22, 18.6, 14], [118, -23.5, 16.2, 12]]) {
    const n = 11, turn = r()
    const ring = (y, d, rough) => Array.from({ length: n }, (_, j) => {
      const a = turn + j * Math.PI * 2 / n, out = d * (0.88 + r() * 0.24)
      return [x + Math.sin(a) * out, y + (r() - 0.5) * rough, z + Math.cos(a) * out * 0.3]
    })
    const foot = ring(deep, wide, 0), line = ring(high - 5.4, wide * 0.36, 2.6), top = [x, high, z]
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n
      peaks.quad(foot[j], foot[k], line[k], line[j], shade(choose(r, ['#a56f8a', '#976581', '#b27d93']), 0.94 + r() * 0.1))
      peaks.triangle(line[j], line[k], top, choose(r, frost))
    }
  }
  peaks.mesh(g, 0, 0, 0, distant, false).name = 'peaks'
}

// Two shoulders of rock lean into the last gap from behind. The boulder jams between them.
export function jaws(m, r, left, right, y) {
  for (const [from, way] of [[left, 1], [right, -1]]) for (let k = 0; k < 5; k++) {
    const reach = 1.1 + k * 0.62, top = y - k * 0.9
    sheet(m, r, torn(r, { x: from + way * (reach / 2 - 0.4), s: 2.1, width: reach / 2 + 0.5, depth: 1.35, power: 6 }, 18, 0.2), k === 4 ? deep : top - 1, top, k > 2 ? receding : under, { foil: 0.12 })
  }
}

// White bruises where every boulder comes down, on the stone and over its front edge.
export function bruises(parent, r, spots) {
  const m = new Cut()
  for (const [x, y] of spots) {
    const top = y + 0.03
    m.rings(x, top - 0.02, 0.05, [[0, 0.5, 0.62], [0.025, 0.4, 0.5]], 9, '#dfe4ea', r())
    for (let i = 0; i < 13; i++) {
      const a = i * Math.PI * 2 / 13 + r() * 0.3, d = 0.62 + r() * 0.42
      m.beam([x + Math.sin(a) * 0.26, top + 0.015, 0.05 + Math.cos(a) * 0.3], [x + Math.sin(a) * d, top, 0.05 + Math.cos(a) * d], 0.045, '#ffffff', 4, 0.012)
    }
    for (let i = 0; i < 6; i++) {
      const u = x + (i - 2.5) * 0.2
      m.blade([u, y + 0.02, 1.19], [u + (r() - 0.5) * 0.3, y - 0.22 - r() * 0.34, 1.24], 0.055, i % 2 ? '#ffffff' : parchment)
    }
  }
  m.mesh(parent, 0, 0, 0, 'light', false).name = 'scuffs'
}

// A few glints of the seam that the quarry followed up here.
export function seam(m, r, { x, y, width }) {
  for (let i = 0; i < width / 2; i++) {
    const u = x + (r() - 0.5) * (width - 1), v = y - 0.6 - r() * 1.2
    m.quad([u, v, 1.3], [u + 0.3 + r() * 0.4, v + 0.05, 1.3], [u + 0.35 + r() * 0.3, v + 0.12, 1.3], [u, v + 0.08, 1.3], starlight)
  }
}
