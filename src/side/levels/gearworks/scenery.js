import { Cut, TAU, choose, cream, glow, gold, group, ink, random, red } from '../../../paper.js'
import { wayOut } from '../../../wayOut.js'
import { gears, ledges, pits, roof, works } from './level.js'

const wood = '#673b30', beam = '#432536', oak = '#a85e34', iron = '#55485c', steel = '#7b6d7c', copper = '#d5793e'
const boards = ['#a9683d', '#b97545', '#9b5c3a', '#c07c4a']
const slate = ['#5b4a5a', '#66505a', '#523f52', '#6d5660']
const moss = ['#759c48', '#54824b', '#88ae45']
const wall = { from: -22, to: 88, back: -5.2 }
const water = -2.3
// The tunnel runs on under the wall at the right end, and the left end is solid.
const mouth = 70.4, left = -5.6

// Stone up to the height of the tunnel, boards above, and the joists of the Grinding Floor on top.
function shell(parent, r) {
  const m = new Cut(), light = new Cut()
  // Keeps the sky from showing between the stones and boards.
  m.box((wall.from + wall.to) / 2, 6, wall.back - 0.35, wall.to - wall.from, 22, 0.1, '#3a2534')
  for (let row = 0; row < 11; row++) {
    const y = -3.2 + row * 0.62
    for (let x = wall.from + (row % 2) * 0.8; x < wall.to; x += 1.62) m.box(x, y, wall.back, 1.58, 0.59, 0.5 + r() * 0.16, choose(r, slate))
  }
  m.box((wall.from + wall.to) / 2, 3.62, wall.back + 0.14, wall.to - wall.from, 0.3, 0.7, beam)
  for (let x = wall.from; x < wall.to; x += 0.8)
    m.box(x + 0.4, 9.5, wall.back, 0.78, 11.6, 0.16, choose(r, ['#5d3540', '#663a42', '#6f4245', '#573040']))
  for (let x = -19.4; x < wall.to; x += 6.2) {
    m.box(x, (roof + 3.6) / 2, wall.back + 0.35, 0.42, roof - 3.6, 0.42, wood)
    for (const side of [-1, 1]) m.beam([x, roof - 1.8, wall.back + 0.4], [x + side * 1.6, roof, wall.back + 0.4], 0.13, oak, 4)
    m.box(x, roof + 0.25, -2.2, 0.4, 0.5, 6.6, beam)
  }
  m.box((wall.from + wall.to) / 2, roof + 0.2, -0.2, wall.to - wall.from, 0.34, 0.5, wood)
  for (let x = wall.from; x < wall.to; x += 0.7)
    if (Math.abs(x + 1.9) > 1.2) m.box(x + 0.35, roof + 0.6, -2.4, 0.68, 0.14, 6.4, choose(r, boards))
  // Pipes along the back of the tunnel.
  for (const [y, size, color] of [[1.55, 0.13, copper], [2.05, 0.09, steel]]) {
    m.beam([wall.from, y, wall.back + 0.62], [wall.to, y, wall.back + 0.62], size, color, 7)
    for (let x = -18; x < wall.to; x += 4.3) m.beam([x, y, wall.back + 0.62], [x + 0.26, y, wall.back + 0.62], size * 1.45, gold, 7)
  }
  // Ends of the works: solid stone on the left, a low way through on the right.
  for (let row = 0; row < 26; row++) {
    const y = -5.2 + row * 0.62
    for (const [from, to] of [[wall.from, left], [mouth, wall.to]]) {
      if (to === wall.to && y > -0.3 && y < 2.9) continue
      for (let x = from + (row % 2) * 0.7; x < to; x += 1.62) {
        const a = Math.max(from, x - 0.79), b = Math.min(to, x + 0.79)
        if (b - a > 0.05) m.box((a + b) / 2, y, -2, b - a, 0.59, 6.2 + r() * 0.12, choose(r, slate))
      }
    }
  }
  m.box((mouth + wall.to) / 2, 1.4, -2.2, wall.to - mouth, 2.9, 0.2, ink)
  m.box(mouth - 0.1, 1.45, -1.5, 0.4, 2.9, 0.4, wood)
  m.box(mouth - 0.1, 2.95, -0.4, 0.5, 0.36, 3, wood)
  // The open trapdoor lets in the light of the floor above. Its ladder goes down to the tunnel.
  light.box(-1.9, roof + 0.9, -1.2, 2.3, 0.05, 2.6, '#ffdc8c')
  const shaft = new Cut()
  shaft.quad([-3, roof + 0.6, -1.1], [-0.8, roof + 0.6, -1.1], [0.7, 3.4, -1.1], [-3.6, 3.4, -1.1], '#ffd98a')
  for (const side of [-1, 1]) m.box(-1.9 + side * 0.5, roof / 2 + 0.3, -1.35, 0.13, roof + 0.6, 0.13, '#d79a5e')
  for (let y = 0.4; y < roof + 0.4; y += 0.5) m.box(-1.9, y, -1.3, 1, 0.1, 0.1, '#c98a52')
  m.mesh(parent)
  light.mesh(parent, 0, 0, 0, 'light', false)
  const rays = shaft.mesh(parent, 0, 0, 0, 'light', false)
  rays.material = rays.material.clone()
  Object.assign(rays.material, { transparent: true, opacity: 0.2, depthWrite: false })
}

