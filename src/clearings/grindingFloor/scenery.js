import { Cut, TAU, choose, cream, glow, gold, group, ink, random, red } from '../../paper.js'
import { lantern } from '../../village.js'
import { repaired } from '../../millRepair.js'
import { oak, sack, wood } from '../west/farm.js'
import { hatch, hoist, scales, spout, stacks, star, stones } from './area.js'

const boards = ['#c98a52', '#d79a5e', '#bd7c48', '#d09258']
const plaster = '#ffe1ab', dark = '#432536', rope = '#e6ab54'
const flour = ['#fff3d5', '#f6e3bd', '#fffaf0']
const back = -17, height = 7.4, half = 13.7
const windows = [-10.5, -5.2, 5.2, 10.5]

// The front wall and the roof are cut away.
function shell(parent, r) {
  const m = new Cut(), light = new Cut()
  m.box(0, -0.62, -8, 90, 0.2, 70, '#38222f')
  for (let row = 0; row < 29; row++) {
    const z = -row * 0.6 + 0.1
    for (let i = -4; i <= 4; i++) {
      const x = i * 4 + (row % 3) * 1.1, a = Math.max(-half, x - 2), b = Math.min(half, x + 2)
      if (b - a < 0.1) continue
      m.box((a + b) / 2, -0.12, z, b - a - 0.02, 0.24, 0.585, choose(r, boards))
      if (r() < 0.7) m.box((a + b) / 2, 0.006, z + r() * 0.3 - 0.15, (b - a) * 0.6 * r(), 0.01, 0.03, '#a9683d')
    }
  }
  // Pieces of the back wall fit around its windows.
  const edges = [-half, ...windows.flatMap(x => [x - 0.95, x + 0.95]), half]
  for (let i = 0; i < edges.length; i += 2)
    m.box((edges[i] + edges[i + 1]) / 2, height / 2, back, edges[i + 1] - edges[i], height, 0.3, plaster)
  for (const x of windows) {
    m.box(x, 1.45, back, 1.9, 2.9, 0.3, plaster)
    m.box(x, 6.4, back, 1.9, 2, 0.3, plaster)
    for (const side of [-1, 1]) m.box(x + side * 0.95, 4.15, back + 0.14, 0.18, 2.7, 0.34, oak)
    for (const y of [2.9, 5.4]) m.box(x, y, back + 0.14, 2.1, 0.18, 0.36, oak)
    m.box(x, 4.15, back + 0.1, 0.09, 2.5, 0.12, oak)
    m.box(x, 4.15, back + 0.1, 1.9, 0.09, 0.12, oak)
    light.box(x, 4.15, back - 0.12, 1.9, 2.5, 0.04, '#ffdc8c')
  }
  m.box(0, 0.45, back + 0.12, half * 2, 0.9, 0.2, '#816266')
  for (const y of [1, 2.55, height]) m.box(0, y, back + 0.2, half * 2 + 0.3, 0.22, 0.26, wood)
  for (const x of [-half, -7.85, -2.9, 2.9, 7.85, half]) {
    m.box(x, height / 2, back + 0.24, 0.32, height, 0.34, wood)
    if (Math.abs(x) < half) for (const side of [-1, 1])
      m.beam([x, height - 1.3, back + 0.3], [x + side * 1.1, height, back + 0.3], 0.1, oak, 4)
  }
  for (const side of [-1, 1]) {
    const x = side * (half + 0.15)
    // The side walls step down toward the camera.
    for (let i = 0; i < 6; i++) {
      const h = Math.max(1.05, height - 1.2 * i), z = back + 1.45 + i * 2.9
      m.box(x, h / 2, z, 0.3, h, 2.9, plaster)
      m.box(x, h, z, 0.42, 0.18, 2.94, wood)
      m.box(x, h / 2, z + 1.4, 0.4, h, 0.24, wood)
    }
    m.box(x, 0.45, back / 2 + 0.2, 0.36, 0.9, 17.4, '#816266')
    m.box(side * (half + 1.75) / 2, 0.2, 0.35, half - 1.75, 0.4, 0.3, '#816266')
    m.box(side * (half + 1.75) / 2, 0.44, 0.35, half - 1.7, 0.1, 0.4, wood)
    m.box(side * 1.75, 0.55, 0.35, 0.3, 1.1, 0.42, wood)
  }
  // Boards run out to the loading dock.
  for (let i = 0; i < 6; i++) m.box(-1.45 + i * 0.58, -0.1, 1, 0.56, 0.2, 1.7, choose(r, [oak, '#bc7542']))
  m.mesh(parent)
  light.mesh(parent, 0, 0, 0, 'light', false)

  const shafts = new Cut()
  for (const x of windows)
    shafts.quad([x - 0.9, 5.3, back + 0.3], [x + 0.9, 5.3, back + 0.3], [x + 3, 0.05, -8.6], [x + 0.4, 0.05, -8.6], '#ffd98a')
  const beams = shafts.mesh(parent, 0, 0, 0, 'light', false)
  beams.material = beams.material.clone()
  Object.assign(beams.material, { transparent: true, opacity: 0.15, depthWrite: false })
}

