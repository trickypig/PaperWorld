import { Quaternion, Vector3 } from 'three'
import { Cut, TAU, choose, cream, glow, gold, group, ink, red } from '../../../paper.js'
import { lantern } from '../../../village.js'
import { oak, wood } from '../../../clearings/west/farm.js'
import { helmet } from '../../../clearings/oldQuarry/helmet.js'
import { stripes } from '../../../clearings/oldQuarry/camp.js'
import { brass, clay, mauve, parchment, rose, rubble, slate, star, starlight, sunlit, turquoise } from '../../../clearings/oldQuarry/stone.js'
import { anchor, cable, crane, ledges, loop, office, wheels } from './level.js'

const pale = '#8fb8ad', dark = '#527a77', iron = '#3b3040', rope = '#4b2f38'
const planks = ['#c98a52', '#b9753f', '#d79a5e', '#c17f49']
const deep = -10
const find = part => ledges.find(l => l.part === part)
export const mast = find('mast'), jib = find('jib')
const apex = [mast.x, 19, -1.9]

// A rope stretched between two points that can move.
export function line(parent, color = rope, radius = 0.035) {
  const m = new Cut(), up = new Vector3(0, 1, 0), way = new Vector3(), turn = new Quaternion()
  m.beam([0, 0, 0], [0, 1, 0], radius, color, 4)
  const mesh = m.mesh(parent)
  return (a, b) => {
    mesh.position.set(...a)
    way.set(b[0] - a[0], b[1] - a[1], b[2] - a[2])
    mesh.scale.y = way.length()
    mesh.quaternion.copy(turn.setFromUnitVectors(up, way.normalize()))
  }
}

// The knight walks on these. Their front edge catches the light.
function boards(m, r, { x, y, width }, depth = 2.1, z = 0) {
  const count = Math.ceil(width / 0.55), w = width / count
  for (let i = 0; i < count; i++) {
    const u = x - width / 2 + (i + 0.5) * w
    m.box(u, y - 0.08, z, w - 0.015, 0.16, depth, choose(r, planks))
    m.box(u, y - 0.03, z + depth / 2 + 0.01, w - 0.015, 0.06, 0.03, cream)
  }
}

// Legs and crossed braces down into the pit.
function trestle(m, x, top, z, half, bottom = deep, spread = 0.05) {
  const at = (side, y) => x + side * (half + (top - y) * spread)
  for (const side of [-1, 1]) m.beam([at(side, bottom), bottom, z], [at(side, top), top, z], 0.13, wood, 5)
  for (let y = top - 0.5, k = 0; y - 2.2 > bottom; y -= 2.2, k++) {
    const side = k % 2 ? 1 : -1
    m.beam([at(side, y), y, z + 0.1], [at(-side, y - 2.2), y - 2.2, z + 0.1], 0.07, oak, 4)
    m.box(x, y, z + 0.06, (at(1, y) - x) * 2 + 0.3, 0.14, 0.14, oak)
  }
}

export function footings(parent, r) {
  const m = new Cut()
  const scaffold = find('scaffold'), deck = find('deck')
  boards(m, r, scaffold)
  trestle(m, scaffold.x, scaffold.y - 0.2, 0.55, scaffold.width / 2 - 0.25)
  trestle(m, scaffold.x, scaffold.y - 0.2, -0.75, scaffold.width / 2 - 0.25)
  boards(m, r, deck)
  for (const u of [-1.9, 1.9]) trestle(m, deck.x + u, deck.y - 0.2, -0.6, 0.75)
  m.box(deck.x, deck.y - 0.34, 0.75, deck.width, 0.32, 0.24, wood)
  stripes(m, deck.x, deck.y - 0.34, 0.84, deck.width - 0.3, 0.24, 14)
  // Hats left on their pegs when everyone went home.
  for (const side of [-1, 1]) m.box(deck.x - 1.9 + side * 0.75, deck.y + 0.95, -1.05, 0.12, 1.9, 0.12, wood)
  m.box(deck.x - 1.9, deck.y + 1.6, -1.05, 1.9, 0.2, 0.1, oak)
  for (const [i, color] of [brass, turquoise].entries()) helmet(m, deck.x - 2.3 + i * 0.8, deck.y + 1.55, -0.8, color)
  for (const [i, beam] of ledges.filter(l => l.part === 'beam').entries()) {
    const { x, y, width, depth: z = 0 } = beam, back = i < 2 ? -7 : z - 1.4
    // Squared timbers, end on.
    for (const side of [-1, 1]) {
      m.box(x + side * width / 4, y - 0.24, (back + z + 1) / 2, width / 2 - 0.03, 0.48, z + 1 - back, side > 0 ? planks[0] : planks[1])
      m.box(x + side * width / 4, y - 0.24, z + 1.01, width / 2 - 0.1, 0.4, 0.04, '#ecc793')
      m.box(x + side * width / 4, y - 0.24, z + 1.04, width / 2 - 0.42, 0.2, 0.02, '#c98a52')
    }
    m.box(x, y - 0.24, z + 0.5, width + 0.1, 0.54, 0.14, iron)
    if (i < 2) for (const side of [-1, 1]) m.beam([x + side * 0.4, y - 3, -6.6], [x + side * 0.4, y - 0.4, -2.4], 0.11, wood, 5)
    else trestle(m, x, y - 0.45, z, width / 2 - 0.2)
  }
  m.mesh(parent)
}