// A gear facing the camera, centered on the origin.
function gear(m, radius, count, { rim = iron, tooth = steel, spoke = wood, depth = 0.5, offset = 0 } = {}) {
  const at = (a, d, z = 0) => [Math.sin(a) * d, Math.cos(a) * d, z]
  const n = count * 2
  for (let i = 0; i < n; i++) {
    const a = TAU * (i + 0.5) / n
    m.box(...at(a, radius * 0.87), TAU * radius * 0.9 / n, radius * 0.22, depth, rim, -a)
    m.box(...at(a, radius * 0.87, depth / 2 + 0.02), TAU * radius * 0.88 / n, radius * 0.06, 0.05, tooth, -a)
  }
  for (let i = 0; i < count; i++) {
    const a = TAU * i / count + offset
    m.box(...at(a, radius * 1.05), radius * 2.7 / count, radius * 0.24, depth * 0.94, tooth, -a)
  }
  for (let i = 0; i < 6; i++) m.beam([0, 0, 0], at(TAU * i / 6 + offset, radius * 0.8), radius * 0.075, spoke, 4)
  m.beam([0, 0, -depth * 0.7], [0, 0, depth * 0.7], radius * 0.24, rim, 10)
  m.beam([0, 0, depth * 0.7], [0, 0, depth * 0.95], radius * 0.13, gold, 8)
}

// The big gears, which turn once the mill is repaired.
function train(parent, r) {
  return gears.map(({ x, y, radius }, n) => {
    const m = new Cut()
    gear(m, radius, 14, { spoke: oak, depth: 0.7 })
    // Bolts and rust.
    for (let i = 0; i < 14; i++) {
      const a = TAU * (i + 0.5) / 14
      m.beam([Math.sin(a) * radius * 0.87, Math.cos(a) * radius * 0.87, 0.36], [Math.sin(a) * radius * 0.87, Math.cos(a) * radius * 0.87, 0.45], 0.09, r() < 0.5 ? copper : gold, 6)
    }
    const mesh = m.mesh(parent, x, y, -1.75)
    mesh.name = 'gear' + n
    return mesh
  })
}

// The prize sash, wound around the hub until it is cut.
function prizeSash(parent) {
  const { x, y } = gears[1], m = new Cut()
  for (let i = 0; i < 5; i++) {
    const a = 0.5 + i * 0.63
    m.box(x, y, -1.02 + i * 0.03, 1.95 - i * 0.13, 0.36, 0.05, i % 2 ? '#a50f2a' : red, a)
  }
  // It comes down through the ceiling, tight as a rope.
  const top = [x + 4.6, roof + 0.4]
  for (let i = 0; i < 12; i++) {
    const p = t => [x + 0.5 + (top[0] - x - 0.5) * t, y + 0.6 + (top[1] - y - 0.6) * t]
    const [ax, ay] = p(i / 12), [bx, by] = p((i + 1) / 12), w = i => 0.19 + 0.05 * Math.sin(i * 1.9)
    m.quad([ax - w(i), ay, -1.15], [ax + w(i), ay, -1.1], [bx + w(i + 1), by, -1.1], [bx - w(i + 1), by, -1.15], i % 3 ? red : '#a50f2a')
  }
  for (const [u, v] of [[-1.3, -1.6], [-0.7, -2]]) m.blade([x - 0.2, y - 0.3, -0.95], [x + u, y + v, -0.9], 0.17, red)
  const sash = m.mesh(parent)
  sash.name = 'sash'
  return sash
}

