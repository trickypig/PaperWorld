import { Cut, TAU, choose, cream, gold, group, random, red, shadow } from '../../paper.js'
import { lantern, tree } from '../../village.js'
import { trailDistance } from '../trail.js'
import { jammed, lamps, land, mailboxes, office as site, tables, trails } from './layout.js'
import { flap, period, straining } from './mail.js'
import { mailbox } from './mailbox.js'
import { creeper, office } from './office.js'

const grass = ['#517534', '#718b34', '#b9a53a', '#df8826', '#9c9d31'], fallen = [red, '#c31f32', '#e95c19', gold, '#f0ab3e']
const envelopes = [cream, '#fff2c2', '#efd9a4', '#f3c9a0']

function ground(parent, r) {
  const m = new Cut(), step = 1.5, point = (x, s) => [x, land(x, s), -s]
  for (let x = -36; x < 36; x += step)
    for (let s = -21; s < 39; s += step) {
      const river = x < -12 && x > -21.5
      m.quad(point(x, s), point(x + step, s), point(x + step, s + step), point(x, s + step),
        river ? choose(r, ['#7a5561', '#805568']) : choose(r, ['#95983f', '#90943d', '#9a9b43']))
    }
  m.box(-17, -3.1, -9, 5.2, 0.12, 62, '#2b8c9d')
  for (let i = 0; i < 70; i++) m.box(-19 + r() * 4, -3.02, 10 - r() * 34, 0.06, 0.012, 0.4 + r() * 1.2, choose(r, ['#69ccd2', '#b8e1ce']))
  for (const line of trails)
    for (let i = 1; i < line.length; i++) {
      const [ax, as] = line[i - 1], [bx, bs] = line[i], length = Math.hypot(bx - ax, bs - as)
      for (let d = 0; d < length; d += 0.3) {
        const t = d / length, x = ax + (bx - ax) * t + (r() - 0.5) * 1.1, s = as + (bs - as) * t + (r() - 0.5) * 1.1
        if (x > -12.4) m.tube(x, land(x, s) + 0.008, -s, 0.3 + r() * 0.3, 0.008 + r() * 0.014, choose(r, ['#c8954f', '#d3a45c', '#dcb26a', '#bf8c49']), 7)
      }
    }
  // Log steps where the Post Road starts down.
  for (let i = 0; i < 9; i++) {
    const s = -1.7 - i * 0.95, x = 5 - Math.max(0, i - 2) * 0.17
    m.box(x, land(x, s) + 0.06, -s, 2.5 + r() * 0.3, 0.17, 0.26, choose(r, ['#94633f', '#a16f45', '#87593b']), 0, 0, (r() - 0.5) * 0.1)
  }
  for (let i = 0; i < 2600; i++) {
    const x = -13 + r() * 31, s = -9 + r() * 27, y = land(x, s), worn = trailDistance(trails, x, s) < 0.95
    if (Math.abs(x - site.x) < site.wide + 0.2 && s > 11.2) continue
    if (worn || r() < 0.22) {
      if (r() > (worn ? 0.12 : 0.6)) continue
      const a = r() * TAU, d = 0.13 + r() * 0.15
      m.blade([x, y + 0.04, -s], [x + Math.sin(a) * d, y + 0.07, -s + Math.cos(a) * d], d * 0.42, choose(r, fallen), [0, 0, 0], [0, 1, 0])
      continue
    }
    const h = 0.13 + r() * 0.36, color = choose(r, grass)
    for (const k of [-1, 0, 1]) m.blade([x, y, -s], [x + k * h * 0.7, y + h * (1 - r() * 0.3), -s + r() * 0.1], 0.06, color)
    if (r() < 0.07) m.tube(x, y + h * 0.8, -s, 0.1, 0.09, choose(r, [cream, gold, '#fb6436']), 5, 0.05)
  }
  m.mesh(parent, 0, 0, 0, undefined, false)
}

// The far end of the trunk that crosses the river from Boar Run.
function trunk(parent, r) {
  const m = new Cut(), z = -7.5, bark = '#5a303c'
  m.beam([-24, -1, z], [-12.2, -0.95, z], 1.04, bark, 10, 1.12)
  for (let j = -3; j <= 3; j++) m.box(-17.6, 0.07 - j * j * 0.026, z + j * 0.295, 11, 0.15, 0.36, j % 2 ? '#95512f' : '#b46c36', 0, j * 0.165)
  // Its roots still hold a disc of earth on both sides of the path.
  for (const side of [-1, 1])
    for (let i = 0; i < 6; i++) {
      const a = 0.35 + i * 0.27, d = 1.5 + r() * 0.9
      m.beam([-12.3, -0.3, z + side * 0.8], [-12.1 + (r() - 0.5) * 0.8, Math.sin(a) * d - 0.3, z + side * (0.9 + Math.cos(a) * d)], 0.2, bark, 6, 0.04)
    }
  m.mesh(parent)
}