// A timber boom holds each slab over the drop. The last one hangs from the crane itself.
export function booms(parent, slabs) {
  const m = new Cut()
  slabs.forEach(({ pivot: [x, y] }, i) => {
    if (i < slabs.length - 1) {
      m.beam([x, deep, -4.6], [x, y + 1, -4.2], 0.24, wood, 6, 0.18)
      m.beam([x, y + 0.1, -4.6], [x, y + 0.1, 0.4], 0.15, oak, 5)
      m.beam([x, y - 2.4, -4.4], [x, y, -1.4], 0.1, oak, 4)
      m.beam([x, y + 1, -4.2], [x, y + 0.2, 0.2], 0.03, rope, 4)
    }
    m.beam([x, y, -0.15], [x, y, 0.15], 0.24, brass, 12)
  })
  m.mesh(parent)
}

export function slab(parent, r, width, great = false) {
  const m = new Cut(), thick = great ? 0.8 : 0.55, half = width / 2
  m.box(0, -0.06, 0, width, 0.12, great ? 2.3 : 2, starlight)
  const n = Math.ceil(width / 0.7), w = width / n
  for (let i = 0; i < n; i++) {
    const u = -half + (i + 0.5) * w
    m.box(u, -0.12 - thick / 2, 0, w + 0.01, thick, (great ? 2.2 : 1.9) - r() * 0.1, choose(r, sunlit))
    // Gold foil shows where the stone was split.
    m.box(u, -0.2 - thick * (0.3 + r() * 0.3), great ? 1.1 : 0.96, w * 0.8, 0.05 + r() * 0.05, 0.03, gold, (r() - 0.5) * 0.2)
  }
  for (const side of [-1, 1]) m.box(side * (half - 0.3), -0.12 - thick / 2, 0, 0.13, thick + 0.1, great ? 2.36 : 2.06, iron)
  if (great) star(m, 0, -0.55, 1.17, 0.36, starlight, { up: true })
  return m.mesh(parent)
}

// Two wheels, a chain and a truss between them. Only the wheels turn; the buckets are the platforms.
export function haulage(parent) {
  const frame = new Cut(), { low, high, radius } = wheels, back = -1.45
  for (const side of [-1, 1]) frame.beam([low.x, low.y + side * 0.35, back - 0.1], [high.x, high.y + side * 0.35, back - 0.1], 0.09, turquoise, 5)
  for (let i = 0; i < 9; i++) {
    const at = (t, side) => [low.x + (high.x - low.x) * t, low.y + (high.y - low.y) * t + side * 0.35, back - 0.1]
    frame.beam(at(i / 9, i % 2 ? 1 : -1), at((i + 1) / 9, i % 2 ? -1 : 1), 0.05, pale, 4)
  }
  for (const { x, y } of [low, high]) trestle(frame, x, y, back - 0.35, 0.5)
  for (let i = 0; i < 90; i++) frame.beam([...cable(i / 90 * loop), back + 0.25], [...cable((i + 1) / 90 * loop), back + 0.25], 0.055, iron, 4)
  frame.mesh(parent)
  return [low, high].map(({ x, y }) => {
    const m = new Cut(), rim = a => [Math.sin(a) * (radius - 0.12), Math.cos(a) * (radius - 0.12), 0]
    for (let i = 0; i < 20; i++) m.beam(rim(i * TAU / 20), rim((i + 1) * TAU / 20), 0.12, i % 4 ? brass : gold, 6)
    for (let i = 0; i < 6; i++) m.beam([0, 0, 0], rim(i * TAU / 6), 0.07, turquoise, 5)
    m.beam([0, 0, -0.2], [0, 0, 0.24], 0.3, brass, 10)
    return m.mesh(parent, x, y, back + 0.05)
  })
}

