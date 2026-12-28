import { Cut, choose, cream, gold, group, ink, random, red, TAU } from '../../../paper.js'
import { lantern, maple, tree } from '../../../village.js'
import { ledges, plates, snore, swell, wind } from './level.js'

const stones = ['#8d897e', '#a39b89', '#7b7970', '#b3a88f']
const steel = '#8a8c86', dark = '#5e625f', pale = '#c2b89c'
const moss = ['#839034', '#6d7d30', '#aca142', '#55692f']
const deep = -7

// A flat, mossy top that shows exactly where the knight can stand.
function top(m, r, width) {
  const tiles = Math.ceil(width / 0.66)
  for (let j = 0; j < tiles; j++) {
    const w = width / tiles, u = -width / 2 + (j + 0.5) * w
    m.box(u, -0.1, 0, w - 0.012, 0.2, 2.1, choose(r, ['#d8c9a0', '#c9ba94', '#e6d7ad']))
    m.box(u, -0.02, 1.06, w - 0.01, 0.04, 0.03, cream)
    for (let i = 0; i < 6; i++) {
      const a = u + (r() - 0.5) * w
      m.blade([a, -0.14, 1.09], [a + r() * 0.3 - 0.15, -0.28 - r() * 0.55, 1.15], 0.1, choose(r, moss))
    }
    if (r() < 0.4) m.sprig(u, 0, -0.85, 0.3 + r() * 0.35, choose(r, moss))
  }
}

const parts = {
  hill(m, r, { width, y }) {
    for (let j = 0; y - j * 0.8 > deep; j++) {
      const n = j % 2 ? 4 : 5, w = (width + j * 0.24) / n
      for (let i = 0; i < n; i++)
        m.box((i - (n - 1) / 2) * w, -0.58 - j * 0.8, -0.1, w - 0.04, 0.77, 2 + r() * 0.22 + j * 0.05, choose(r, stones))
    }
  },
  // Each finger reaches toward the camera and curls down over the edge.
  finger(m, r, { width }) {
    const w = width / 2
    m.beam([0, -0.98, -3.4], [0, -0.98, 0.95], w * 0.92, steel, 8)
    m.beam([0, -0.98, 0.95], [0, -2.5, 1.6], w * 0.86, stones[1], 8, w * 0.76)
    m.beam([0, -2.5, 1.6], [0, -4.4, 1.35], w * 0.76, steel, 8, w * 0.5)
    m.beam([0, -1.05, 0.9], [0, -1.35, 1.12], w * 0.98, dark, 8)
    m.beam([0, -2.4, 1.52], [0, -2.68, 1.64], w * 0.92, dark, 8)
  },
  hand(m) {
    m.beam([-2.7, -1.5, -0.7], [2.3, -1.5, -0.7], 1.45, steel, 10, 1.6)
    m.beam([1.7, -1.5, -0.7], [4.2, -1.9, -1.5], 1.95, stones[1], 10, 2.2)
    for (const u of [-2.3, 1.5]) m.beam([u, -1.5, -0.7], [u + 0.32, -1.5, -0.7], 1.72, dark, 10)
    m.beam([-0.6, -1.5, -0.7], [-0.44, -1.5, -0.7], 1.58, gold, 10)
    m.tube(0, deep - 2, -0.9, 2.3, 6.8, dark, 8, 1.6)
    m.sprig(0.5, -2.1, 0.98, 1.25)
  },
  // Overlapping plates of a shoulder guard.
  shoulder(m) {
    for (let j = 0; j < 6; j++)
      m.rings(0, -1.5 - j * 1.55, -0.9, [[-0.75, 2.95 + j * 0.16, 2.5], [0.95, 2.35 + j * 0.14, 1.85], [1.3, 1.9, 1.6]], 12, [j % 2 ? steel : stones[1], pale])
    m.sprig(0, -2.25, 1.62, 1.6)
  },
  helm(m, r) {
    m.rings(-0.4, -3.4, -1.5, [
      [-3.3, 2.35, 2.2], [-2.9, 2.7, 2.6], [-0.4, 3, 2.8], [1.5, 2.6, 2.5], [2.8, 1.75, 1.9], [3.3, 0.9, 1.3],
    ], 14, [dark, steel, stones[1], steel, pale])
    m.beam([-0.4, -10, -1.7], [-0.4, -6.2, -1.6], 2.3, dark, 10)
    // The visor comes to a point on the side he snores from.
    const brow = [[0.6, -1.15, 1.3], [3.5, -2.3, 0], [0.6, -1.15, -3.4]]
    const chin = [[0.4, -5.2, 1.4], [2.7, -5.1, 0], [0.4, -5.2, -3.4]]
    for (let i = 0; i < 2; i++) m.quad(brow[i], brow[i + 1], chin[i + 1], chin[i], pale)
    m.triangle(...brow, steel)
    m.beam(brow[0], brow[1], 0.13, gold, 5)
    m.beam(chin[0], chin[1], 0.1, gold, 5)
    m.beam(brow[1], chin[1], 0.12, gold, 5)
    for (let i = 0; i < 6; i++) {
      const u = 0.12 + i * 0.145
      const at = (a, b) => a.map((v, k) => v + (b[k] - v) * u + (k === 2 ? 0.05 : k === 0 ? 0.03 : 0))
      const high = at(brow[0], brow[1]), low = at(chin[0], chin[1])
      const between = v => high.map((h, k) => h + (low[k] - h) * v)
      m.beam(between(0.36), between(0.84), 0.095, ink, 4)
    }
    // A closed eye with heavy lashes, under a stone brow.
    const lid = n => [-1.35 + n * 0.2, -2.45 - Math.sin(n / 6 * Math.PI) * 0.24, 1.38]
    for (let i = 0; i < 6; i++) m.beam(lid(i), lid(i + 1), 0.07, ink, 5)
    for (const n of [1, 2.3, 3.7, 5]) {
      const [x, y, z] = lid(n)
      m.beam([x, y, z], [x + (n - 3) * 0.06, y - 0.3, z + 0.06], 0.045, ink, 4, 0.015)
    }
    m.beam([-1.55, -2.02, 1.3], [0.1, -1.72, 1.3], 0.17, stones[3], 6, 0.12)
    for (let i = 0; i < 26; i++) {
      const u = r() * 4 - 2.4, v = -0.5 - r() * 0.6
      m.blade([u, v, 0.8 + r() * 0.35], [u + r() * 0.5 - 0.25, v - 0.6 - r(), 1.25], 0.16, choose(r, moss))
    }
  },
  // He laid down his sword. This is its grip, resting on a crag.
  hilt(m, r, { width }) {
    m.beam([-width / 2, -0.95, -0.2], [width / 2, -0.95, -0.2], 0.82, '#7f3038', 10)
    for (let u = -2; u <= 2; u += 0.8) m.beam([u - 0.2, -0.95, -0.2], [u + 0.06, -0.95, -0.2], 0.89, '#a5473f', 10)
    m.beam([-width / 2 - 0.2, -0.95, -0.2], [-width / 2 + 0.3, -0.95, -0.2], 1.12, gold, 8)
    crag(m, r, -1.8)
  },
  guard(m, r) {
    m.beam([0, -4.8, -0.2], [0, -0.35, -0.2], 0.75, '#c88b34', 8, 1)
    m.beam([0, -0.75, -0.2], [0, -0.3, -0.2], 1.14, gold, 8)
    m.beam([0, -2.5, 0.6], [0, -2.5, 0.85], 0.42, red, 6)
    crag(m, r, -3.9)
  },
}

