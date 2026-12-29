import { Cut, TAU, choose, gold, group, red, shadow } from '../../paper.js'
import { lantern, maple } from '../../village.js'
import { bough, deck, nest, platform, stairs, swing, trunk } from './layout.js'

const bark = '#54303a', ridge = '#6b4044', hollow = '#2b1726'
const planks = ['#bd7140', '#ca8550', '#a8653f', '#d18c56'], timber = '#5b312d'
const foliage = ['#a8482a', '#cf6b2c', '#e4953a']
const leaves = ['#e8892f', '#d2612b', '#f0ab3e', '#c24a2b', '#f6bd4c']
const at = (angle, d, y) => [trunk.x - d * Math.cos(angle), y, -trunk.s + d * Math.sin(angle)]

// A limb through several points, tapering as it goes.
function limb(m, points, from, to, color = bark) {
  const n = points.length - 1
  for (let i = 0; i < n; i++)
    m.beam(points[i], points[i + 1], from + ((to - from) * i) / n, color, 8, from + ((to - from) * (i + 1)) / n)
}

function wood(parent, r) {
  const m = new Cut(), { x, s } = trunk, z = -s
  m.rings(x, 0, z, [[-3, 2.5], [0, 2.3], [0.9, 2.02], [2.6, 1.8], [4.6, 1.68], [6.2, 1.8], [7.4, 1.5], [8.6, 0.9]], 13,
    [bark, bark, '#5d363c', bark, '#5d363c', bark, bark])
  // Folded ridges of bark.
  for (let i = 0; i < 46; i++) {
    const a = r() * TAU, y = r() * 5.6, h = 0.7 + r() * 1.3, d = 2.2 - y * 0.11
    m.blade([x + Math.sin(a) * d, y, z + Math.cos(a) * d], [x + Math.sin(a + 0.07) * (d - 0.13), y + h, z + Math.cos(a + 0.07) * (d - 0.13)],
      0.17, choose(r, ['#7a4a47', '#8a5850', '#452530']), [0, 0, 0], [Math.sin(a), 0, Math.cos(a)])
  }
  // Roots grip the hilltop to the west and spill over the brink to the east.
  for (const [a, reach, y, w] of [[-0.35, 1.7, 0, 0.42], [-1.1, 2.1, 0, 0.46], [-1.8, 1.8, 0, 0.4], [0.9, 1.2, 0, 0.42], [1.5, 1.25, 0, 0.4],
    [2.35, 2.7, -2.6, 0.5], [2.9, 3, -4.2, 0.56], [-2.9, 2.8, -4.6, 0.52], [-2.45, 2.2, -3.4, 0.44]]) {
    const knee = at(a, 2 + reach * 0.5, y ? -0.15 : 0.16)
    limb(m, [at(a, 1.5, 1), knee, at(a + 0.12, 2 + reach, y - 0.12)], w, 0.09)
  }
  limb(m, [[x - 0.6, 5.9, z], [-2.5, 6.9, z - 0.2], [-6.6, 7.7, z - 0.4]], 0.74, 0.22)
  limb(m, [[x - 0.4, 6.6, z], [-1, 8.2, z - 2], [-3, 9.2, z - 4]], 0.66, 0.2)
  limb(m, [[x, 6.8, z], [1.6, 8.7, z - 2.4], [2, 9.8, z - 5]], 0.66, 0.2)
  limb(m, [[x, 7.4, z], [2.1, 9.6, z - 0.4], [1.6, 11.6, z - 1]], 0.8, 0.24)
  limb(m, [[x + 0.7, 5.8, z], [6.2, 8, z - 3.4], [9.2, 9.2, z - 5]], 0.62, 0.16)
  // The great bough under the platform, reaching out to the nest.
  const [from, to] = bough
  limb(m, [[x + 0.6, 2.9, z - 0.3], [5.6, 3.62, z - 0.7], [from[0], deck - 0.52, -from[1]], [12.4, deck - 0.44, -13.05],
    [to[0], deck - 0.4, -to[1]], [17.4, deck + 0.25, -14.2]], 0.72, 0.17)
  limb(m, [[13.3, deck - 0.45, -13.2], [14.4, deck + 0.1, -11.9], [15.3, deck + 0.7, -11.3]], 0.17, 0.05)
  m.mesh(parent)
}

