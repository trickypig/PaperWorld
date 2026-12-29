import { Cut, TAU, choose, group, random } from '../../paper.js'
import { passageCenter, rise } from '../../passages.js'
import { tree } from '../../village.js'
import { sack } from '../../clearings/west/farm.js'
import { bucket, cable, pylon } from '../../clearings/west/oreCable.js'
import { mill } from '../../clearings/west/mill.js'
import { oldMill } from '../../clearings/windmillHill/mill.js'

const smooth = t => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u) }
const cliff = ['#8b7079', '#9b8084', '#ae9189', '#a48a86', '#947a80', '#b69a90']
// Where the track to the Old Quarry leaves the shelf, on the right.
const spur = 46
const drop = 8, wall = 6.5
// How far the shelf has narrowed from the open hill.
const narrow = s => smooth((s - 6) / 12)
const gap = s => 1 - smooth((Math.abs(s - spur) - 3.2) / 3)
const pylons = [12, 28, 44, 60, 76]
const line = { off: -6.4, height: 5.4 }

function boulder(m, x, y, z, size, r) {
  m.rings(x, y - size * 0.25, z, [[0, size * 1.1], [size * 0.7, size], [size * 1.3, size * 0.55, size * 0.65], [size * 1.45, size * 0.2]], 6, [choose(r, cliff), choose(r, cliff), choose(r, cliff)], r() * TAU)
}

