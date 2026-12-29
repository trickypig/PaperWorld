import { Cut, choose, cream, gold, random, TAU, group, shadow } from '../../paper.js'
import { lantern, tree } from '../../village.js'
import { birches, pool } from './layout.js'

// Positive on land. Join the pool to the upstream arch and the outlet below the roots.
function bank(x, s) {
  const pond = Math.hypot((x - 2) / 1.06, s - 9) - 5.23
  const stream = Math.abs(x - 1.5 - Math.sin(s * 0.63)) - 1.85
  const outlet = Math.abs(s - 9 - 0.45 * Math.sin(x * 0.62)) - 1.32
  return Math.min(pond, s > 10 ? stream : Infinity, x > 2 ? outlet : Infinity)
    + 0.12 * Math.sin(x * 3 + s) + 0.09 * Math.cos(s * 3 - x)
}

function path(x, s) {
  return Math.min(
    x < -2 ? Math.abs(s - 9 - 0.5 * Math.sin(x * 0.7 + 2)) : Infinity,
    s > 9 ? Math.abs(x + 5 + 0.56 * Math.sin(s * 0.72)) : Infinity,
    s < 9 ? Math.abs(Math.hypot(x - 2, s - 9) - 6.6) + 0.69 : Infinity,
  )
}

// Cut each shoreline tile into nested strips of card, sharing the seams between colours.
function tile(m, corners) {
  for (const [edge, y, color] of [
    [-2, -0.12, '#238698'], [-1, -0.12, '#299ca8'], [-0.44, -0.12, '#43b3b3'],
    [-0.14, -0.12, '#76cebe'], [0, -0.115, '#c1e7bd'], [0.09, -0.06, '#916150'],
    [0.28, 0, '#deae65'], [Infinity, 0, '#98a54e'],
  ]) {
    const inside = [], outside = []
    let a = corners.at(-1)
    for (const b of corners) {
      if ((a.d < edge) !== (b.d < edge)) {
        const t = (edge - a.d) / (b.d - a.d)
        const seam = { x: a.x + t * (b.x - a.x), s: a.s + t * (b.s - a.s), d: edge }
        inside.push(seam)
        outside.push(seam)
      }
      if (b.d < edge) {
        b.y ??= y
        inside.push(b)
      } else outside.push(b)
      a = b
    }
    const points = inside.map(p => [p.x, p.y ??= y, -p.s])
    for (let i = 2; i < points.length; i++) m.triangle(points[0], points[i - 1], points[i], color)
    if (!outside.length) break
    corners = outside
  }
}

function ground(parent, r) {
  const m = new Cut()
  const vertex = (x, s) => ({ x, s, d: bank(x, s) })
  for (let x = -25; x < 25; x += 0.5)
    for (let s = -12; s < 34; s += 0.5)
      tile(m, [vertex(x, s), vertex(x + 0.5, s), vertex(x + 0.5, s + 0.5), vertex(x, s + 0.5)])

  for (let x = -18; x < -3.5; x += 0.25) {
    const z = -9 - 0.5 * Math.sin(x * 0.7 + 2)
    m.box(x, 0.003, z, 0.26, 0.006, 1.94, '#c9a25a')
  }
  for (let s = 9; s < 20; s += 0.25) {
    const x = -5 - 0.56 * Math.sin(s * 0.72)
    m.box(x, 0.003, -s, 1.83, 0.005, 0.26, '#c9a25a')
  }
  for (let i = 0; i < 5400; i++) {
    const x = r() * 38 - 19, s = r() * 29 - 4, d = bank(x, s)
    if (d < -0.36) {
      m.box(x, -0.105, -s, 0.08 + r() * 0.52, 0.008, 0.025 + r() * 0.066,
        choose(r, ['#50b0b9', '#93d8ce', '#32a5b3', '#1e8799']), 0, 0, r() * 0.32 - 0.16)
    } else if (d > 0.29) {
      const lane = path(x, s)
      if (lane < 1.1 + r() * 0.26) {
        m.rings(x, 0, -s, [[0, 0.49, 0.35], [0.01 + r() * 0.01, 0.49, 0.35]], 7,
          choose(r, ['#d7ae65', '#cda559', '#d5b362', '#e3be74']), r())
        continue
      }
      if (r() < 0.39) {
        const h = 0.13 + 0.38 * r()
        const c = choose(r, ['#507e43', '#789839', '#b8b732', '#e8ac2e', '#608835'])
        for (let j = -1; j <= 1; j++)
          m.blade([x, 0, -s], [x + h * j * 0.6, h * (1 - 0.3 * r()), -s + j * 0.09], h * 0.2, c)
        if (r() < 0.24) {
          const flower = choose(r, [cream, gold, '#ff643d', '#f69070'])
          for (let j = 0; j < 5; j++) {
            const a = j * TAU / 5
            m.blade([x, h, -s], [x + 0.15 * Math.sin(a), h + 0.06, -s + 0.15 * Math.cos(a)], 0.065, flower, [0, 0, 0], [0, 1, 0])
          }
          m.tube(x, h, -s, 0.052, 0.07, gold, 5)
        }
      } else if (d > 0.7) {
        m.tube(x, 0.001, -s, 0.08 + r() * 0.36, 0.002 + r() * 0.004,
          choose(r, ['#aeb54c', '#839644', '#a5ac45']), 6)
      }
    }
  }
  // Shallows are passable between the flat stones. Their tops sit at boot height.
  for (let i = 0; i < 11; i++) {
    const x = -3 + i * 1.47, z = -9 + Math.sin(i * 1.39) * 0.38
    m.rings(x, 0, z, [[-0.12, 0.85, 0.73], [-0.09, 0.79, 0.68]], 9, '#a2e3d3')
    m.rings(x, 0, z, [[-0.12, 0.72, 0.64], [-0.018, 0.68, 0.61], [0.035, 0.59, 0.54]], 8,
      ['#746074', i % 3 ? '#efce95' : '#ffe3a8'], i)
    for (let j = 0; j < 3; j++)
      m.tube(x + r() * 0.52 - 0.26, 0.036, z + r() * 0.54 - 0.27, 0.04 + r() * 0.052, 0.003, '#c19978', 5)
  }
  m.mesh(parent, 0, 0, 0, undefined, false)
}