function steps(parent, r) {
  const m = new Cut(), n = 21, turn = (stairs.to - stairs.from) / n
  const mid = (stairs.inner + stairs.outer) / 2, edge = stairs.outer + 0.1
  const height = a => deck * Math.max(0, Math.min(1, (a - stairs.from) / (stairs.to - stairs.from)))
  for (let i = 0; i < n + 5; i++) {
    const a = stairs.from + (i + 0.5) * turn, y = height(a)
    const [x, , z] = at(a, mid - 0.05, 0)
    m.box(x, y - 0.07, z, 1.72, 0.15, mid * turn + 0.13, choose(r, planks), 0, 0, Math.PI + a)
    if (i < n && i > 2 && i % 2) m.beam(at(a, 1.75, Math.max(0.1, y - 1.05)), at(a, stairs.outer - 0.15, y - 0.17), 0.075, timber, 5)
  }
  // A red rope runs from post to post.
  const posts = [0.42, 0.85, 1.28, 1.71, 2.14, 2.57].map(a => at(a, edge, height(a)))
  posts.forEach(([x, y, z], i) => {
    m.box(x, y + 0.42, z, 0.13, 1.12, 0.13, timber)
    m.tube(x, y + 0.98, z, 0.11, 0.13, gold, 5, 0.02)
    if (i) rope(m, posts[i - 1], posts[i], 0.86, 0.14)
  })
  m.mesh(parent)
}

function rope(m, a, b, lift, sag, color = red) {
  const p = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + lift - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]
  for (let i = 0; i < 6; i++) m.beam(p(i / 6), p((i + 1) / 6), 0.038, color, 5)
}

function lookout(parent, r) {
  const m = new Cut(), { west, east, south, north } = platform
  const w = west - 0.35, e = east + 0.35, f = south - 0.35, b = north + 0.35
  const n = 15
  for (let i = 0; i < n; i++) {
    const s = f + ((i + 0.5) * (b - f)) / n, short = s < 11.4 ? 0.4 : 0
    m.box((w + e + short) / 2 + (r() - 0.5) * 0.1, deck - 0.06, -s, e - w - short, 0.13, (b - f) / n - 0.025, choose(r, planks))
  }
  for (const x of [w + 0.9, e - 0.5]) m.box(x, deck - 0.24, -(f + b) / 2, 0.2, 0.24, b - f, timber)
  // Struts lean back into the hillside.
  for (const [x, s] of [[e - 0.5, f + 0.3], [e - 0.5, b - 0.3], [w + 1, b - 0.3]])
    m.beam([x, deck - 0.3, -s], [3.9 + (x - 6) * 0.25, -1.6, -s + (s - 12) * 0.35], 0.13, timber, 6)
  const rails = [
    [[5.9, f], [e, f], [e, bough[0][1] - 0.95]],
    [[e, bough[0][1] + 0.95], [e, b], [w + 0.3, b], [w + 0.1, 13.2]],
  ]
  for (const run of rails)
    run.forEach(([x, s], i) => {
      m.box(x, deck + 0.5, -s, 0.16, 1.12, 0.16, timber)
      m.tube(x, deck + 1.05, -s, 0.14, 0.15, gold, 5, 0.02)
      if (!i) return
      const [u, v] = run[i - 1]
      for (const y of [0.42, 0.88]) m.beam([u, deck + y, -v], [x, deck + y, -s], y > 0.5 ? 0.075 : 0.05, y > 0.5 ? '#a72034' : '#c28a4d', 5)
    })
  // Boards nailed along the bough, with a rope on the far side.
  const [[ax, as], [bx, bs]] = bough, length = Math.hypot(bx - ax, bs - as), tilt = Math.atan2(bs - as, bx - ax)
  for (let i = 0; i < 16; i++) {
    const t = (i + 0.7) / 16
    m.box(ax + (bx - ax) * t, deck - 0.06, -(as + (bs - as) * t), length / 16 - 0.04, 0.11, 1.12 + r() * 0.24, choose(r, planks), 0, 0, tilt + (r() - 0.5) * 0.1)
  }
  const stakes = [0.06, 0.37, 0.68].map(t => [ax + (bx - ax) * t - 0.1, deck, -(as + (bs - as) * t) - 0.72])
  stakes.forEach(([x, y, z], i) => {
    m.box(x, y + 0.36, z, 0.1, 0.95, 0.1, timber)
    if (i) rope(m, stakes[i - 1], stakes[i], 0.72, 0.2)
  })
  // A brass spyglass, left pointing at the post office.
  const eye = [8.75, deck + 1.3, -13.55]
  for (let i = 0; i < 3; i++) m.beam([eye[0], deck + 1.2, eye[2]], [eye[0] + Math.sin(i * 2.1) * 0.38, deck, eye[2] + Math.cos(i * 2.1) * 0.38], 0.04, timber, 5)
  m.beam([eye[0] - 0.36, eye[1] + 0.12, eye[2] + 0.38], eye, 0.075, '#8d4b2f', 9)
  m.beam(eye, [eye[0] + 0.34, eye[1] - 0.11, eye[2] - 0.36], 0.1, gold, 9)
  // The lookout's crate, mug and a patched blanket.
  m.box(5.75, deck + 0.24, -13.9, 0.8, 0.48, 0.6, '#87593b')
  m.box(5.75, deck + 0.5, -13.9, 0.86, 0.06, 0.66, '#b0774a')
  m.tube(5.9, deck + 0.53, -13.8, 0.09, 0.18, '#2590a0', 8)
  m.box(6.9, deck + 0.03, -14, 1.2, 0.05, 0.8, red, 0, 0, 0.12)
  for (let i = -1; i < 2; i++) m.box(6.9 + i * 0.36, deck + 0.06, -14 - i * 0.043, 0.09, 0.02, 0.8, '#ffd998', 0, 0, 0.12)
  m.mesh(parent)
  lantern(parent, 9.95, deck + 1.18, -(f), 0.6)
  lantern(parent, 4.95, deck + 1.18, -(b), 0.6)

  // A woven nest at the end, with a store of acorns.
  const c = new Cut()
  c.rings(nest.x, deck - 0.5, -nest.s, [[0, 0.7], [0.3, 1.5], [0.46, 1.62]], 12, ['#7a4f35', '#94633f'])
  for (let i = 0; i < 190; i++) {
    const a = r() * TAU, b = a + 0.35 + r() * 0.5, d = 1.52 + r() * 0.24, y = deck - 0.3 + r() * 0.52
    // Leave the way in from the bough low.
    if (Math.cos(a + 0.25 + Math.PI / 2) > 0.72 && y > deck - 0.05) continue
    c.beam([nest.x + Math.sin(a) * d, y, -nest.s + Math.cos(a) * d], [nest.x + Math.sin(b) * d, y + (r() - 0.5) * 0.22, -nest.s + Math.cos(b) * d],
      0.035, choose(r, ['#a87646', '#7a4f35', '#c39658', '#5f3b2e']), 4)
  }
  for (let i = 0; i < 9; i++) acorn(c, nest.x - 0.2 + r() * 1.1, deck, -nest.s + 0.75 + r() * 0.35, 1.2, r)
  c.mesh(parent)
}

