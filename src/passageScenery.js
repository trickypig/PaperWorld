import { TAU, Cut, choose, cream, gold, group, red } from './paper.js'
import { flour } from './passages/flourRoad/scenery.js'
import { shelf } from './passages/quarryShelf/scenery.js'
import { willow } from './passages/willowLane/scenery.js'
import { passageCenter, rise, slope } from './passages.js'
import { lantern, tree } from './village.js'
import { birch } from './clearings/birch/scenery.js'
import { mailbox } from './clearings/post/mailbox.js'
import { creeper, office } from './clearings/post/office.js'
import { crossing } from './clearings/birch/crossing.js'
import { apple, appleTree } from './clearings/orchard/diorama.js'

// What lines a climbing road. passageRoad.js lays the road itself and calls these for the rest.
//   land(area, off, s)     height of the ground `off` to one side of the middle of the road.
//                          Keep it level for 5.5 on both sides, where the knight can walk.
//   turf(off, s, area)     its color
//   bare(off, s, area)     where no grass grows
//   stretch(tools)         scenery for one short length of road
//   ends(land, area, r)    landmarks beyond both ends. Can return (s, dt, reduce) => {} to animate.
// Everything is measured from the first end. The whole road turns around for the way back.

const clamp = t => Math.max(0, Math.min(1, t))
const smooth = t => clamp(t) ** 2 * (3 - 2 * clamp(t))
const climbed = (area, s) => rise(area, s) / area.climb.height
const stones = ['#9b8580', '#a48a80', '#806a6c', '#b69a86']
const timber = ['#94633f', '#a16f45', '#87593b']

// Log steps across the slope, wherever the road is steep enough to need them.
const stride = 1.6
function steps({ area, start, step, r, m, mid, y, flat, turn }, width) {
  for (let s = Math.ceil(start / stride) * stride; s < start + step - 0.01; s += stride) {
    if (slope(area, s) < 0.09) continue
    const along = flat(s, turn(s) + (r() - 0.5) * 0.09)
    m.box(mid(s), y(s) + 0.05, -s, width + r() * 0.3, 0.13, 0.24, choose(r, timber), ...along)
    // Earth packed against the uphill side.
    m.box(mid(s + 0.3), y(s + 0.3) + 0.025, -s - 0.3, width - 0.1, 0.05, 0.42, '#d3a262', ...along)
    for (const side of [-1, 1]) m.box(mid(s) + side * (width / 2 - 0.12), y(s) + 0.07, -s + 0.16, 0.1, 0.16, 0.09, '#5b312d')
  }
}
function rock(m, x, y, z, size, r) {
  m.rings(x, y - 0.12, z, [[0, size * 1.15], [size * 0.6, size], [size * 1.15, size * 0.45, size * 0.55]], 7, [choose(r, stones), choose(r, stones)], r() * TAU)
}
function scatter({ start, step, r, details, mid, land }, count, colors, reach = 8) {
  for (let i = 0; i < count; i++) {
    const s = start + r() * step, off = (r() - 0.5) * 2 * reach, a = r() * TAU, d = 0.12 + r() * 0.16
    const x = mid(s) + off, y = land(off, s)
    details.blade([x, y + 0.04, -s], [x + Math.sin(a) * d, y + 0.06 + r() * 0.05, -s + Math.cos(a) * d], d * 0.42, choose(r, colors), [0, 0.02, 0], [0, 1, 0])
  }
}
const leaves = ['#e8892f', '#d2612b', '#f0ab3e', '#a8482a', '#c24a2b']

// Trees stand in loose rows. `kinds(t, r)` picks one for how far along the road it is.
function grove({ parent, area, start, step, r, mid, land }, rows, kinds) {
  for (const [side, near, far, gap] of rows)
    for (let s = start + r() * gap; s < start + step; s += gap * (0.75 + r() * 0.5)) {
      const off = side * (near + r() * (far - near)), kind = kinds(clamp(s / area.length), r, off)
      if (!kind) continue
      const g = group(parent, 0, land(off, s) - 0.05, 0), x = mid(s) + off
      if (kind === 'apple') appleTree(g, { x, s, size: 0.95 + r() * 0.3 }, r)
      else if (kind === 'birch') {
        const b = group(g, x, 0, -s)
        birch(b, r)
        b.scale.setScalar(0.85 + r() * 0.3)
        b.rotation.y = r() * TAU
      } else tree(g, x, -s, r, 0.8 + r() * 0.45, kind === 'pine')
    }
}