function crag(m, r, y) {
  for (let i = 0; i < 5; i++) {
    const h = r() * 0.6
    m.rings((i - 2) * 0.62, y - 9, -0.6 - r(), [[0, 1.6], [6.2, 1.1], [8.4 + h, 0.62], [9 + h, 0.25]], 6, [dark, choose(r, stones), pale], r())
  }
}

function plate(parent, { width }) {
  const m = new Cut(), w = width / 2
  m.box(0, -0.08, 0, width, 0.16, 2, '#e4b04c')
  m.box(0, -0.03, 1.01, width, 0.06, 0.04, '#fff0b4')
  m.rings(0, -1.75, -0.1, [[0, w * 0.62, 0.7], [0.9, w * 0.94, 1], [1.6, w * 0.98, 1]], 10, [dark, steel])
  m.box(0, -3.4, -0.7, 0.75, 3.6, 0.6, dark)
  m.sprig(0, -1.42, 1, 0.94)
  return m.mesh(parent)
}

// Pale sheets of mist over the valley floor, with pines standing in it.
function valley(scene, r) {
  const land = new Cut()
  for (let x = -26; x < 104; x += 6.5) {
    land.rings(x + r() * 3, deep - 3, -19, [[0, 8, 3], [4 + r() * 2, 5.4, 2], [6 + r() * 2, 0.4]], 9, ['#6d9189', '#83a394'])
    land.rings(x + r() * 3, deep - 3, -12, [[0, 7, 3], [2.8 + r(), 4.6, 2], [4 + r(), 0.5]], 9, ['#b18a3b', '#c6a24a'])
    for (let i = 0; i < 2; i++) tree(group(scene, 0, deep, 0), x + r() * 6, -8 - r() * 3, r, 0.8 + r() * 0.7, true)
  }
  land.mesh(scene, 0, 0, 0, undefined, false)
  return [[-14.5, 1.4], [-7, 0.2], [3.2, -0.6]].map(([z, y], i) => {
    const m = new Cut()
    for (let x = -28; x < 106; x += 4.2)
      m.rings(x + r() * 2, deep + y, z, [[0, 3.2, 0.5], [0.5 + r() * 0.5, 2.7, 0.4], [1 + r() * 0.7, 0.8, 0.2]], 9, ['#d5e2d3', '#eaeddd'])
    return { mesh: m.mesh(scene, 0, 0, 0, undefined, false), pace: 0.25 + i * 0.12 }
  })
}

