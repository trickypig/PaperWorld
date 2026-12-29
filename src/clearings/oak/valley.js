import { Cut, TAU, choose, cream, gold, group, red } from '../../paper.js'
import { makeEnemy } from '../../looks/index.js'
import { tuning } from '../../tuning.js'
import { crossing } from '../birch/crossing.js'
import { trailDistance } from '../trail.js'
import { brow, drop, land, trailAt } from './layout.js'

// What the knight sees from the platform. None of it can be reached from here.
export const run = { from: { x: 20, s: 36 }, to: { x: 31, s: 34 } }
export const post = { x: 37.5, s: 43 }
export const bridge = { x: 30, s: 17.5, turn: 0.32 }
const river = [[27, -40], [27.5, -8], [28.2, 8], [30, 17.5], [34.5, 28], [44, 36], [60, 50], [76, 80]]
const road = [[9, -40], [19, -12], [22, 3], [23, 11.5], [26, 16.2], [34, 18.8], [46, 24], [80, 32], [135, 52]]
const postPath = [[32, 34], [35.6, 40]]
const boarTrack = [[[18.4, 36.3], [32.8, 33.7]]]

// Grid lines close together over the hill, and further apart toward the horizon.
function lines(from, to, near, far) {
  const all = []
  for (let v = from; v < to; v += v > near && v < far ? 0.8 : 3) all.push(v)
  return [...all, to]
}

export function terrain(parent, r) {
  const m = new Cut(), xs = lines(-46, 110, -19, 21), ss = lines(-24, 125, -9, 23)
  const spots = xs.map((x, i) => ss.map((s, j) => {
    const fine = x > -19 && x < 21 && s > -9 && s < 23, jitter = fine ? 0.34 : 1.3
    const u = i && i < xs.length - 1 ? x + (r() - 0.5) * jitter : x, v = j && j < ss.length - 1 ? s + (r() - 0.5) * jitter : s
    return [u, land(u, v), -v]
  }))
  const face = (a, b, c) => {
    const low = Math.min(a[1], b[1], c[1]), high = Math.max(a[1], b[1], c[1])
    const area = Math.abs((b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2]))
    const steep = (high - low) / Math.sqrt(Math.max(area, 0.01))
    const color = steep > 0.95 ? choose(r, ['#8d6259', '#a0705d', '#7c5555', '#96685a'])
      : low > -0.05 ? choose(r, ['#9a9a43', '#96973f', '#9f9d46'])
      : steep > 0.3 ? choose(r, ['#8a8c3d', '#7f8439', '#938c40'])
      : choose(r, ['#75853c', '#7d8a3e', '#6d7f3b', '#838c42'])
    m.triangle(a, b, c, color)
  }
  for (let i = 0; i < xs.length - 1; i++)
    for (let j = 0; j < ss.length - 1; j++) {
      const a = spots[i][j], b = spots[i + 1][j], c = spots[i + 1][j + 1], d = spots[i][j + 1]
      if ((i + j) % 2) { face(a, b, c); face(c, d, a) } else { face(a, b, d); face(b, c, d) }
    }
  m.mesh(parent, 0, 0, 0, undefined, false)
}

function ribbon(m, line, half, y, color) {
  for (let i = 1; i < line.length; i++) {
    const [ax, as] = line[i - 1], [bx, bs] = line[i], l = Math.hypot(bx - ax, bs - as)
    const ux = (-(bs - as) / l) * half, us = ((bx - ax) / l) * half
    m.quad([ax - ux, y, -as + us], [bx - ux, y, -bs + us], [bx + ux, y, -bs - us], [ax + ux, y, -as - us], color)
    m.tube(bx, y - 0.01, -bs, half, 0.01, color, 14)
  }
}