export function bucket(parent, r, width) {
  const m = new Cut(), w = width / 2
  // Ore packed level with the rim.
  m.rings(0, -0.86, 0, [[0, w * 0.6, 0.55], [0.72, w * 0.97, 0.86]], 10, '#8d5b41', TAU / 20)
  for (const [y, k, tone] of [[-0.62, 0.8, iron], [-0.17, 1, starlight]]) m.rings(0, y, 0, [[0, w * k, 0.88 * k], [0.13, w * k, 0.88 * k]], 10, tone, TAU / 20)
  m.rings(0, -0.06, 0, [[0, w * 0.95, 0.83], [0.05, w * 0.9, 0.78]], 10, mauve, TAU / 20)
  for (let i = 0; i < 16; i++) {
    const a = r() * TAU, d = Math.sqrt(r()) * 0.8
    m.rings(Math.sin(a) * d * w, -0.08, Math.cos(a) * d * 0.72, [[0, 0.2], [0.1, 0.13], [0.14, 0.04]], 5, choose(r, ['#8d7a86', rose, clay, '#6f5f74', gold]), a)
  }
  star(m, 0, -0.44, 0.86, 0.2, starlight, { up: true })
  // The arm that holds it to the chain.
  m.beam([0, -0.3, -0.7], [0, 0, -1.2], 0.08, iron, 5)
  return m.mesh(parent)
}

function truss(m, a, b, high, n, z) {
  const at = (t, up) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + up, z]
  m.beam(at(0, 0), at(1, 0), 0.09, turquoise, 5)
  m.beam(at(0, high), at(1, high), 0.09, turquoise, 5)
  for (let i = 0; i < n; i++) m.beam(at(i / n, i % 2 ? high : 0), at((i + 1) / n, i % 2 ? 0 : high), 0.055, pale, 4)
}

// Skyline cable from the top of the mast to the shrine side. The great slab and the office hang from it.
const far = [108, 18.4, -2.4]
export function skyline(x) {
  const t = (x - apex[0]) / (far[0] - apex[0])
  return [x, apex[1] + (far[1] - apex[1]) * t - 4.4 * t * (1 - t), apex[2] + (far[2] - apex[2]) * t]
}