// The edge that catches the light, on everything the knight can stand on.
const lip = (m, width, z = 1.06, color = cream) => m.box(0, -0.03, z, width, 0.06, 0.04, color)

function planks(m, width, depth, z, r) {
  const n = Math.ceil(width / 0.55), w = width / n
  for (let i = 0; i < n; i++) m.box(-width / 2 + (i + 0.5) * w, -0.08, z, w - 0.015, 0.16, depth, choose(r, boards))
}

const builders = {
  landing(m, { y, width }, r) {
    planks(m, width, 2.1, 0, r)
    lip(m, width)
    m.box(0, -0.3, 0.5, width, 0.3, 0.3, wood)
    for (const x of [-3.2, 3.3]) {
      m.box(x, -y / 2, -0.85, 0.32, y, 0.32, beam)
      m.beam([x, -1.3, -0.8], [x - Math.sign(x), -0.3, -0.8], 0.11, oak, 4)
    }
  },
  // An old packing crate, set back so that the knight can walk past it.
  crate(m, { y, width, depth }, r) {
    const n = 4, h = y / n, front = depth + width / 2
    m.box(0, -y / 2, depth, width - 0.12, y - 0.06, width - 0.12, '#7d4a30')
    for (let i = 0; i < n; i++) m.box(0, -h * (i + 0.5), front - 0.05, width - 0.1, h - 0.04, 0.08, choose(r, boards))
    for (let i = 0; i < n; i++) m.box((i - 1.5) * width / n, -0.04, depth, width / n - 0.03, 0.08, width, choose(r, boards))
    for (const side of [-1, 1]) m.box(side * (width / 2 - 0.08), -y / 2, front, 0.16, y, 0.08, oak)
    for (const v of [-0.1, 0.08 - y]) m.box(0, v, front, width, 0.16, 0.08, oak)
    m.beam([0.16 - width / 2, 0.16 - y, front], [width / 2 - 0.16, -0.18, front], 0.07, oak, 4)
    m.box(0, 0.01, front + 0.03, width, 0.05, 0.04, cream)
  },
  belt(m, { y, width }) {
    buffer(m, width)
    m.box(0, -0.07, 0, width, 0.14, 1.7, '#8d4b30')
    lip(m, width, 0.87)
    m.box(0, -0.72, 0, width - 0.6, 0.08, 1.5, '#6f3a2c')
    for (let x = -width / 2 + 0.3; x < width / 2; x += 0.42) m.box(x, 0.006, 0, 0.05, 0.02, 1.5, '#b56b3b')
    for (const side of [-1, 1]) {
      const x = side * (width / 2 - 0.36)
      m.beam([x, -0.4, -0.8], [x, -0.4, 0.8], 0.33, iron, 12)
      m.beam([x, -0.4, 0.8], [x, -0.4, 0.88], 0.17, gold, 8)
      m.box(x, -0.2 - y / 2, -1.15, 0.26, y - 0.3, 0.26, beam)
    }
  },
  gantry(m, { y, width }, r) {
    planks(m, width, 2, 0, r)
    lip(m, width)
    m.box(0, -0.28, 0.75, width, 0.24, 0.16, iron)
    for (const x of [-3, 0, 3]) {
      m.box(x, -y / 2, -0.95, 0.24, y, 0.24, iron)
      if (x < 3) for (const s of [-1, 1]) m.beam([x, -1.5 + s * 0.9, -0.95], [x + 3, -1.5 - s * 0.9, -0.95], 0.06, steel, 4)
    }
  },
  belfry(m, { width }, r) {
    planks(m, width, 2.1, 0, r)
    lip(m, width)
    m.box(0, -0.28, 0.5, width - 0.4, 0.24, 0.3, wood)
    for (const x of [-1, 1]) m.beam([x * 2.1, -0.2, -0.7], [x * 1.2, -1.5, -1.4], 0.13, oak, 4)
  },
  // Hung from the roof on chains, with an old chest at the back.
  cabinet(m, { y, width }, r) {
    planks(m, width, 1.9, 0, r)
    lip(m, width, 0.97, '#fff4aa')
    for (const x of [-1, 1]) m.beam([x * (width / 2 - 0.2), 0, -0.8], [x * (width / 2 - 0.2), roof - y, -0.8], 0.05, gold, 4)
    m.box(0, 0.26, -0.55, 1.1, 0.52, 0.62, '#8d4b30')
    for (const x of [-0.42, 0.42]) m.box(x, 0.27, -0.53, 0.1, 0.55, 0.66, gold)
    m.box(0, 0.78, -0.9, 1.14, 0.6, 0.12, oak, 0, -0.35)
    for (let i = 0; i < 16; i++) m.tube((r() - 0.5) * 0.85, 0.48 + r() * 0.08, -0.55 + (r() - 0.5) * 0.4, 0.1, 0.03, gold, 8)
  },
  stone(m, { width }, r) {
    foundation(m, -width / 2, width / 2, r, 2.1, 0)
    for (let i = 0; i < 16; i++) {
      const x = (r() - 0.5) * width
      m.blade([x, -0.1, 1.08], [x + r() * 0.3 - 0.15, -0.35 - r() * 0.6, 1.14], 0.12, choose(r, moss))
    }
    lip(m, width)
  },
  tunnel(m, { x, width }, r) {
    // The last stretch carries on under the wall.
    const from = -width / 2, to = x + width / 2 === ledges.at(-1).x + ledges.at(-1).width / 2 ? wall.to - x : width / 2
    foundation(m, from, to, r, 6.2, -2.05)
    m.box((from + to) / 2, -0.03, 1.08, to - from, 0.06, 0.04, cream)
  },
}