// A round wooden case hides the stones, with a hopper on its lid.
function casing(m, { x, s, r }, tall, hoops = gold) {
  const z = -s, n = 16
  m.box(x, 0.22, z, r * 2.1, 0.44, r * 2.1, dark)
  for (let i = 0; i < n; i++) {
    const a = TAU * (i + 0.5) / n
    m.box(x + Math.sin(a) * r * 0.94, 0.44 + tall / 2, z + Math.cos(a) * r * 0.94, r * 0.385, tall, 0.16,
      i % 2 ? '#b56b3b' : oak, 0, 0, a)
  }
  const top = 0.44 + tall
  for (const y of [0.62, top - 0.18]) m.rings(x, y, z, [[0, r * 1.0], [0.13, r * 1.0]], n, hoops, Math.PI / n)
  m.tube(x, top, z, r * 0.99, 0.12, '#c98a52', n)
  for (const u of [-1, 1]) for (const v of [-1, 1])
    m.beam([x + u * r * 0.55, top, z + v * r * 0.55], [x + u * 0.62, top + 1, z + v * 0.62], 0.08, wood, 4)
  m.rings(x, top + 0.3, z, [[0, 0.2], [1.05, 1], [1.15, 1.02]], 4, oak, Math.PI / 4)
  m.rings(x, top + 1.42, z, [[0, 0.86], [0.2, 0.2]], 8, flour[0])
  return top + 1.5
}

// An open wooden trough from the loft above.
function chute(m, a, b, w = 0.42) {
  m.beam(a, b, w * 0.72, '#8d4b30', 4)
  m.beam([a[0], a[1] + 0.2, a[2]], [b[0], b[1] + 0.2, b[2]], w * 0.5, flour[1], 4)
}

function starShape(m, x, y, z, size, c) {
  for (let i = 0; i < 5; i++) {
    const a = TAU * i / 5
    m.blade([x, y, z], [x + Math.sin(a) * size, y + Math.cos(a) * size, z], size * 0.24, c)
  }
}

function starStones(parent, m) {
  const top = casing(m, star, 1.7), front = -star.s + star.r
  chute(m, [0, height - 0.3, back + 0.4], [0, top + 0.35, -star.s - 0.3], 0.55)
  starShape(m, 0, 1.75, front + 0.12, 0.62, gold)
  // The spout and its bin.
  m.box(0, 1.12, front + 0.42, 0.74, 0.12, 1.1, '#8d4b30', 0, 0.42)
  for (const side of [-1, 1]) m.box(side * 0.37, 1.24, front + 0.42, 0.08, 0.3, 1.1, wood, 0, 0.42)
  m.beam([-0.62, 1.52, front + 0.5], [0.62, 1.38, front + 0.5], 0.09, red, 5)
  const z = -spout.s
  for (const side of [-1, 1]) {
    m.box(side * 0.92, 0.36, z, 0.12, 0.72, 1.24, oak)
    m.box(0, 0.36, z + side * 0.6, 1.9, 0.72, 0.12, side > 0 ? '#b56b3b' : oak)
  }
  m.box(0, 0.1, z, 1.8, 0.1, 1.1, wood)
  m.box(0, 0.74, z + 0.62, 2, 0.1, 0.18, gold)
  m.rings(0, 0.12, z, [[0, 0.82, 0.5], [0.22, 0.6, 0.36], [0.36, 0.14, 0.1]], 10, flour[1])
}