function paths(parent, r) {
  const m = new Cut()
  ribbon(m, river, 4.3, 0.42, '#c9a765')
  ribbon(m, river, 3.5, 0.47, '#2f9fae')
  for (let i = 0; i < 220; i++) {
    const k = 1 + Math.floor(r() * (river.length - 1)), t = r(), [ax, as] = river[k - 1], [bx, bs] = river[k]
    const turn = Math.atan2(bs - as, bx - ax)
    m.box(ax + (bx - ax) * t + (r() - 0.5) * 5, 0.5, -(as + (bs - as) * t) + (r() - 0.5) * 2, 0.5 + r() * 1.6, 0.012, 0.1,
      choose(r, ['#69ccd2', '#b8e1ce', '#1e8799']), 0, 0, turn)
  }
  ribbon(m, road.slice(0, 5), 1.3, 0.44, '#dcb174')
  ribbon(m, road.slice(5), 1.3, 0.54, '#dcb174')
  ribbon(m, postPath, 0.6, 0.43, '#b98a50')
  // Ground worn bare by the same charge, over and over.
  ribbon(m, boarTrack[0], 1.25, 0.41, '#a5713f')
  for (let i = 0; i < 90; i++) {
    const t = r(), side = r() < 0.5 ? -1 : 1
    m.box(18.8 + t * 13.6, 0.44, -36.2 + t * 2.46 + side * (0.2 + r() * 0.7), 0.3 + r() * 0.5, 0.02, 0.14, choose(r, ['#7d5033', '#8d5c39', '#c08a50']), 0, 0, -0.18)
  }
  m.mesh(parent, 0, 0, 0, undefined, false)
}

// Trees far from the platform have fewer folds.
function pine(m, x, y, z, size, r, far) {
  if (!far) m.tube(x, y, z, 0.24 * size, 1.4 * size, '#5b312d', 6)
  for (let j = 0; j < 3; j++)
    m.tube(x, y + (0.8 + j * 1.3) * size, z, (1.65 - j * 0.38) * size, 2.4 * size, ['#1b444a', '#275857', choose(r, ['#397269', '#32655c'])][j], far ? 5 : 7, 0.02)
}
const autumn = [['#89152e', '#c31f32', '#d8343a'], ['#a8482a', '#cf6b2c', '#e4953a'], ['#a86a21', '#dd9a2c', '#f0bd4a'], ['#5d6b32', '#83903d', '#a3a849']]
function roundTree(m, x, y, z, size, r, far) {
  const lumps = far ? 3 : 4, sides = far ? 5 : 7
  const colors = r() < 0.62 ? autumn[0] : choose(r, autumn)
  m.beam([x, y, z], [x, y + 2.2 * size, z], 0.26 * size, '#54303a', far ? 4 : 6, 0.18 * size)
  for (let i = 0; i < lumps; i++) {
    const a = i * 2.1 + r(), d = i ? 0.95 * size : 0, h = (i ? 1.9 : 2.5) * size
    m.rings(x + Math.sin(a) * d, y + h, z + Math.cos(a) * d, [[0, 0.75 * size], [0.7 * size, 1.25 * size], [1.6 * size, 0.85 * size], [2.05 * size, 0.2 * size]], sides, colors, r())
  }
}

function woods(parent, r) {
  const m = new Cut(), hill = [[...brow, brow[0]]]
  for (let i = 0; i < 3400; i++) {
    const far = i > 900
    const x = far ? 4 + r() * 100 : -34 + r() * 88, s = far ? -14 + r() * 132 : -12 + r() * 62
    if (far && x < 54 && s < 50) continue
    const y = land(x, s)
    if (y > -4.6 || trailDistance(hill, x, s) < 6.4) continue
    if (trailAt(x, s) < 2.3 || trailDistance([river], x, s) < 5.8 || trailDistance([road, postPath], x, s) < 3) continue
    if (trailDistance(boarTrack, x, s) < 3.4 || Math.hypot(x - bridge.x, s - bridge.s) < 7.5) continue
    const roof = Math.hypot(x - post.x, s - post.s)
    if (roof < 5.2) continue
    // Keep what stands between the platform and each landmark low.
    const across = Math.abs((x - 7.5) * (post.s - 12) - (s - 12) * (post.x - 7.5)) / Math.hypot(post.x - 7.5, post.s - 12)
    const before = s < post.s && x < post.x && across < 5
    const south = s < 34 && s > 17 && x > 9 && x < 34
    if ((before || south) && r() < 0.6) continue
    const distant = Math.hypot(x - 7, s - 12) > 46
    const size = (before || south ? 0.42 : 0.75) + r() * 0.42
    if (r() < 0.45) pine(m, x, y - 0.1, -s, size, r, distant)
    else roundTree(m, x, y - 0.1, -s, size, r, distant)
  }
  m.mesh(parent, 0, 0, 0, undefined, false)
}