// Damp boards on courses of stone, down past the bottom of the view.
function foundation(m, from, to, r, depth, z) {
  const n = Math.ceil((to - from) / 1.1), w = (to - from) / n
  for (let i = 0; i < n; i++) m.box(from + (i + 0.5) * w, -0.09, z, w - 0.02, 0.18, depth, choose(r, ['#965c43', '#a4674a', '#8a5140', '#ac7050']))
  for (let row = 0; row < 8; row++) {
    const k = Math.ceil((to - from) / 1.7), v = (to - from) / k
    for (let i = 0; i < k; i++) m.box(from + (i + 0.5) * v, -0.48 - row * 0.62, z, v - 0.03, 0.59, depth - 0.12 + r() * 0.1, choose(r, slate))
  }
}

function pitWater(parent, r) {
  const m = new Cut(), shine = new Cut()
  for (const { from, to } of pits) {
    const width = to - from
    m.box((from + to) / 2, water - 3, -2, width, 6, 6.4, '#1b5365')
    for (let i = 0; i < 60; i++)
      shine.box(from + 0.4 + r() * (width - 1.2), water + 0.02, 1 - r() * 5.6, 0.3 + r() * 0.8, 0.02, 0.06, choose(r, ['#397485', '#7cb7b3']))
  }
  m.mesh(parent)
  return shine.mesh(parent, 0, 0, 0, 'light', false)
}

// The low bar that stops a boot at the left end.
function buffer(m, width) {
  const x = 0.06 - width / 2
  for (const z of [-0.7, 0.7]) m.box(x, 0.17, z, 0.12, 0.34, 0.12, iron)
  m.box(x, 0.36, 0, 0.14, 0.14, 1.7, gold)
}

// A slab that rides the rim of the left gear.
function toothMesh(parent, width) {
  const m = new Cut()
  m.box(0, -0.13, -0.2, width, 0.26, 2.3, steel)
  m.box(0, 0, -0.1, width - 0.2, 0.03, 1.7, '#94838f')
  lip(m, width, 0.97)
  for (const x of [-1, 1]) m.beam([x * (width / 2 - 0.25), -0.02, 0.96], [x * (width / 2 - 0.25), -0.02, 1.02], 0.07, gold, 6)
  return m.mesh(parent)
}

// A stack of iron plates with a board across the top.
function weightMesh(parent, width) {
  const m = new Cut()
  m.box(0, -0.08, 0, width, 0.16, 1.6, '#ffb842')
  lip(m, width, 0.82, '#fff4aa')
  for (let i = 0; i < 3; i++) m.tube(0, -0.42 - i * 0.24, 0, 0.62 - i * 0.05, 0.21, i % 2 ? steel : iron, 14)
  return m.mesh(parent)
}