// The guardian's arm and chest, lying behind the path.
function body(scene, r) {
  const arm = new Cut()
  arm.beam([21, 0, -4.6], [40, 2.2, -5.6], 2.3, stones[2], 12, 3.4)
  arm.beam([26, 0.6, -4.9], [27, 0.7, -4.9], 2.75, dark, 12)
  arm.mesh(scene)
  const chest = new Cut()
  chest.rings(0, 0, 0, [[0, 7.6, 3], [3.6, 7.2, 3], [6.4, 5.4, 2.5], [7.8, 2.7, 1.5], [8.3, 0.5]], 16, [dark, steel, stones[1], stones[3]])
  for (const [y, w, d] of [[3.6, 7.3, 3.1], [6.4, 5.5, 2.6]])
    chest.rings(0, y - 0.12, 0, [[0, w, d], [0.24, w, d]], 16, gold)
  for (let i = 0; i < 90; i++) {
    const a = r() * 2 - 1
    chest.blade([a * 4.8, 6.6 + (1 - a * a) * 1.1, 1.7], [a * 5 + r() - 0.5, 5.2 + r(), 2.7], 0.3, choose(r, moss))
  }
  return chest.mesh(scene, 30, deep + 2.5, -6.6)
}

// Streaks show where and when a snore will carry a jump.
function gusts(scene, r) {
  const m = new Cut()
  m.box(0, 0, 0, 2.3, 0.07, 0.03, cream)
  m.box(0.5, 0.13, 0, 1.3, 0.05, 0.03, '#fff8dc')
  const first = m.mesh(scene, 0, 0, 0, 'light')
  const leaf = new Cut()
  maple(leaf, 0, 0, 0, 0.19, red)
  const firstLeaf = leaf.mesh(scene)
  const copies = (mesh, n) => Array.from({ length: n }, (_, i) => {
    const copy = i ? mesh.clone() : mesh
    copy.userData = { shared: !!i }
    if (i) scene.add(copy)
    copy.position.set(wind.from + r() * (wind.to - wind.from), 4.8 + r() * 6, r() * 5 - 3.5)
    return copy
  })
  return { streaks: copies(first, 34), leaves: copies(firstLeaf, 26) }
}

export function sentinelScenery(scene, { player, movers }) {
  const r = random(412)
  const mist = valley(scene, r)
  const chest = body(scene, r)
  let helm
  for (const ledge of ledges) {
    const m = new Cut(), g = group(scene, ledge.x, ledge.y, 0)
    parts[ledge.part](m, r, ledge)
    const part = m.mesh(g)
    if (ledge.part === 'helm') helm = part
    const deck = new Cut()
    top(deck, r, ledge.width)
    deck.mesh(g)
  }
  const boards = plates.map(p => plate(scene, p))
  tree(group(scene, -4.6, 0, -2.6), 0, 0, r, 0.95)
  tree(group(scene, 79, 4.2, -2.4), 0, 0, r, 1.05)
  for (const [x, y] of [[-1.5, 0], [73, 4.2], [77.4, 4.2]]) lantern(group(scene, x, y, -0.83), 0, 1.94, 0, 0.88, true)
  const { streaks, leaves } = gusts(scene, r)
  const span = wind.to - wind.from
  let stirred = player.won ? Infinity : 0

  return (dt, reduce) => {
    const t = player.time, blow = snore(t), breath = swell(t)
    boards.forEach((mesh, i) => mesh.position.set(movers[i].x, movers[i].y, 0))
    chest.scale.set(1 + breath * 0.02, 1 + breath * 0.17, 1)
    streaks.forEach((mesh, i) => {
      mesh.visible = blow > 0.04
      mesh.scale.x = 0.25 + blow
      if (!reduce) mesh.position.x += (9 + i % 5) * blow * dt
      if (mesh.position.x > wind.to) mesh.position.x -= span
    })
    if (reduce) return
    mist.forEach(({ mesh, pace }, i) => (mesh.position.x = Math.sin(t * pace * 0.4 + i) * 1.6))
    // He stirs when the bell rings, then settles.
    if (player.won && stirred < 2) stirred += dt
    helm.rotation.z = stirred < 2 ? Math.sin(stirred * 9) * 0.035 * Math.sin(stirred / 2 * Math.PI) : 0
    leaves.forEach((mesh, i) => {
      // Leaves creep back toward the visor as he breathes in.
      mesh.position.x += (blow * (6 + i % 4) - (blow ? 0 : 0.9)) * dt
      mesh.position.y += Math.sin(t * 2 + i) * 0.3 * dt
      mesh.rotation.set(t * 1.3 + i, t + i, t * (1 + blow) + i)
      if (mesh.position.x > wind.to) mesh.position.x -= span
      if (mesh.position.x < wind.from) mesh.position.x += span
    })
  }
}