// Cheap trees far below, seen from the top of the hill.
function canopy({ start, step, r, details, mid, land }, count, near) {
  for (let i = 0; i < count; i++) {
    const s = start + r() * step, off = near + r() * 22, x = mid(s) + off, y = land(off, s) - 0.2, size = 0.9 + r() * 0.7
    if (r() < 0.5)
      for (let j = 0; j < 3; j++)
        details.tube(x, y + (0.6 + j * 1.2) * size, -s, (1.6 - j * 0.4) * size, 2.2 * size, ['#1b444a', '#275857', '#397269'][j], 6, 0.02)
    else {
      details.beam([x, y, -s], [x, y + 2 * size, -s], 0.22 * size, '#54303a', 5)
      details.rings(x, y + 1.7 * size, -s, [[0, 0.8 * size], [0.8 * size, 1.5 * size], [1.8 * size, 1 * size], [2.4 * size, 0.2 * size]], 7,
        choose(r, [['#89152e', '#c31f32', '#d8343a'], ['#a8482a', '#cf6b2c', '#e4953a'], ['#a86a21', '#dd9a2c', '#f0bd4a']]), r())
    }
  }
}

function hedge(parent, s, r) {
  const m = new Cut()
  for (let x = -17; x < 19; x += 0.72) {
    if (Math.abs(x) < 1.6) continue
    const z = -s + (r() - 0.5) * 0.2, h = 1.15 + r() * 0.3
    m.rings(x, 0, z, [[0, 0.5, 0.46], [h * 0.45, 0.66, 0.6], [h * 0.85, 0.52, 0.5], [h, 0.22]], 7, ['#3f5a33', '#526f38', '#6c843d'], r())
  }
  for (const side of [-1, 1]) m.box(side * 1.3, 0.72, -s, 0.16, 1.46, 0.16, '#6b3b31')
  m.triangle([1.3, 1.32, -s + 0.12], [1.39, 0.96, -s + 0.14], [1.96, 1.05, -s + 0.12], red)
  m.mesh(parent)
}

// The great oak, filling the sky at the top of the hill.
function greatOak(parent, x, y, s, r) {
  const g = group(parent, x, y, -s), m = new Cut(), bark = '#54303a'
  m.rings(0, -0.2, 0, [[0, 2.7], [0.9, 1.95], [3, 1.6], [6.4, 1.35]], 11, [bark, '#643a40'])
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8 + 0.2, u = Math.sin(a), v = Math.cos(a)
    m.beam([u * 1.3, 0.9, v * 1.3], [u * 3.6, -0.1, v * 3.2], 0.5, bark, 6, 0.1)
    m.beam([u * 0.5, 5.2, v * 0.5], [u * 4.8, 8.2 + (i % 3) * 0.6, v * 3.8], 0.62, bark, 7, 0.2)
  }
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4, d = 1.25 * Math.sqrt(i), u = Math.sin(a) * d, v = Math.cos(a) * d * 0.8, size = 1.7 + r() * 0.7
    m.rings(u, 7.6 + (26 - i) * 0.12 + r() * 0.5, v, [[0, size * 0.7], [size * 0.55, size * 1.15], [size * 1.25, size * 0.75], [size * 1.6, size * 0.2]], 8,
      ['#a8482a', choose(r, ['#e08a2c', '#d2702a', '#eba33b']), choose(r, ['#f0ab3e', '#e8892f'])], r())
  }
  m.mesh(g)
}