export const shelf = {
  spur,
  // Rock on the right and a drop to the yard on the left. Both begin after the hill.
  land(area, off, s) {
    const y = rise(area, s)
    if (off < 0) return y - narrow(s) * (drop - 2.8 * smooth((s - area.length + 14) / 12)) * smooth((-off - 5.6) / 4.6)
      // The far side of the valley closes the view below the sky.
      + narrow(s) * (drop + 1.5) * smooth((-off - 25) / 19)
    const open = narrow(s) * smooth((area.length - 1 - s) / 11)
    return y + smooth((off - 5.6) / 3) * (open * wall * (1 - gap(s)) + gap(s) * 1.1 * smooth((off - 7) / 9))
  },
  turf: (off, s) => off < -5.6 && off > -13 && s > 8 ? '#93747a'
    : off > 5.9 && off < 10 && s > 8 && s < 90 && gap(s) < 0.6 ? '#a18588' : off < -13 ? '#7f8a3c' : '#95983f',
  bare: (off, s) => s > 10 && (off < -5.4 && off > -12.5 || off > 5.4 && off < 10.5),
  stretch({ parent, area, start, step, r, m, details, mid, y, land }) {
    for (let s = start; s < start + step; s += 0.8) {
      if (s > 8 && s < area.length + 6) {
        // Blocks along the broken edge and down the face below it.
        for (let i = 0; i < 4; i++) {
          const off = -5.7 - i * 1.25 - r() * 0.7, size = 0.42 + r() * 0.45
          m.box(mid(s) + off, land(off, s) - 0.1, -s, size * 1.5, size * 1.2, 0.95, choose(r, cliff), r() * 0.25, 0, r() * 0.4)
        }
        if (s < area.length - 4 && gap(s) < 0.55)
          for (let i = 0; i < 5; i++) {
            const off = 6 + i * 0.72, high = land(off, s)
            m.box(mid(s) + off + r() * 0.3, high - 0.35, -s, 1.1 + r() * 0.5, 1.5 + r() * 0.5, 0.9, choose(r, cliff), (r() - 0.5) * 0.16, 0, (r() - 0.5) * 0.4)
          }
      }
      // The cart road follows the same line far below.
      if (s > 14) m.box(mid(s) - 19, land(-19, s) + 0.04, -s, 2.8, 0.05, 0.9, choose(r, ['#ddac62', '#e0b26b', '#d6a45c']))
      if (r() < 0.4) details.sprig(mid(s) + 9 + r() * 6, land(12, s), -s, 0.4 + r() * 0.6, '#76832f')
    }
    // Fresh rockfalls lean against the wall, clear of the way through.
    if (start >= 16 && start < area.length - 16 && Math.abs(start + 4 - spur) > 6)
      for (let i = 0; i < 9; i++) {
        const s = start + 4 + (r() - 0.5) * 3.4, off = 4.9 + r() * 1.4
        boulder(details, mid(s) + off, y(s), -s, 0.2 + r() * 0.42, r)
      }
    if (spur >= start && spur < start + step) {
      // Rails to the quarry disappear under a slide.
      for (let off = 3.4; off < 17; off += 0.75) {
        const h = land(off, spur) + 0.07
        details.box(mid(spur) + off, h, -spur, 0.24, 0.09, 1.7, choose(r, ['#6b3b31', '#7a4635']))
        for (const side of [-0.5, 0.5]) details.box(mid(spur) + off, h + 0.09, -spur + side, 0.78, 0.08, 0.07, '#4a3a48', 0.05)
      }
      for (let i = 0; i < 26; i++) {
        const off = 7.6 + r() * 3.4, s = spur + (r() - 0.5) * 6.4
        boulder(details, mid(s) + off, land(off, s) + r() * 0.5, -s, 0.45 + r() * 0.75, r)
      }
    }
    for (const s of pylons) if (s >= start && s < start + step)
      pylon(parent, mid(s) + line.off, land(line.off, s), -s, y(s) + line.height - land(line.off, s))
    for (let i = 0; i < 3; i++) {
      const off = 13 + r() * 14, s = start + r() * step
      if (gap(s) < 0.3) tree(parent, mid(s) + off, -s, r, 0.7 + r() * 0.5, true).position.y = land(off, s)
      const below = -23 - r() * 14
      tree(parent, mid(s) + below, -s, r, 0.8 + r() * 0.45, r() < 0.4).position.y = land(below, s)
    }
  },
  ends(parent, area, r) {
    const { length } = area
    // The windmill stands behind the first end, and the mill's loading window ahead of the second.
    const old = oldMill(parent, r)
    old.root.position.set(5.5, 0, 14)
    old.root.rotation.y = Math.PI
    const buildings = group(parent, passageCenter(length, length) - 1, rise(area, length) - 5.05, -length + 3.8)
    mill(buildings, random(927))
    const deck = new Cut(), x = passageCenter(length, length), high = rise(area, length)
    for (let i = 0; i < 9; i++) deck.box(x, high + 0.07, -length - 3 - i * 0.62, 3.6, 0.16, 0.58, choose(r, ['#c98a52', '#bd7c48', '#d79a5e']))
    for (const side of [-1, 1]) sack(deck, x + side * 2.5, high, -length - 6.4)
    deck.mesh(parent)
    const m = new Cut()
    const at = cable(m, [...pylons, length + 7].map(s => [passageCenter(length, s) + line.off, rise(area, s) + line.height, -s]), 0.3)
    m.mesh(parent)
    const buckets = Array.from({ length: 5 }, () => bucket(parent, r))
    // Pebbles still trickle down the slide.
    const pebble = new Cut()
    boulder(pebble, 0, 0, 0, 0.12, r)
    const pebbles = [0, 1, 2].map(() => pebble.mesh(parent))
    // Hazy hills at the limit of sight close the valley below the painted sky.
    const bank = new Cut()
    for (let i = 0; i < 14; i++) {
      const high = 17 + 1.6 * Math.sin(i * 2.1)
      bank.rings(-10.5 - i * 5.5, -20, 0, [[0, 6, 0.4], [high * 0.86, 5, 0.4], [high * 0.96, 3, 0.3], [high, 1, 0.1]], 10, '#b96972')
    }
    const mist = [-1, 1].map(ahead => ({ ahead, mesh: bank.mesh(parent, 0, 0, 0, undefined, false) }))
    let time = 0
    return (s, dt, reduce) => {
      if (!reduce) time += dt
      for (const { ahead, mesh } of mist) {
        const at = s + ahead * 46
        mesh.position.set(passageCenter(length, at), rise(area, s + ahead * 20) + 0.6, -at)
      }
      old.sails.rotation.z = 0.5 - time * 0.22
      buckets.forEach((o, i) => {
        o.position.set(...at((time * 0.014 + i / 5) % 1))
        o.rotation.set(0.06 * Math.sin(time * 1.4 + i), Math.PI / 2, 0)
      })
      pebbles.forEach((o, i) => {
        const t = (time * 0.45 + i / 3) % 1, off = 8.2 - t * 2.8, at = spur + (i - 1) * 1.6
        o.position.set(passageCenter(length, at) + off, rise(area, at) + 1.9 * (1 - t) + 0.5 * Math.abs(Math.sin(t * 9)) * (1 - t), -at)
        o.scale.setScalar(Math.min(1, (1 - t) * 6))
      })
    }
  },
}