// The left-hand pair is open. Its upper stone hangs from a crane, showing the grooves.
function openStones(parent, m, r) {
  const { x, s, r: size } = stones[0], z = -s
  m.box(x, 0.2, z, size * 2.1, 0.4, size * 2.1, dark)
  const lower = new Cut()
  lower.tube(0, 0.4, 0, size * 0.96, 0.62, '#9b8c88', 20)
  lower.tube(0, 0.72, 0, size * 0.98, 0.12, '#575060', 20)
  lower.tube(0, 1.02, 0, 0.24, 0.14, ink, 8)
  for (let i = 0; i < 10; i++) {
    const a = TAU * i / 10
    for (const [from, turn] of [[0.35, 0], [0.9, 0.3]]) {
      const at = (d, b) => [Math.sin(a + b) * d, 1.03, Math.cos(a + b) * d]
      lower.beam(at(from, turn), at(size * 0.92, turn + 0.22), 0.028, '#5f545e', 4)
    }
  }
  // Specks of old starlight are still caught in the grooves.
  for (let i = 0; i < 26; i++) {
    const a = r() * TAU, d = 0.4 + r() * 1.35
    lower.box(Math.sin(a) * d, 1.05, Math.cos(a) * d, 0.07, 0.03, 0.07, gold, 0, 0, r() * 3)
  }
  const turning = lower.mesh(parent, x, 0, z)
  turning.name = 'stones'
  const post = x - size - 0.05, peak = 4.3
  m.box(post, peak / 2, z - 0.9, 0.3, peak, 0.3, wood)
  m.beam([post, peak - 0.1, z - 0.9], [x + 0.3, peak, z - 0.5], 0.14, oak, 4)
  m.beam([post, peak - 1.4, z - 0.9], [x - 0.8, peak - 0.1, z - 0.6], 0.09, oak, 4)
  const c = [x + 0.2, 2.6, z - 0.5]
  m.beam([c[0], peak, c[2]], [c[0], c[1] + 1, c[2]], 0.045, rope, 4)
  m.beam([c[0], c[1], c[2] - 0.22], [c[0], c[1] + 0.12, c[2] + 0.22], 1.25, '#a99a94', 18)
  m.beam([c[0], c[1] + 0.1, c[2] + 0.2], [c[0], c[1] + 0.13, c[2] + 0.27], 0.26, ink, 8)
  for (let i = 0; i < 8; i++) {
    const a = TAU * i / 8, on = d => [c[0] + Math.sin(a) * d, c[1] + 0.12 + Math.cos(a) * d, c[2] + 0.23 - Math.cos(a) * d * 0.27]
    m.beam(on(0.34), on(1.16), 0.025, '#6b5d64', 4)
  }
  return turning
}

function flourStones(m) {
  const o = stones[1], z = -o.s, top = casing(m, o, 1.15, '#d5aa86')
  chute(m, [o.x + 0.3, height - 0.3, back + 0.4], [o.x, top + 0.3, z - 0.2])
  // It empties into an open sack.
  m.box(o.x - o.r - 0.12, 0.95, z + 0.9, 0.8, 0.1, 0.46, '#8d4b30', 0.45)
}

// The line shaft that the wheel turns, high on the back wall.
function lineShaft(parent) {
  const m = new Cut()
  m.beam([-half, 0, 0], [half, 0, 0], 0.17, dark, 8)
  for (const x of [-7.5, 1.9, 7.5]) {
    const at = (a, d) => [x, Math.cos(a) * d, Math.sin(a) * d]
    for (let i = 0; i < 14; i++) {
      const a = TAU * i / 14
      m.beam(at(a, 0.72), at(a + TAU / 14, 0.72), 0.13, oak, 4)
      m.beam(at(a, 0.74), at(a, 1), 0.075, gold, 4)
      if (i % 3 === 0) m.beam(at(a, 0), at(a, 0.72), 0.07, wood, 4)
    }
  }
  const turning = m.mesh(parent, 0, 6.35, back + 0.95)
  turning.name = 'shaft'
  return turning
}