export function acorn(m, x, y, z, size, r) {
  const color = choose(r, ['#c98a3c', '#b8722f', '#dda44d'])
  m.rings(x, y, z, [[0, 0.03 * size], [0.07 * size, 0.08 * size], [0.15 * size, 0.08 * size]], 6, color)
  m.rings(x, y + 0.14 * size, z, [[0, 0.1 * size], [0.05 * size, 0.09 * size], [0.09 * size, 0.02 * size]], 6, '#6b4033')
}

// Each clump of leaves folds away on its own. 'east' clumps part for the view, 'nest' ones hide the chest.
const clumps = [
  [-6.9, 7.2, 11.9, 1.9], [-4.9, 8.3, 13.3, 1.9], [-2.7, 7.9, 12.3, 1.7], [-7.7, 7.4, 14, 1.6],
  [-2.8, 8.7, 15.4, 2], [0.4, 9.1, 16.6, 2.1], [3.4, 9.2, 16.9, 1.9], [-0.8, 10.4, 13, 2.2], [2, 10.9, 12.9, 2.2], [0.6, 8.2, 14.4, 1.7],
  [5, 10.2, 13.8, 2.1, 'east'], [6.6, 8, 15.8, 1.9, 'east'], [9.1, 8.7, 16.9, 1.8, 'east'], [7.4, 9.2, 13.4, 1.8, 'east'], [9.7, 8.1, 14.6, 1.6, 'east'],
  [15.2, 4.6, 11.7, 1.25, 'nest'], [16.9, 4.4, 13.2, 1.35, 'nest'], [14.5, 4.9, 12.5, 0.95, 'nest'], [16.2, 4.9, 14.9, 1.3, 'nest'],
]

function leafClump(m, x, y, z, size, angle) {
  m.rings(x, y - size * 0.55, z, [[0, size * 0.6], [size * 0.42, size * 1.08], [size * 0.95, size * 0.86], [size * 1.35, size * 0.3]], 8, foliage, angle)
}