// The Old Post. Its red roof pokes out of the leaves.
function postOffice(parent, r) {
  const g = group(parent, post.x, -drop, -post.s), m = new Cut(), w = 2.7, d = 2.2, h = 3.5
  g.rotation.y = -0.75
  g.scale.setScalar(1.3)
  m.box(0, 0.35, 0, w * 2 + 0.3, 0.9, d * 2 + 0.3, '#806a6c')
  m.box(0, h / 2, 0, w * 2, h, d * 2, '#ecbf8d')
  for (const x of [-w, -0.9, 0.9, w]) for (const z of [-d, d]) m.box(x, h / 2, z, 0.2, h, 0.2, '#5b312d')
  m.box(0, h - 0.05, 0, w * 2 + 0.2, 0.2, d * 2 + 0.2, '#5b312d')
  for (const side of [-1, 1]) {
    m.triangle([side * w, h, d], [side * w, h, -d], [side * w, h + 2.4, 0], '#ecbf8d')
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 10; i++)
        m.box(-w - 0.4 + ((i + 0.5) * (w * 2 + 0.8)) / 10, h + 2.5 - j * 0.46, side * (0.2 + j * 0.45), (w * 2 + 0.8) / 10 - 0.03, 0.12, 0.66,
          choose(r, [red, '#d42d2b', '#cf2a37', '#a81533']), 0, side * 0.79)
    m.box(side * 1.8, 1.9, d + 0.08, 0.8, 1, 0.1, '#4d3344')
  }
  m.box(0, h + 2.66, 0, w * 2 + 0.95, 0.18, 0.24, '#7c1a30')
  m.box(-1.5, h + 2.4, -0.8, 0.62, 2, 0.62, '#8d6a6a')
  m.box(-1.5, h + 3.45, -0.8, 0.8, 0.2, 0.8, '#5b4550')
  m.box(0, 1.1, d + 0.09, 1.1, 2.2, 0.14, '#5b312d')
  // A big folded envelope hangs over the door, a little crooked.
  m.box(0, 3.05, d + 0.4, 1.7, 1.1, 0.12, cream, 0.12)
  m.triangle([-0.86, 3.5, d + 0.48], [0.78, 3.68, d + 0.48], [0.02, 2.95, d + 0.5], '#df9b41')
  m.beam([0.02, 3, d + 0.46], [0.02, 3, d + 0.58], 0.17, red, 8)
  // Leaning mailboxes out front.
  for (let i = 0; i < 6; i++) {
    const x = -2.6 + i * 1.05, z = d + 2 + (i % 2) * 0.5, lean = (r() - 0.5) * 0.5
    m.box(x, 0.5, z, 0.12, 1, 0.12, '#5b312d', lean)
    m.box(x - lean, 1.15, z, 0.5, 0.42, 0.7, i % 3 ? red : '#2590a0', lean)
  }
  m.mesh(g, 0, 0, 0, undefined, false)
}