export function tower(parent, r) {
  const m = new Cut(), { x, y, width } = mast, half = width / 2 - 0.35
  for (const z of [-0.95, 0.85]) {
    for (const side of [-1, 1]) m.beam([x + side * (half + 0.9), deep, z], [x + side * half, y - 0.2, z], 0.17, turquoise, 6)
    for (let k = 0; k < 9; k++) {
      const top = y - 0.4 - k * 2.2, low = top - 2.2, side = k % 2 ? 1 : -1
      const at = v => half + (y - v) * 0.045
      m.beam([x + side * at(top), top, z], [x - side * at(low), low, z], 0.09, pale, 4)
      m.box(x, top, z, at(top) * 2, 0.16, 0.16, dark)
    }
  }
  boards(m, r, mast, 2.3)
  boards(m, r, jib, 1.7)
  for (const z of [-0.7, 0.7]) truss(m, [jib.x - jib.width / 2, y - 1.15], [jib.x + jib.width / 2, y - 1.15], 0.9, 12, z)
  stripes(m, jib.x + jib.width / 2 - 0.9, y - 0.36, 0.86, 1.8, 0.3, 5)
  // A rope rail along the back.
  for (let u = mast.x - 1.9; u < jib.x + jib.width / 2; u += 1.6) {
    m.box(u, y + 0.5, -0.92, 0.1, 1, 0.1, wood)
    if (u + 1.6 < jib.x + jib.width / 2) m.beam([u, y + 0.92, -0.92], [u + 1.6, y + 0.92, -0.92], 0.03, parchment, 4)
  }
  // The mast goes on up behind the deck, with a counterweight on the short arm.
  for (const side of [-1, 1]) m.beam([x + side * 1.1, y - 0.4, -1.9], [x + side * 0.16, apex[1], -1.9], 0.15, turquoise, 6)
  for (let k = 0; k < 5; k++) {
    const at = v => 1.1 - (v - y) * 0.115, low = y + 0.3 + k * 1.55, side = k % 2 ? 1 : -1
    m.beam([x + side * at(low), low, -1.9], [x - side * at(low + 1.55), low + 1.55, -1.9], 0.07, pale, 4)
  }
  m.box(x, apex[1], -1.9, 0.8, 0.4, 0.8, brass)
  const arm = [crane.movers.filter(o => o.part === 'slab').at(-1).pivot[0] - 2.6, 16.95]
  truss(m, [arm[0], arm[1]], [x, arm[1]], 0.8, 9, -0.9)
  truss(m, [arm[0], arm[1]], [x, arm[1]], 0.8, 9, 0.5)
  m.box(arm[0] + 0.7, arm[1] - 0.45, -0.2, 1.5, 1.5, 1.5, mauve)
  stripes(m, arm[0] + 0.7, arm[1] - 0.45, 0.58, 1.3, 0.34, 4)
  m.beam([arm[0] + 0.4, arm[1] + 0.8, -0.9], apex, 0.05, iron, 4)
  m.beam([jib.x + jib.width / 2 - 0.4, y, -0.8], apex, 0.05, iron, 4)
  m.beam([jib.x, y, -0.8], apex, 0.05, iron, 4)
  // The driver's cab, with the kettle still on the sill.
  m.box(x - 1.15, y + 1.05, -1.75, 1.7, 2.1, 1.1, turquoise)
  m.box(x - 1.15, y + 1.35, -1.18, 1.15, 0.85, 0.06, '#ffd98a')
  for (const u of [-0.6, 0, 0.6]) m.box(x - 1.15 + u, y + 1.35, -1.14, 0.07, 0.9, 0.06, dark)
  m.box(x - 1.15, y + 2.2, -1.7, 2, 0.16, 1.5, brass)
  m.tube(x - 0.85, y + 0.96, -1.08, 0.12, 0.18, red, 8, 0.09)
  m.mesh(parent)
  glow(parent, x - 1.15, y + 1.35, -1, 2.2)
  // The cable, its far post and the anchor waiting for a thread.
  const c = new Cut()
  for (let u = apex[0]; u < far[0] - 0.1; u += 1.6) c.beam(skyline(u), skyline(Math.min(far[0], u + 1.6)), 0.06, iron, 4)
  c.beam([far[0], deep, far[2]], [far[0], far[1] + 0.4, far[2]], 0.24, wood, 6)
  const [ax, top, az] = skyline(anchor.x)
  c.beam([ax, top, az], [ax, anchor.y + 0.7, 0], 0.06, iron, 5)
  c.mesh(parent)
  const hung = group(parent, anchor.x, anchor.y, 0), a = new Cut()
  hung.name = 'anchor'
  for (let i = 0; i < 12; i++) {
    const at = k => [Math.sin(k * TAU / 12) * 0.24, 0.5 + Math.cos(k * TAU / 12) * 0.24, 0]
    a.beam(at(i), at(i + 1), 0.07, gold, 5)
  }
  a.beam([0, 0.28, 0], [0, -0.75, 0], 0.09, brass, 6)
  a.box(0, 0.05, 0, 0.75, 0.12, 0.12, brass)
  for (const side of [-1, 1]) {
    a.beam([0, -0.75, 0], [side * 0.42, -0.58, 0], 0.09, brass, 6)
    a.beam([side * 0.42, -0.58, 0], [side * 0.6, -0.22, 0], 0.08, gold, 6, 0.03)
  }
  a.mesh(hung)
  glow(hung, 0, 0, 0.1, 2.4)
  return hung
}