function balance(parent, m) {
  const { x, s } = scales, z = -s
  m.box(x, 0.12, z, 1.3, 0.24, 0.9, dark)
  m.tube(x, 0.24, z, 0.13, 2.3, wood, 8, 0.09)
  m.tube(x, 2.5, z, 0.14, 0.24, gold, 8, 0.03)
  const beam = group(parent, x, 2.42, z), arm = new Cut(), pans = []
  arm.box(0, 0, 0, 2.9, 0.13, 0.14, gold)
  arm.beam([0, 0, -0.12], [0, 0, 0.14], 0.17, red, 10)
  arm.mesh(beam)
  for (const side of [-1, 1]) {
    const pan = group(parent, x + side * 1.4, 2.42, z), p = new Cut()
    for (const [u, v] of [[-0.42, 0.24], [0.42, 0.24], [0, -0.46]]) p.beam([0, 0, 0], [u, -1.4, v], 0.02, rope, 4)
    p.tube(0, -1.46, 0, 0.42, 0.08, gold, 12, 0.54)
    if (side < 0) sack(p, 0, -1.4, 0)
    else for (const [u, h] of [[-0.18, 0.3], [0.17, 0.42]]) {
      p.tube(u, -1.38, 0, 0.16, h, '#575060', 8, 0.13)
      p.tube(u, -1.38 + h, 0, 0.06, 0.1, gold, 6)
    }
    p.mesh(pan)
    pans.push({ pan, side })
  }
  return tilt => {
    beam.rotation.z = tilt
    for (const { pan, side } of pans) pan.position.y = 2.42 + side * Math.sin(tilt) * 1.4
  }
}

function hoistCage(parent) {
  const { x, s } = hoist, z = -s, m = new Cut()
  m.box(x, 0.06, z, 2.9, 0.12, 2, '#ffb842')
  m.box(x, 0.09, z + 1.01, 2.9, 0.12, 0.05, '#fff4aa')
  for (const side of [-1, 1]) {
    m.box(x + side * 1.38, 1.3, z - 0.92, 0.15, 2.6, 0.15, oak)
    m.beam([x + side * 1.38, 2.55, z - 0.92], [x, 3.3, z - 0.92], 0.08, oak, 4)
    m.box(x + side * 1.62, height / 2, z - 1.2, 0.18, height, 0.18, dark)
  }
  m.box(x, 2.55, z - 0.92, 2.9, 0.15, 0.15, oak)
  m.beam([x, 3.3, z - 0.92], [x, height + 0.6, z - 0.92], 0.045, rope, 4)
  m.beam([x - 0.1, height + 0.6, z - 0.92], [x + 0.1, height + 0.6, z - 0.92], 0.42, wood, 12)
  m.box(x, height + 0.6, z - 1, 3.6, 0.22, 0.2, dark)
  m.mesh(parent)
}

// The trapdoor stands open beside the meal chute, over the ladder down to Gearworks.
function trapdoor(m) {
  const { x, s } = hatch, z = -s
  // The dark opening, and a raised sill around it.
  m.box(x, 0.02, z, 2.5, 0.04, 2, ink)
  for (const side of [-1, 1]) {
    m.box(x + side * 1.27, 0.12, z, 0.2, 0.24, 2.3, dark)
    m.box(x, 0.12, z + side * 1.05, 2.7, 0.24, 0.2, dark)
  }
  // The lid leans back against the wall on its hinges.
  const lid = (u, v, lift) => [x + u, 0.24 + v * 0.95, z - 1.05 - v * 0.24 + lift]
  for (let i = 0; i < 5; i++) m.box(...lid(-0.98 + i * 0.49, 1, 0), 0.46, 1.95, 0.1, i % 2 ? oak : '#b56b3b', 0, -0.25)
  for (const v of [0.4, 1.6]) m.box(...lid(0, v, 0.08), 2.4, 0.2, 0.06, '#575060', 0, -0.25)
  m.beam(lid(-0.2, 1.75, 0.16), lid(0.2, 1.75, 0.16), 0.05, gold, 6)
  // The ladder's posts and top rung stand clear of the hole.
  for (const side of [-1, 1]) m.box(x + side * 0.42, 0.5, z - 0.5, 0.11, 1, 0.11, '#d79a5e')
  for (const y of [0.3, 0.75]) m.box(x, y, z - 0.5, 0.9, 0.09, 0.09, '#d79a5e')
  chute(m, [x - 1.6, 4.4, back + 0.4], [x - 0.5, 0.7, z - 0.7], 0.36)
}