const hill = {
  // The slope rises to the west and falls away to the woods in the east. The top stands clear on both sides.
  land(area, off, s) {
    const y = rise(area, s), t = climbed(area, s)
    if (off < 0) {
      const away = smooth((-off - 5.5) / 9)
      return y + away * (3.2 * Math.sin(Math.PI * t) - y * smooth((t - 0.6) / 0.4))
    }
    return y - y * smooth((off - 6) / 13)
  },
  turf: (off, s, area) => (climbed(area, s) * (Math.abs(off) > 9.5) > 0.45 ? '#7f8638' : '#95983f'),
  bare: () => false,
  stretch(tools) {
    const { area, start, step, r, m, details, mid, y, land } = tools
    steps(tools, 2.7)
    for (let i = 0; i < 9; i++) {
      const s = start + r() * step, t = climbed(area, s), side = r() < 0.5 ? -1 : 1, off = side * (5.2 + r() * 3.4)
      if (r() < 0.15 + t * 0.75) rock(details, mid(s) + off, land(off, s), -s, 0.25 + r() * (0.3 + t * 0.5), r)
      // Windfalls from the orchard trees, then acorns under the oak.
      if (s < 26) apple(details, mid(s) + side * (2 + r() * 4), y(s) + 0.13, -s, 0.75)
      else if (t > 0.8) details.rings(mid(s) + side * (1.6 + r() * 4), y(s), -s, [[0, 0.07], [0.1, 0.1], [0.12, 0.12], [0.2, 0.04]], 6, ['#c98a45', '#c98a45', '#6b4044'], r())
    }
    const top = climbed(area, start + step / 2)
    scatter(tools, 25 + 110 * top, leaves)
    grove(tools, [[-1, 7.6, 10.5, 5.2], [-1, 12, 22, 3], [1, 7.4, 9.5, 7]], (t, r, off) => {
      // Leave the view open to the east near the top.
      if (off > 0 && t > 0.45) return r() < 0.3 && t < 0.8 ? 'pine' : null
      if (r() > smooth((t - 0.12) / 0.3)) return 'apple'
      return r() < 0.62 ? 'pine' : 'maple'
    })
    canopy(tools, start < 0 ? 5 : 12, 18)
  },
  ends(parent, area, r) {
    hedge(parent, -6, r)
    greatOak(parent, 2.6, area.climb.height, area.length + 15, r)
  },
}