// The foreman's office was lifted out of reach. The lamp is still lit.
export function hangingOffice(parent, r) {
  const m = new Cut(), { x, y, width } = office
  boards(m, r, office, 2)
  m.box(x, y - 0.32, 0, width, 0.3, 1.7, wood)
  for (const u of [-1, 1]) for (const z of [-0.85, 0.85]) m.beam([x + u * (width / 2 - 0.25), y - 0.2, z], skyline(x + u * 1.6), 0.045, iron, 4)
  const cx = x + 0.9
  m.box(cx, y + 1.1, -0.35, 3.4, 2.2, 1.2, '#b9753f')
  for (let i = 0; i < 5; i++) m.box(cx, y + 0.25 + i * 0.44, 0.27, 3.42, 0.04, 0.03, wood)
  for (const u of [-1.7, 1.7]) m.box(cx + u, y + 1.1, 0.26, 0.16, 2.2, 0.16, wood)
  m.box(cx + 0.6, y + 1.3, 0.28, 1.3, 0.95, 0.05, '#ffe08e')
  m.box(cx + 0.6, y + 1.3, 0.31, 0.07, 0.95, 0.05, wood)
  m.box(cx + 0.6, y + 1.3, 0.31, 1.3, 0.07, 0.05, wood)
  m.box(cx - 0.9, y + 0.88, 0.28, 0.85, 1.75, 0.06, turquoise)
  m.tube(cx - 0.62, y + 0.85, 0.34, 0.06, 0.06, gold, 6)
  for (const side of [-1, 1]) m.box(cx, y + 2.42, -0.35 + side * 0.44, 3.9, 0.12, 1.15, side > 0 ? '#a34a35' : '#7e3830', 0, side * 0.5)
  star(m, cx - 0.9, y + 2.02, 0.33, 0.17, starlight, { up: true })
  // Papers on a desk by the edge, weighed down with a helmet.
  m.box(x - 1.9, y + 0.62, -0.4, 1.2, 0.1, 0.7, oak)
  for (const u of [-0.5, 0.5]) m.box(x - 1.9 + u, y + 0.3, -0.4, 0.1, 0.6, 0.55, wood)
  for (let i = 0; i < 4; i++) m.box(x - 2.05 + i * 0.1, y + 0.69 + i * 0.015, -0.35, 0.36, 0.014, 0.44, cream, 0, 0, r())
  helmet(m, x - 1.6, y + 0.68, -0.4, brass)
  m.mesh(parent)
  glow(parent, cx + 0.6, y + 1.3, 0.5, 3)
  lantern(parent, x - 2.75, y + 1.3, 0.2, 0.6)
}

// Struck once, the lever throws over and lets the great slab go.
export function brake(parent) {
  const { x, y } = crane.bell, g = group(parent, x, y, -0.62), m = new Cut(), l = new Cut()
  m.box(0, 0.22, 0, 1.1, 0.44, 0.7, dark)
  stripes(m, 0, 0.22, 0.3, 1, 0.26, 5)
  m.beam([0, 0.55, -0.3], [0, 0.55, 0.3], 0.26, brass, 12)
  m.mesh(g)
  const lever = group(g, 0, 0.55, 0.12)
  lever.name = 'brake'
  l.beam([0, 0, 0], [0, 1.55, 0], 0.075, iron, 6)
  l.beam([0, 1.25, 0], [0, 1.75, 0], 0.12, red, 7)
  l.beam([0, 1.75, 0], [0, 1.85, 0], 0.15, gold, 8)
  l.mesh(lever)
  lever.scale.setScalar(1.25)
  glow(g, 0, 1.5, 0.3, 2.2)
  return lever
}

// A speck of gold with six quick legs, and somewhere it would like you to see.
export function starMite(parent) {
  const g = group(parent), m = new Cut()
  g.name = 'mite'
  star(m, 0, 0.12, 0, 0.15, starlight, { up: true })
  star(m, 0, 0.12, 0.04, 0.08, gold, { up: true })
  for (const side of [-1, 1]) for (const k of [0, 1]) m.beam([side * 0.06, 0.08, 0], [side * (0.13 + k * 0.05), 0, 0.03], 0.014, ink, 3)
  m.mesh(g, 0, 0, 0, 'light', false)
  glow(g, 0, 0.12, 0, 0.75)
  return g
}