function reeds(m, r, x, s, size) {
  for (let i = 0; i < 9; i++) {
    const u = x + r() * 0.95 - 0.47, z = -s + r() * 0.63 - 0.31
    const h = size * (0.67 + r() * 0.56), tilt = r() * 0.52 - 0.26
    if (i < 4) {
      const start = [u + tilt, h, z], tip = [u + tilt * 1.36, h + 0.39 * size, z]
      m.beam([u, -0.12, z], tip, 0.027, '#8c923b', 4)
      m.beam(start, tip, 0.085, '#85382b', 7, 0.072)
      m.beam(tip, [tip[0], tip[1] + 0.082, z], 0.036, gold, 5)
    }
    for (const side of [-1, 1])
      m.blade([u, -0.12, z], [u + side * (0.14 + r() * 0.56), h * (0.55 + r() * 0.48), z + tilt],
        0.09, choose(r, ['#287359', '#5f932c', '#b4b53c']), [0, 0.18, 0])
  }
}

function bridge(parent, m) {
  // Arch stones, shaded inner vault and the red handrails from the valley sketch.
  const cx = 2, z = -20.8
  const arch = (i, radius, dz) => [cx - radius * Math.cos(Math.PI * i / 15),
    -0.2 + radius * 0.82 * Math.sin(Math.PI * i / 15), z + dz]
  for (let i = 0; i < 15; i++) {
    const p = (j, d, front = 1.3) => arch(i + j, d, front)
    m.quad(p(0, 2.5), p(1, 2.5), p(1, 2.5, -1.3), p(0, 2.5, -1.3), '#745366')
    m.quad(p(0, 2.5), p(1, 2.5), p(1, 3.03), p(0, 3.03), i % 2 ? '#ffedbf' : '#efc595')
    const top = j => [p(j, 3.03)[0], 2.42, z + 1.3]
    m.quad(p(0, 3.03), p(1, 3.03), top(1), top(0), '#bc8d78')
  }
  m.box(cx, 2.43, z, 8.5, 0.22, 2.7, '#f5d497')
  for (const side of [-1, 1]) {
    const x = cx + side * 3.48
    m.box(x, 1.12, z, 0.95, 2.5, 2.6, '#dab293')
    for (let j = 0; j < 8; j++) {
      m.box(cx + side * (4.25 + j * 0.47), 0, z, 0.49, 4.95 - j * 0.61, 2.65, '#d9ae84')
      m.box(cx + side * (4.25 + j * 0.47), 2.46 - j * 0.305, z, 0.52, 0.09, 2.78, cream)
    }
    for (let j = 0; j < 5; j++)
      m.box(x, 0.21 + j * 0.48, z + 1.31, 0.9, 0.44, 0.08, j % 2 ? '#eac69c' : '#f0d9ad')
    lantern(parent, x, 3.6, z + 1.1, 0.82)
    for (let j = -5; j <= 5; j++) {
      const u = cx + j * 0.72
      m.box(u, 2.97, z + side * 1.11, 0.13, 1.06, 0.13, '#762831')
      m.box(u, 3.51, z + side * 1.11, 0.19, 0.13, 0.19, gold)
    }
    for (const h of [2.84, 3.37])
      m.box(cx, h, z + side * 1.11, 7.6, 0.14, 0.15, '#b23032')
  }
}

function birch(m, x, s, r) {
  const z = -s
  m.tube(x, 0, z, 0.31, 5.5, '#fff2cb', 8, 0.18)
  for (let j = 0; j < 12; j++) {
    const y = 0.23 + j * 0.39, a = r() * TAU
    const d = 0.304 - y * 0.023
    m.box(x + d * Math.sin(a), y, z + d * Math.cos(a), 0.29, 0.04 + r() * 0.12, 0.033, '#513746', 0, 0, a)
  }
  for (let j = 0; j < 7; j++) {
    const a = j * TAU / 7, u = x + Math.sin(a), v = z + Math.cos(a)
    const y = 3.7 + r() * 1.9
    m.beam([x, y - 1.4, z], [u, y, v], 0.11, cream, 6, 0.08)
    m.rings(u, y, v, [[0, 0.71], [0.58, 1.17], [1.43, 0.47]], 7,
      ['#db7722', choose(r, ['#ef9d12', '#f8c132', '#ffca47'])])
  }
}