// The brass plate of a lift or piston. The rod stands behind the tunnel and slides into its cylinder.
function plate(parent, width, rod, stop) {
  const m = new Cut()
  if (stop) buffer(m, width)
  m.box(0, -0.1, 0, width, 0.2, 1.8, '#ffb842')
  lip(m, width, 0.92, '#fff4aa')
  m.box(0, -0.24, -0.4, width - 0.3, 0.12, 1.9, copper)
  if (rod) {
    m.beam([0, -0.2, -1.5], [0, -0.2 - rod, -1.5], 0.17, '#d9c7b0', 8)
    m.beam([0, -0.75, -1.45], [0, -0.25, 0.2], 0.08, iron, 4)
  }
  return m.mesh(parent)
}

function cylinder(m, x, top) {
  m.tube(x, water, -1.5, 0.42, top - water, iron, 12)
  for (const y of [0.15, top - 0.2]) m.tube(x, y, -1.5, 0.49, 0.16, gold, 12)
}

function blockMesh(parent) {
  const m = new Cut()
  m.beam([0, 0.72, -0.2], [0, 0.72, 0.2], 0.34, oak, 12)
  m.beam([0, 0.72, 0.2], [0, 0.72, 0.28], 0.13, gold, 8)
  m.box(0, 0.72, 0, 0.2, 0.92, 0.5, iron)
  let last = [0, 0.3, 0]
  for (let i = 0; i <= 8; i++) {
    const a = 0.2 + i * 0.5, next = [Math.sin(a) * 0.24, 0.04 + Math.cos(a) * 0.24, 0]
    m.beam(last, next, 0.07, i > 6 ? gold : iron, 6)
    last = next
  }
  // A scrap of red cloth warns of it.
  m.blade([0.15, 0.85, 0.3], [0.72, 0.6, 0.3], 0.13, red)
  return m.mesh(parent)
}

// A line stretched between two moving points.
function strand(parent, color, z, size = 0.035) {
  const m = new Cut()
  m.beam([0, 0, 0], [0, 1, 0], size, color, 4)
  const mesh = m.mesh(parent, 0, 0, z)
  return (ax, ay, bx, by) => {
    mesh.position.set(ax, ay, z)
    mesh.scale.y = Math.hypot(bx - ax, by - ay)
    mesh.rotation.z = -Math.atan2(bx - ax, by - ay)
  }
}

// Brass gears on the back wall that turn with the counterweights. Each pair meshes.
function driven(parent) {
  const pairs = [[16.2, 6.9], [27, 6.6], [52, 6.8], [63.6, 6.2]]
  return pairs.flatMap(([x, y]) => [[x, y, 1.5, 12, 1, 0], [x + 2.72, y, 1, 8, -1.5, Math.PI / 8]].map(([x, y, radius, count, turn, offset]) => {
    const m = new Cut()
    gear(m, radius, count, { rim: '#c98438', tooth: gold, spoke: copper, depth: 0.34, offset })
    return { mesh: m.mesh(parent, x, y, -4.3), turn }
  }))
}

function mushrooms(parent, m, r, x, z) {
  const caps = new Cut()
  for (let j = 0; j < 5; j++) {
    const h = 0.24 + r() * 0.5, a = j * 2.4, dx = 0.5 * Math.sin(a), dz = 0.4 * Math.cos(a)
    m.tube(x + dx, 0, z + dz, h * 0.12, h, '#b5dac5', 7)
    caps.rings(dx, h, dz, [[-0.12, h * 0.22], [0, h * 0.55], [h * 0.4, h * 0.14]], 8, ['#f6ffdb', '#53f2cb'])
  }
  caps.mesh(parent, x, 0, z, 'light')
}

// Leaves blow along the ways out, as they do everywhere.
function ends(scene) {
  return [[-2.4, ledges[0].y, -1], [works.end + 2.4, 0, 1]].map(([x, y, dx]) => {
    const g = group(scene, x, y, 0), o = { x, s: 0, dx, ds: 0, quiet: true }
    g.scale.setScalar(0.6)
    wayOut(g, null, o)
    return o
  })
}