export function grindingScenery(parent) {
  const r = random(4040), m = new Cut()
  shell(parent, r)
  starStones(parent, m)
  const grinding = openStones(parent, m, r)
  flourStones(m)
  const driven = lineShaft(parent)
  trapdoor(m)
  hoistCage(parent)
  const weigh = balance(parent, m)
  for (const { x, s, w, d } of stacks)
    for (let layer = 0; layer < 3; layer++) {
      const n = Math.max(1, Math.round(w * 2) - layer), k = Math.max(1, Math.round(d * 2) - layer)
      for (let i = 0; i < n; i++) for (let j = 0; j < k; j++)
        sack(m, x + (i - (n - 1) / 2) * 0.74 + r() * 0.08, layer * 0.68, -s + (j - (k - 1) / 2) * 0.72)
    }
  sack(m, stones[1].x - stones[1].r - 0.1, 0, -stones[1].s + 1.55)
  // Spilled flour, thickest around the stones.
  for (let i = 0; i < 46; i++) {
    const o = choose(r, [...stones, star]), a = r() * TAU, d = o.r + 0.3 + r() * 1.5
    m.tube(o.x + Math.sin(a) * d, 0.004, -o.s + Math.cos(a) * d, 0.12 + r() * 0.36, 0.014, choose(r, flour), 7)
  }
  m.mesh(parent)
  for (const x of [-2.9, 2.9]) lantern(parent, x, 3.1, back + 0.75, 0.85)
  for (const x of [-2.6, 2.6]) lantern(parent, x, 1.6, 0.2, 0.75, true)

  const speck = new Cut()
  for (let i = 0; i < 240; i++)
    speck.box(r() * 25 - 12.5, 0.3 + r() * 5.4, -1 - r() * 15.5, 0.04, 0.04, 0.04, choose(r, flour), r(), r())
  const dust = speck.mesh(parent, 0, 0, 0, 'light', false)

  // A glimmer in the spout until it's knocked loose, then a heap of gold in the bin.
  const front = -star.s + star.r
  const glimmer = group(parent, 0, 1.28, front + 0.5), caught = new Cut()
  starShape(caught, 0, 0.06, 0.2, 0.26, '#ffe98a')
  caught.mesh(glimmer, 0, 0, 0, 'light')
  glow(glimmer, 0, 0.05, 0.2, 1.9)
  const heap = group(parent, 0, 0, -spout.s), pile = new Cut()
  pile.rings(0, 0.4, 0, [[0, 0.5, 0.34], [0.14, 0.32, 0.22], [0.24, 0.05]], 9, ['#ffcf4d', '#ffe98a'])
  pile.mesh(heap, 0, 0, 0, 'light')
  glow(heap, 0, 0.6, 0.1, 1.7)
  const grain = new Cut()
  grain.box(0, 0, 0, 0.07, 0.1, 0.07, '#ffe47a')
  const grains = Array.from({ length: 22 }, () => grain.mesh(parent, 0, 0, 0, 'light', false))

  let t = 0
  return (s, dt, x, reduce, hero, p) => {
    if (!reduce) t += dt
    if (!reduce && p && repaired(p)) {
      grinding.rotation.y += dt * 0.9
      driven.rotation.x += dt * 1.4
    }
    const done = !!p?.flags['40stardust'], pour = hero?.pour ?? 0
    dust.position.set(Math.sin(t * 0.3) * 0.5, Math.sin(t * 0.23) * 0.35, Math.cos(t * 0.19) * 0.3)
    weigh(0.09 + 0.025 * Math.sin(t * 1.1))
    glimmer.visible = !done
    glimmer.scale.setScalar(1 + 0.09 * Math.sin(t * 4))
    heap.visible = done
    heap.scale.setScalar(Math.max(0.05, 1 - pour * 0.6))
    grains.forEach((g, i) => {
      const u = (pour * 1.9 + i / grains.length) % 1
      g.visible = !reduce && pour > 0
      // Time runs down, so u falls from the spout to the bin as pour drops.
      g.position.set(Math.sin(i * 7) * 0.2, 0.55 + 0.5 * (1 - (1 - u) ** 2), front + 0.9 + Math.cos(i * 5) * 0.12)
    })
  }
}