function woodland(parent, m, r) {
  // Tangled roots straddle the eastern brook.
  for (const side of [-1, 1]) {
    const z = -9 + side * 2.55
    lantern(parent, 11.4, 1.26, -9 + side * 1.66, 0.94, true)
    m.beam([14.9, -0.2, z], [14.6, 5.9, z - side * 0.96], 1.22, '#522837', 8, 0.69)
    for (let j = 0; j < 5; j++) {
      const y = 3.3 + j * 0.45
      m.beam([14.7, y, z], [14 + r(), y + 1.4, -9 - side * 0.4], 0.52, '#632f34', 7, 0.34)
      const elbow = [13.5, 0.64 + r() * 0.65, z + j * side * 0.34]
      m.beam([14.6, 3, z], elbow, 0.46, '#623037', 6, 0.32)
      m.beam(elbow, [12 + r(), 0, z + j * side * 0.75], 0.34, '#763936', 6, 0.055)
    }
  }
  // Windfalls and a gap in the orchard fence.
  for (const side of [-1, 1]) {
    for (let j = 0; j < 5; j++) m.box(-13, 0.6, -9 + side * (2 + j * 1.5), 0.18, 1.26, 0.19, '#71372c')
    for (const h of [0.38, 0.92]) m.box(-13, h, -9 + side * 5, 0.14, 0.17, 6.3, '#995230')
    for (let j = 0; j < 10; j++) {
      const x = -12.8 + r() * 4, z = -9 + side * (1.35 + r() * 2.44)
      m.rings(x, 0, z, [[0, 0.1], [0.2, 0.23], [0.35, 0.16]], 7, '#dd2730')
      m.blade([x, 0.35, z], [x + 0.26, 0.48, z], 0.09, '#48813e')
    }
  }
  // The south bank sits between the camera and the knight. Keep its border low.
  for (let j = -7; j <= 7; j++) {
    m.box(j * 1.82, 0.44, 1.48, 0.16, 0.97, 0.18, '#6a3033')
    for (const h of [0.3, 0.68]) m.box(j * 1.82, h, 1.48, 1.82, 0.13, 0.12, '#995332')
  }
  for (let i = 0; i < 65; i++) {
    const x = r() * 44 - 22, s = r() * 39 - 9
    if (s < 23 && Math.abs(x) < 17) continue
    if (Math.abs(x) < 4 && s > 21) continue
    tree(parent, x, -s, r, 0.8 + r() * 0.72, x > 5 || r() < 0.5)
  }
}

export function banks(parent) {
  const r = random(372), m = new Cut()
  ground(parent, r)
  bridge(parent, m)
  woodland(parent, m, r)
  const grove = random(57)
  for (const [x, s] of birches)
    birch(m, x, s, grove)
  for (const [x, s, h] of [
    [-3, 7, 1.1], [-1.8, 5.5, 0.83], [0.2, 4.05, 0.74], [3.9, 4.2, 0.8], [5.6, 5.4, 1.13],
    [6.9, 6.95, 0.95], [7.25, 11, 1.33], [5.1, 13.4, 1.22], [-2.75, 11.4, 1.16],
    [-1.5, 13, 0.88], [-0.96, 15.5, 1.3], [3, 17.3, 1.1], [9.7, 10.6, 1.05], [10.4, 7.38, 0.83],
  ]) reeds(m, r, x, s, h)
  for (let j = 0; j < 115; j++) {
    const a = r() * TAU, d = 5.24 + r() * 0.82, x = 2 + Math.sin(a) * d, s = 9 + Math.cos(a) * d
    if (Math.abs(s - 9) < 1.6 || bank(x, s) < -0.22) continue
    const h = 0.08 + r() ** 2 * 0.37
    m.rings(x, -0.13, -s, [[0, h * 1.4], [h + 0.11, h], [h * 1.34 + 0.11, h * 0.73]], 6,
      ['#736579', choose(r, ['#aea097', '#b2887c', '#95818a'])], a)
  }
  m.mesh(parent)
  const copses = pool.trees.map(([x, s], i) => {
    const g = group(parent, x, 0, -s)
    tree(g, 0, 0, r, i < 2 ? 1.07 : 0.82, i === 3)
    shadow(parent, x, -s, 4)
    return g
  })
  return (s, dt, x, reduce) => {
    for (const g of copses) {
      const behind = s + g.position.z
      const fold = Math.abs(x - g.position.x) < 3 && behind > 0 && behind < 7
      g.scale.y += ((fold ? 0.14 : 1) - g.scale.y) * (reduce ? 1 : 1 - Math.exp(-dt * 9))
    }
  }
}