export function gearworksScenery(scene, { player, movers, hooks, level }) {
  const r = random(4141), fixed = new Cut()
  shell(scene, r)
  const turning = train(scene, r), sash = prizeSash(scene)
  for (const ledge of ledges) {
    const m = new Cut()
    builders[ledge.part](m, ledge, r)
    m.mesh(scene, ledge.x, ledge.y)
  }
  const ripples = pitWater(scene, r), wheels = driven(scene), ways = ends(scene)
  for (const x of [54, 60.5, 65, 69.5]) mushrooms(scene, fixed, r, x, -2.6 - r())
  glow(scene, 72.5, 1.2, -1.4, 4)

  const loads = movers.map(o => {
    if (o.part === 'tooth') return { o, mesh: toothMesh(scene, o.width) }
    if (o.part === 'weight') return { o, mesh: weightMesh(scene, o.width), ropes: [strand(scene, '#e6ab54', -0.55), strand(scene, '#e6ab54', 0.55)] }
    if (o.part === 'piston') {
      cylinder(fixed, o.x, o.rest - 0.35)
      return { o, mesh: plate(scene, o.width, o.rise + 0.8) }
    }
    // The lift slides on two rails, balanced by a weight on the other end of its chain.
    for (const side of [-1, 1]) fixed.box(o.x + side * (o.width / 2 - 0.15), roof / 2 + 1, -1.05, 0.12, roof - 2, 0.12, iron)
    fixed.beam([o.x + 0.9, roof - 0.2, -1.5], [o.x + 0.9, roof - 0.2, -1.1], 0.55, copper, 12)
    const m = new Cut()
    for (let i = 0; i < 4; i++) m.tube(0, i * 0.24, 0, 0.36, 0.21, i % 2 ? steel : iron, 12)
    return { o, mesh: plate(scene, o.width, 0, true), counter: m.mesh(scene, o.x + 1.45, 0, -1.6), ropes: [strand(scene, gold, -1.1), strand(scene, gold, -1.6)] }
  })
  const blocks = hooks.map(o => ({ o, mesh: blockMesh(scene), rope: strand(scene, '#e6ab54', 0) }))
  fixed.mesh(scene)

  const speck = new Cut()
  for (let i = 0; i < 200; i++) speck.box(r() * 84 - 7, r() * 9, r() * 5 - 4.4, 0.035, 0.035, 0.035, '#fff3d5', r(), r())
  const dust = speck.mesh(scene, 0, 0, 0, 'light', false)
  let speed = player.won ? 1 : 0, spin = 0
  return (dt, reduce) => {
    const t = player.time
    sash.visible = !player.repaired
    for (const { o, mesh, counter, ropes } of loads) {
      // The lift rests on the belt, so draw its plate just above.
      mesh.position.set(o.x, o.y + (counter ? 0.04 : 0), 0)
      if (counter) {
        // As the lift rises the weight sinks by as much.
        counter.position.y = o.rest + o.rise + 1.5 - o.y + 1.8
        ropes[0](o.x + 0.4, o.y, o.x + 0.4, roof - 0.2)
        ropes[1](o.x + 1.45, counter.position.y + 0.9, o.x + 1.45, roof - 0.2)
      } else if (ropes) {
        // The board stays level, so it always matches its footing.
        ropes[0](o.x - o.width / 2 + 0.15, o.y, o.pivot, roof)
        ropes[1](o.x + o.width / 2 - 0.15, o.y, o.pivot, roof)
      }
    }
    for (const { o, mesh, rope } of blocks) {
      mesh.position.set(o.x, o.y, 0)
      rope(o.x, o.y + 1.1, o.pivot, roof)
    }
    const angle = player.repaired ? -t * level.turn : 0
    // The left gear always turns with the platforms it carries.
    turning[0].rotation.z = angle
    if (reduce) return
    turning[1].rotation.z = angle * gears[0].radius / gears[1].radius
    speed += ((player.won ? 1 : 0) - speed) * (1 - Math.exp(-dt * 1.5))
    spin += dt * speed
    for (const { mesh, turn } of wheels) mesh.rotation.z = -spin * turn
    for (const o of ways) o.drift(t)
    ripples.position.set(Math.sin(t * 1.1) * 0.25, Math.sin(t * 2.3) * 0.02, 0)
    dust.position.set(Math.sin(t * 0.3) * 0.6, Math.sin(t * 0.21) * 0.4, 0)
  }
}