const water = { west: 6.3, east: 13.2, depth: 1.7 }
const river = {
  // The river runs down beside the road between cut banks, with a rocky bank to the west.
  land(area, off, s) {
    const y = rise(area, s)
    if (off > 6 && off < 13.6) return y - (off < water.west || off > water.east ? 0.25 : water.depth + 0.7)
    if (off > 0) return y + 0.8 * smooth((off - 14) / 9)
    return y + 2.8 * smooth((-off - 5.5) / 7) * Math.sin(Math.PI * climbed(area, s))
  },
  turf: off => (off > 6 && off <= 13.6 ? '#7a5561' : '#95983f'),
  bare: off => off > 5.7 && off < 13.8,
  stretch(tools) {
    const { area, start, step, r, m, details, mid, y, flat, turn, land } = tools
    steps(tools, 2.5)
    const wide = water.east - water.west + 0.7, middle = (water.east + water.west) / 2
    for (let s = start; s < start + step; s++) {
      const here = k => [mid(s) + middle + (k * wide) / 2, y(s) - water.depth, -s]
      const next = k => [mid(s + 1) + middle + (k * wide) / 2, y(s + 1) - water.depth, -s - 1]
      m.quad(here(-1), here(1), next(1), next(-1), '#2b8c9d')
      // White water over the steepest part.
      for (let i = 0; i < 4 + slope(area, s) * 60; i++) {
        const u = s + r(), off = water.west + 0.3 + r() * (water.east - water.west - 0.6)
        m.box(mid(u) + off, y(u) - water.depth + 0.03, -u, 0.05 + r() * 0.07, 0.012, 0.3 + r() * 0.9, choose(r, ['#69ccd2', '#b8e1ce', '#d8f3e4']), ...flat(u, turn(u)))
      }
      for (const [off, face] of [[water.west - 0.15, 1], [water.east + 0.25, -1]]) {
        const size = 0.42 + r() * 0.22, x = mid(s) + off + face * 0.1, low = y(s) - water.depth - 0.3
        m.rings(x, low, -s - 0.5, [[0, size * 1.5], [water.depth * 0.8, size * 1.15], [water.depth + 0.28 + r() * 0.12, size * 0.85]], 6,
          [choose(r, ['#775267', '#805568', '#93636a']), choose(r, ['#a18a76', '#939344', '#8c943f'])], r())
      }
      if (r() < 0.3) rock(details, mid(s) + water.west + 1.2 + r() * 4, y(s) - water.depth - 0.1, -s, 0.4 + r() * 0.35, r)
    }
    const t = climbed(area, start + step / 2)
    for (let i = 0; i < 9; i++) {
      const s = start + r() * step, off = -(5.4 + r() * 4)
      if (r() < 0.2 + 0.6 * t) rock(details, mid(s) + off, land(off, s), -s, 0.3 + r() * (0.4 + t * 0.5), r)
    }
    // Berry bushes, as on the run.
    for (let i = 0; i < 3 * t; i++) {
      const s = start + r() * step, off = -(5.3 + r() * 1.6), x = mid(s) + off, size = 0.4 + r() * 0.3
      details.rings(x, y(s), -s, [[0, size], [size * 0.61, size * 0.94], [size, size * 0.43]], 7, ['#315541', choose(r, ['#71872d', '#4d793d'])], s)
      for (let j = 0; j < 4; j++) details.tube(x + (r() - 0.5) * size, y(s) + size * 0.85, -s + size * 0.46, 0.085, 0.13, red, 6)
    }
    // The boar has come down this far. Its tracks point back up the hill.
    for (let s = Math.max(start, area.length * 0.45); s < start + step; s += 0.85)
      for (const toe of [-1, 1])
        m.rings(mid(s) + (Math.round(s / 0.85) % 2 ? 0.24 : -0.24) + toe * 0.08, y(s) + 0.035, -s, [[0, 0.06, 0.16], [0.008, 0.05, 0.14]], 6, '#88472d')
    scatter(tools, 60, t < 0.5 ? [gold, '#f8c132', '#ef9d12', cream] : [red, '#c31f32', '#e95c19', gold], 5.6)
    grove(tools, [[-1, 7.4, 10, 5], [-1, 12, 22, 3], [1, 15, 18, 5], [1, 19, 28, 3.4]], (t, r) =>
      r() > smooth((t - 0.3) / 0.4) ? (r() < 0.75 ? 'birch' : 'pine') : r() < 0.6 ? 'maple' : 'pine')
  },
  ends(parent, area, r) {
    // Birch Bridge, downstream.
    const middle = (water.east + water.west) / 2, bridge = group(parent, middle + passageCenter(area.length, -8), 0, 17)
    crossing(bridge, r)
    // Wooden steps climb the last bank to the broken rail at Boar Run.
    const m = new Cut(), s = area.length + 3, y = area.climb.height, high = 1.6
    for (let i = 0; i < 12; i++) m.box(0, y + 0.05 + (i + 0.5) * (high / 12), -s - (i + 0.5) / 3, 2.24, 0.22, 0.35, i % 2 ? '#be7846' : '#d59a58')
    m.box(-9.4, y + high / 2 - 0.5, -s - 16, 30, high + 1, 24, '#99a044')
    for (const side of [-1, 1]) {
      for (let i = 0; i < (side < 0 ? 9 : 3); i++) {
        const x = side * (1.36 + i * 1.8), z = -s - 4.1
        m.box(x, y + high + 0.49, z, 0.21, 1.08, 0.24, '#582e34')
        m.box(x, y + high + 1.04, z, 0.24, 0.084, 0.27, '#f5ba68')
        for (const h of [0.38, 0.84]) {
          if (i < (side < 0 ? 8 : 2)) m.box(x + side * 0.9, y + high + h, z, 1.8, 0.14, 0.13, '#95512f')
          if (!i) m.beam([x, y + high + h, z], [x - side * 0.46, y + high + h + side * 0.2, z], 0.114, '#95512f', 4)
        }
      }
      for (let i = 0; i < (side < 0 ? 22 : 7); i++)
        m.rings(side * (1.75 + i * 0.62), y - 0.1, -s - 3.8 - r() * 0.4, [[0, 0.72], [1.26, 0.54], [1.64 + r() * 0.12, 0.37]], 6, ['#8d5350', choose(r, ['#839443', '#9ba045'])], i)
      lantern(group(parent, 0, y + high, 0), side * 3.1, 1.53, -s - 4.3, 1, true)
    }
    m.mesh(parent)
    // Flecks of foam ride the current down to the bridge.
    const fleck = new Cut()
    fleck.box(0, 0, 0, 0.09, 0.02, 0.9, '#e4f7ea')
    const first = fleck.mesh(parent, 0, 0, 0, undefined, false)
    const foam = Array.from({ length: 34 }, (_, i) => {
      const mesh = i ? first.clone() : first
      if (i) {
        mesh.userData.shared = true
        parent.add(mesh)
      }
      return { mesh, off: water.west + 0.5 + r() * (water.east - water.west - 1), at: r() * 46, pace: 3.4 + r() * 1.8 }
    })
    let time = 0
    return (s, dt, reduce) => {
      if (!reduce) time += dt
      for (const o of foam) {
        // Keep the foam around the knight, always moving downstream.
        const down = o.at - time * o.pace, at = s - 23 + ((((down - s + 23) % 46) + 46) % 46)
        o.mesh.position.set(passageCenter(area.length, at) + o.off, rise(area, at) - water.depth + 0.05, -at)
      }
    }
  },
}