// A sorting table with pigeonholes along the back, lost under ivy.
function table(parent, [x, s, turn], r) {
  const g = group(parent, x, 0, -s), m = new Cut(), oak = ['#94633f', '#a16f45', '#87593b']
  g.rotation.y = turn
  for (const u of [-1.15, 1.15]) for (const v of [-0.36, 0.36]) m.box(u, 0.42, v, 0.14, 0.9, 0.14, '#6b3b31')
  for (let i = 0; i < 4; i++) m.box(0, 0.9 + r() * 0.03, -0.42 + i * 0.28, 2.7, 0.1, 0.26, choose(r, oak), (r() - 0.5) * 0.03)
  for (let j = 0; j < 3; j++) m.box(0, 1.06 + j * 0.38, -0.44, 2.5, 0.06, 0.4, oak[1])
  for (let i = 0; i < 6; i++) m.box(-1.22 + i * 0.488, 1.42, -0.44, 0.06, 0.8, 0.4, oak[0])
  m.box(0, 1.42, -0.63, 2.5, 0.8, 0.04, '#54303a')
  for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++)
    for (let k = 0; k < 3 * r(); k++) m.box(-0.98 + i * 0.488, 1.13 + j * 0.38 + k * 0.05, -0.36, 0.32, 0.03, 0.3, choose(r, envelopes), (r() - 0.5) * 0.2)
  for (let i = 0; i < 9; i++) m.box((r() - 0.5) * 2.2, 0.98 + r() * 0.05, r() * 0.5 - 0.1, 0.36, 0.03, 0.26, choose(r, envelopes), 0, 0, r() * TAU)
  // A tied parcel, and ivy over one end.
  m.box(0.7, 1.12, 0.2, 0.5, 0.3, 0.38, '#b98852', 0, 0, 0.3)
  m.box(0.7, 1.12, 0.2, 0.07, 0.32, 0.4, red, 0, 0, 0.3)
  creeper(m, [-1.3, 0, 0.45], [-0.7, 1.85, -0.4], r, 48)
  creeper(m, [-1.2, 1.8, -0.35], [1, 1.86, -0.35], r, 34)
  m.mesh(g)
  shadow(g, 0, 0, 3.4, 1.9)
}

// Envelopes pegged along a sagging line.
function washing(parent, a, b, count, r) {
  const m = new Cut(), at = t => [0, 1, 2].map(k => a[k] + (b[k] - a[k]) * t - (k === 1 ? Math.sin(Math.PI * t) * 1.1 : 0))
  for (let i = 0; i < 14; i++) m.beam(at(i / 14), at((i + 1) / 14), 0.025, '#5b312d', 4)
  m.mesh(parent)
  return Array.from({ length: count }, (_, i) => {
    const [x, y, z] = at((i + 0.6) / (count + 0.2)), pivot = group(parent, x, y, z), sheet = new Cut(), tone = choose(r, envelopes)
    sheet.box(0, -0.3, 0, 0.72, 0.5, 0.03, tone)
    sheet.triangle([-0.36, -0.05, 0.022], [0.36, -0.05, 0.022], [0, -0.36, 0.04], '#e0a75c')
    if (r() < 0.5) sheet.beam([0, -0.33, 0.02], [0, -0.33, 0.06], 0.07, '#2590a0', 7)
    sheet.box(0, 0, 0, 0.07, 0.17, 0.08, '#94633f')
    sheet.mesh(pivot)
    return { pivot, x, spin: r() * 6 }
  })
}