function boarRun(parent, r) {
  const m = new Cut(), { from, to } = run
  // The hollow stump at one end, the broken rail at the other.
  const x = to.x + 3, z = -to.s + 0.1
  m.rings(x, 0, z, [[0, 1.35], [0.5, 1.05], [1.7, 0.98]], 10, ['#54303a', '#6b4044'])
  m.tube(x, 1.7, z, 0.98, 0.04, '#d9a56c', 10)
  m.tube(x, 1.74, z, 0.62, 0.03, '#2b1726', 10)
  m.rings(x - 0.92, 0.25, z, [[0, 0.2, 0.42], [0.8, 0.2, 0.36], [1.1, 0.1, 0.16]], 8, '#2b1726')
  for (let i = 0; i < 6; i++) {
    const u = from.x - 3.4 + i * 0.35, v = -from.s - 3 + i * 1.3
    if (i === 2) continue
    m.box(u, 0.6, v, 0.18, 1.2, 0.18, '#6b3b31', i === 3 ? 0.6 : 0)
    if (i !== 1 && i < 5) m.beam([u, 0.9, v], [u + 0.35, 0.9, v + 1.3], 0.08, '#9b5f3c', 4)
  }
  m.mesh(parent)

  const beast = makeEnemy(parent, 'boar', 1.6), { windup, rest, chargeSpeed } = tuning.enemies.boar
  // Seen from this far off, the boar needs a little help to stand out.
  beast.root.scale.multiplyScalar(1.45)
  beast.ring.visible = false
  const puffs = Array.from({ length: 9 }, () => {
    const p = new Cut()
    p.rings(0, 0, 0, [[0, 0.3], [0.3, 0.52], [0.66, 0.2]], 7, ['#d8ac76', '#eccb98'], r())
    return { mesh: p.mesh(parent, 0, 0, 0, undefined, false), age: 9 }
  })
  const span = Math.hypot(to.x - from.x, to.s - from.s)
  const f = { type: 'boar', x: from.x, s: from.s, walked: 0, wind: 0, flash: 0, charge: null }
  let there = true, phase = 'rest', left = 1, along = 0, next = 0, turn = Math.PI / 2, time = 0
  return {
    get x() { return f.x },
    update(dt, reduce) {
      time += dt
      const dir = there ? 1 : -1, ux = ((to.x - from.x) / span) * dir, us = ((to.s - from.s) / span) * dir
      if (!reduce) {
        if (phase === 'rest' && (left -= dt) <= 0) [phase, left] = ['wind', windup * 1.6]
        else if (phase === 'wind') {
          f.charge = { x: ux, s: us, rest: 0 }
          f.wind = Math.max(0.001, Math.min(windup, left -= dt))
          if (left <= 0) [phase, f.wind] = ['charge', 0]
        } else if (phase === 'charge') {
          const pace = Math.min(chargeSpeed * 0.8, 2 + 5 * (span - along), 3 + along * 6) * dt
          along = Math.min(span, along + pace)
          f.walked += pace
          if ((next -= dt) < 0) {
            next = 0.09
            const puff = puffs.reduce((a, b) => (a.age > b.age ? a : b))
            puff.age = 0
            puff.mesh.position.set(f.x - ux * 1.1, 0.4, -f.s + (r() - 0.5) * 0.8)
          }
          if (span - along < 0.02) {
            // Turn around and do it all again.
            ;[phase, left, along, there] = ['rest', rest + 0.9, 0, !there]
            f.charge = null
          }
        }
      }
      const base = there ? from : to, end = there ? to : from
      f.x = base.x + ((end.x - base.x) * along) / span
      f.s = base.s + ((end.s - base.s) * along) / span
      const gap = Math.atan2(there ? to.x - from.x : from.x - to.x, there ? from.s - to.s : to.s - from.s) - turn
      turn += Math.atan2(Math.sin(gap), Math.cos(gap)) * (reduce ? 1 : 1 - Math.exp(-dt * 4))
      beast.root.position.set(f.x, 0.42, -f.s)
      beast.root.rotation.y = turn
      beast.walk(f, dt, time, reduce)
      for (const puff of puffs) {
        puff.age += dt
        const t = puff.age / 0.8
        puff.mesh.visible = t < 1
        puff.mesh.scale.setScalar(0.5 + t)
        puff.mesh.position.y = 0.3 + t * 0.9
      }
    },
  }
}

// Birch Bridge, built from the same pieces as the real one.
function whiteBridge(parent, r) {
  const g = group(parent, bridge.x, 0.72, -bridge.s), b = new Cut()
  g.rotation.y = bridge.turn
  const span = group(g, 0, 0, 9)
  crossing(span, r)
  for (const [x, z, h] of [[-6.4, -3.6, 4.6], [-7.6, -6, 5.2], [6.2, -4.6, 4.8], [-6.6, 5, 4.2], [7, 4.4, 5]]) {
    b.tube(x, -0.6, z, 0.22, h, '#fff2cb', 7, 0.12)
    for (let i = 0; i < 6; i++) b.box(x + (r() - 0.5) * 0.2, i * h * 0.13, z + 0.19, 0.2, 0.07, 0.05, '#513746')
    for (let i = 0; i < 6; i++)
      b.rings(x + Math.sin(i * 2.4) * 0.75, h - 1.7 + i * 0.3, z + Math.cos(i * 2.4) * 0.75, [[0, 0.5], [0.5, 0.95], [1.25, 0.28]], 7, ['#db7722', choose(r, ['#ef9d12', '#f8c132'])], r())
  }
  b.mesh(g, 0, 0, 0, undefined, false)
}

export function valley(parent, r) {
  const floor = group(parent, 0, -drop, 0)
  terrain(parent, r)
  paths(floor, r)
  woods(parent, r)
  postOffice(parent, r)
  whiteBridge(floor, r)
  return boarRun(floor, r)
}