// The old carriers' road through the woods. It cuts across the hill, with a bank to the west.
const letters = [cream, '#fff2c2', '#efd9a4']
const post = {
  land(area, off, s) {
    const y = rise(area, s), t = climbed(area, s)
    if (off < 0) return y + (1.1 + 1.7 * Math.sin(Math.PI * t)) * smooth((-off - 5.5) / 5)
    return y - y * 0.85 * smooth((off - 6) / 14)
  },
  turf: (off, s, area) => (climbed(area, s) < 0.35 ? '#a27a3c' : off < -9 ? '#7f8638' : '#95983f'),
  bare: () => false,
  stretch(tools) {
    const { parent, area, start, step, r, m, details, mid, y, land } = tools
    steps(tools, 2.7)
    const t = climbed(area, start + step / 2)
    for (let i = 0; i < 6; i++) {
      const s = start + r() * step, off = (r() < 0.5 ? -1 : 1) * (5.3 + r() * 3)
      if (r() < 0.6) rock(details, mid(s) + off, land(off, s), -s, 0.25 + r() * 0.4, r)
    }
    // Letters that never got through, blown against the verge.
    for (let i = 0; i < 2 + t * 5; i++) {
      const s = start + r() * step, off = (r() < 0.5 ? -1 : 1) * (2.6 + r() * 3.4)
      m.box(mid(s) + off, y(s) + 0.07, -s, 0.36, 0.025, 0.25, choose(r, letters), (r() - 0.5) * 0.3, 0, r() * TAU)
    }
    // A mailbox at every other bend of the way, under its own ivy.
    if (start >= 8 && start < area.length - 8 && (start / step) % 2) {
      const side = (start / step) % 4 === 1 ? -1 : 1, s = start + 3, off = side * 4.9
      mailbox(parent, mid(s) + off, land(off, s), -s, r)
      creeper(details, [mid(s) + off, y(s), -s + 0.15], [mid(s) + off, y(s) + 1.5, -s + 0.4], r, 26)
    }
    scatter(tools, 80, t < 0.45 ? [red, '#c31f32', '#e95c19', gold] : leaves, 7)
    grove(tools, [[-1, 7.6, 10.5, 4.6], [-1, 12, 22, 2.8], [1, 7.6, 10, 6], [1, 13, 24, 3.4]], (t, r, off) => {
      // Gaps on the downhill side look out over the wood.
      if (off > 0 && t > 0.5 && r() < 0.55) return null
      return r() < 0.25 + t * 0.6 ? 'pine' : 'maple'
    })
    if (start > 30) canopy(tools, 9, 20)
  },
  ends(parent, area, r) {
    office(parent, passageCenter(area.length, area.length + 13, area.waves) - 4.5, area.climb.height, -area.length - 15, r)
    for (let i = 0; i < 4; i++) mailbox(parent, 2.4 + i * 1.7, area.climb.height, -area.length - 9.5 - (i % 2) * 0.6, r)
    // The paved road through Lantern Wood crosses the foot of the hill.
    const m = new Cut()
    m.box(0, 0.01, 11, 60, 0.05, 6, '#754747')
    for (let row = 0; row < 11; row++)
      for (let x = -20 - r(); x < 20; x += 0.9)
        m.box(x, 0.06, 8.4 + row * 0.52, 0.84, 0.05, 0.47, choose(r, ['#c08c77', '#ce9577', '#cd9380', '#b58171', '#ad7b70']), 0, 0, (r() - 0.5) * 0.06)
    m.mesh(parent, 0, 0, 0, undefined, false)
    for (const x of [-4, 4]) lantern(parent, x, 1.98, 7.9, 0.74, true)
  },
}

export const roadsides = { hill, river, post, flour, shelf, willow }