function woods(parent, r) {
  const stand = (x, s, size, pine) => { tree(parent, x, -s, r, size, pine).position.y = land(x, s) - 0.1 }
  for (let i = 0; i < 15; i++) stand(-26 + i * 3.7 + r(), 18.6 + r() * 2.4, 0.95 + r() * 0.4, i % 3 !== 1)
  for (let i = 0; i < 15; i++) stand(-27 + i * 3.9, 24 + r() * 3, 1.3 + r() * 0.5, true)
  for (let i = 0; i < 16; i++) stand(-30 + i * 4, 30 + r() * 4, 1.6 + r() * 0.5, true)
  for (const side of [-1, 1])
    for (let i = 0; i < 8; i++) stand(side > 0 ? 15.6 + r() * 3 : -23.5 - r() * 3, -3 + i * 2.8, 0.9 + r() * 0.4, i % 3 !== 0)
  for (let i = 0; i < 9; i++) stand(20.5 + r() * 7, -4 + i * 3, 1.3 + r() * 0.4, true)
  for (const [x, s, size, pine] of [[1.1, 16, 0.95, false], [14.2, 14.8, 1, false], [-12.4, 12.8, 0.8, true], [-11.8, -4.6, 0.8, true], [12.8, -4.4, 0.75, true]])
    stand(x, s, size, pine)
  // Rocks and bushes along the edge of the clearing.
  const m = new Cut()
  for (let i = 0; i < 46; i++) {
    const t = i / 45, x = -10.5 + t * 23, s = (x < 5 ? -0.75 : 0.1) - r() * 0.8 - (x < -6 ? -1 : 0), size = 0.28 + r() * 0.3
    if (Math.abs(x - 5) < 1.9) continue
    if (r() < 0.45) m.rings(x, land(x, s) - 0.1, -s, [[0, size * 1.15], [size * 0.6, size], [size * 1.15, size * 0.5]], 7, choose(r, ['#9b8580', '#a48a80', '#b69a86']), r())
    else m.rings(x, land(x, s) - 0.1, -s, [[0, size], [size * 0.7, size * 1.2], [size * 1.4, size * 0.5]], 7, ['#3f5a33', choose(r, ['#526f38', '#6c843d', '#c2622b'])], r())
  }
  m.mesh(parent)
}

export function postScenery(parent) {
  const r = random(1926)
  ground(parent, r)
  trunk(parent, r)
  woods(parent, r)
  const sign = office(parent, site.x, 0, -site.s, r)
  for (const at of tables) table(parent, at, r)
  for (const [x, s] of lamps) {
    lantern(parent, x, 1.6, -s, 0.9, true)
    shadow(parent, x, -s, 0.9)
  }
  const line = [
    ...washing(parent, [-1.6, 4.1, -12.6], [14, 4.4, -14.6], 11, r),
    ...washing(parent, [1.1, 5.4, -15.8], [14.4, 5.4, -14.9], 8, r),
  ]
  const boxes = mailboxes.map(([x, s], n) => mailbox(parent, x, 0, -s, r, n === jammed))
  const { door, letter, wax } = boxes[jammed]
  // Leaves show where the gust has got to.
  const leaves = Array.from({ length: 30 }, () => {
    const m = new Cut()
    m.blade([0, -0.12, 0], [0, 0.14, 0], 0.08, choose(r, fallen))
    return { mesh: m.mesh(parent, 0, 0, 0, undefined, false), lag: r() * 1.5, s: 1.5 + r() * 12.5, y: 0.3 + r() * 1.8, spin: r() * 6 }
  })
  return (s, dt, x, reduce, { mail }, p) => {
    if (!mail) return
    const { time, knock, opened } = mail, open = !!p.flags.postbox
    boxes.forEach((box, n) => {
      const age = knock?.n === n ? time - knock.time : 9
      const ring = age < 0.5 ? Math.sin(age * 55) * 0.16 * (1 - age * 2) : 0
      if (n !== jammed) box.door.rotation.x = 1.9 * flap(time, n) + Math.abs(ring)
      box.root.position.x = mailboxes[n][0] + ring * 0.25
    })
    const age = opened === null ? 9 : time - opened
    door.rotation.x = open ? 2.1 * Math.min(1, age * 5) + (age < 1.2 ? Math.sin(age * 16) * 0.3 * (1.2 - age) : 0)
      : straining(time) ? 0.08 + 0.06 * Math.sin(time * 42) : 0
    wax.visible = !open
    letter.visible = !p.flags.smithFold
    const gust = time % period, sway = reduce ? 0 : 1
    for (const { pivot, x, spin } of line) {
      const t = gust - 1.1 - (x + 2) * 0.11, push = t > 0 ? Math.exp(-t * 1.1) * Math.min(1, t * 4) : 0
      pivot.rotation.z = sway * (0.05 * Math.sin(time * 1.6 + spin) + push * (0.75 + 0.18 * Math.sin(t * 13)))
      pivot.rotation.x = sway * (0.09 * Math.sin(time * 1.3 + spin) + push * 0.35 * Math.sin(t * 9 + spin))
    }
    sign.rotation.z = sway * 0.035 * Math.sin(time * 1.4)
    for (const { mesh, lag, s, y, spin } of leaves) {
      const t = gust - 0.1 - lag, u = t * 7.7 - 9
      mesh.visible = !reduce && t > 0 && u < 17
      if (!mesh.visible) continue
      mesh.position.set(u, y + 0.35 * Math.sin(t * 5 + spin), -s - 0.5 * Math.sin(t * 3 + spin))
      mesh.rotation.set(t * 7 + spin, t * 5, t * 6)
    }
  }
}