// From Hill Road the crown stays closed. Batch it with the static lookout and swing.
export function distantOak(parent, x, y, s, r) {
  const g = group(parent, x - trunk.x, y, trunk.s - s), m = new Cut()
  wood(g, r)
  steps(g, r)
  for (const [u, h, v, size] of clumps) {
    leafClump(m, u, h, -v, size, r() * TAU)
    for (let i = 0; i < 5; i++) {
      const a = (i - 2) * 0.67
      maple(m, u + Math.sin(a) * size, h + (r() - 0.5) * size, -v + Math.cos(a) * size, 0.75, choose(r, leaves), r() * TAU)
    }
  }
  const { west, east, south, north } = platform
  const mid = (east + west) / 2
  m.box(mid, deck - 0.13, -(north + south) / 2, east - west + 0.7, 0.26, north - south + 0.7, planks[0])
  for (const u of [west, mid, east]) {
    m.box(u, deck + 0.48, -south, 0.15, 1.1, 0.15, timber)
    m.beam([u, deck - 0.2, -south], [trunk.x, 1, -trunk.s], 0.13, timber, 5)
  }
  m.box(mid, deck + 0.88, -south, east - west, 0.14, 0.14, red)
  for (const side of [-1, 1])
    m.beam([swing.x + side * 0.48, swing.bar, -swing.s], [swing.x + side * 0.48, swing.bar - swing.length, -swing.s], 0.045, '#d8a463', 5)
  m.box(swing.x, swing.bar - swing.length, -swing.s, 1.3, 0.1, 0.46, red)
  m.mesh(g)
}

function canopy(parent, r) {
  const parts = clumps.map(([x, y, s, size, kind], i) => {
    const g = group(parent, x, y, -s), m = new Cut()
    leafClump(m, 0, 0, 0, size, r())
    for (let k = 0; k < 24; k++) {
      const a = r() * TAU, h = r(), d = size * (0.72 + 0.36 * Math.sin(h * Math.PI))
      maple(m, Math.sin(a) * d, (h - 0.5) * size * 1.2, Math.cos(a) * d, 0.45 + r() * 0.45, choose(r, leaves), r() * TAU)
    }
    m.mesh(g)
    return { g, kind, x, s, wait: (i % 5) * 0.12, fold: 0 }
  })
  let time = 0
  const share = kind => {
    const own = parts.filter(o => o.kind === kind)
    return own.reduce((sum, o) => sum + o.fold, 0) / own.length
  }
  return {
    get parted() { return share('east') },
    get hidden() { return 1 - share('nest') },
    update(dt, x, s, climb, reduce) {
      time += dt
      const near = Math.hypot(x - nest.x, s - nest.s) < 2.7
      parts.forEach((o, i) => {
        const goal = o.kind === 'nest' ? Number(near) : o.kind ? Math.max(0, Math.min(1, (climb - 0.12 - o.wait) * 4)) : 0
        o.fold += (goal - o.fold) * (reduce ? 1 : 1 - Math.exp(-dt * 6))
        if (Math.abs(goal - o.fold) < 0.001) o.fold = goal
        o.g.visible = o.fold < 0.97
        o.g.scale.setScalar(Math.max(0.001, 1 - o.fold))
        o.g.rotation.z = reduce ? 0 : 0.025 * Math.sin(time * 1.1 + i) + o.fold * 0.7
      })
    },
  }
}

// A plank swing under the western bough. Walk into it to push it.
function ropeSwing(parent) {
  const g = group(parent, swing.x, swing.bar, -swing.s), m = new Cut()
  for (const side of [-1, 1]) m.beam([side * 0.48, 0.2, 0], [side * 0.48, -swing.length, 0], 0.035, '#d8a463', 5)
  m.box(0, -swing.length, 0, 1.3, 0.1, 0.46, red)
  m.mesh(g)
  shadow(parent, swing.x, -swing.s, 1.5, 0.9)
  let angle = 0.06, speed = 0, lastX = 0, lastS = 0
  return (dt, x, s, reduce) => {
    const push = dt ? Math.max(-6, Math.min(6, (lastS - s) / dt)) : 0
    const moved = Math.hypot(x - lastX, s - lastS) < 1
    ;[lastX, lastS] = [x, s]
    if (reduce) angle = speed = 0
    else {
      // A positive angle swings the seat south.
      const seat = swing.s - Math.sin(angle) * swing.length
      if (moved && Math.abs(x - swing.x) < 0.95 && Math.abs(s - seat) < 0.55) speed += (push * 0.24 - speed) * 0.5
      speed += (-1.55 * Math.sin(angle) - 0.24 * speed + 0.012 * Math.sin(angle * 9 + 1)) * dt
      angle += speed * dt
    }
    g.rotation.x = -angle
  }
}

// An owl in the hollow above the steps. It opens its eyes and turns to watch the climb.
function owl(parent, r, heard) {
  const g = group(parent, 1.7, 5.05, -trunk.s + 1.62), m = new Cut()
  m.rings(0, -0.62, 0, [[0, 0.36, 0.1], [0.3, 0.56, 0.16], [0.95, 0.58, 0.16], [1.4, 0.28, 0.08]], 11, hollow)
  for (let i = 0; i < 11; i++) {
    const p = a => [Math.sin(a) * 0.6, 0.06 + Math.cos(a) * 0.76, 0.06]
    m.beam(p((i * TAU) / 11), p(((i + 1) * TAU) / 11), 0.11, ridge, 6)
  }
  m.mesh(g)
  const bird = group(g, 0, -0.55, 0.2), b = new Cut()
  b.rings(0, 0, 0, [[0, 0.2], [0.24, 0.33, 0.28], [0.52, 0.27, 0.24], [0.6, 0.16]], 9, ['#a9744d', '#8a5a41', '#8a5a41'])
  for (let i = 0; i < 12; i++) b.blade([(i % 4 - 1.5) * 0.11, 0.42 - Math.floor(i / 4) * 0.12, 0.25], [(i % 4 - 1.5) * 0.12, 0.28 - Math.floor(i / 4) * 0.12, 0.3], 0.055, i % 2 ? '#f0cd98' : '#d9a56c')
  for (const side of [-1, 1]) b.blade([side * 0.27, 0.5, 0.05], [side * 0.34, 0, 0.08], 0.13, '#6e4438', [0, 0, 0], [side, 0, 0.4])
  b.mesh(bird)
  const head = group(bird, 0, 0.56, 0.02), h = new Cut()
  h.rings(0, 0, 0, [[0, 0.22], [0.16, 0.32, 0.27], [0.36, 0.28, 0.24], [0.44, 0.12]], 9, ['#a9744d', '#8a5a41', '#7a4a3c'])
  for (const side of [-1, 1]) {
    h.beam([side * 0.13, 0.2, 0.2], [side * 0.13, 0.2, 0.28], 0.145, '#f6dcae', 9)
    h.blade([side * 0.15, 0.36, 0.08], [side * 0.3, 0.6, 0.05], 0.08, '#6e4438')
  }
  h.blade([0, 0.17, 0.27], [0, 0.03, 0.34], 0.045, gold)
  h.mesh(head)
  const [open, shut] = [true, false].map(awake => {
    const e = new Cut()
    for (const side of [-1, 1])
      if (awake) {
        e.beam([side * 0.13, 0.2, 0.28], [side * 0.13, 0.2, 0.296], 0.1, '#ffc342', 9)
        e.beam([side * 0.13, 0.2, 0.295], [side * 0.13, 0.2, 0.31], 0.055, '#21151f', 8)
      } else e.box(side * 0.13, 0.185, 0.287, 0.17, 0.025, 0.02, '#3a2430', side * 0.15)
    return e.mesh(head)
  })
  let awake = false, turn = 0, time = 0
  return (dt, x, s, climb, reduce) => {
    time += dt
    const near = climb > 0.02 || Math.hypot(x - trunk.x, s - trunk.s) < 5.4
    if (near && !awake) heard('owl')
    awake = near
    const goal = awake ? Math.max(-1.45, Math.min(1.45, Math.atan2(x - 1.7, trunk.s - 1.6 - s))) : 0
    turn += (goal - turn) * (reduce ? 1 : 1 - Math.exp(-dt * 5))
    head.rotation.set(awake ? 0.22 : 0.3, turn, 0)
    open.visible = awake && (reduce || time % 3.7 > 0.13)
    shut.visible = !open.visible
    bird.scale.y = 1 + (reduce ? 0 : 0.02 * Math.sin(time * 1.7))
  }
}

export function greatOak(parent, r, heard) {
  wood(parent, r)
  steps(parent, r)
  lookout(parent, r)
  const cover = canopy(parent, r), sway = ropeSwing(parent), watch = owl(parent, r, heard)
  return {
    canopy: cover,
    update(dt, x, s, climb, reduce) {
      cover.update(dt, x, s, climb, reduce)
      sway(dt, x, s, reduce)
      watch(dt, x, s, climb, reduce)
    },
  }
}
