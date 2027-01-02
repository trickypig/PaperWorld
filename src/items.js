import { Cut, cream, glow, gold, group, ink, red, shadow, TAU } from './paper.js'
import { questLantern } from './village.js'
import { wayOut } from './wayOut.js'
import { questGate } from './arches.js'
import { postman } from './actors/postman.js'
import { villager } from './actors/villagers.js'
import { healingApple } from './clearings/orchard/diorama.js'
import { heartPiece, moveHeart } from './clearings/pool/diorama.js'
import { gateProgress } from './gate.js'
import { center, pathOpen, zones } from './story.js'
import { skies } from './skies.js'

function fountain(root) {
  const m = new Cut(),
    water = new Cut()
  const c = '#956259',
    edge = '#ddb18b'
  m.tube(0, 0.015, 0, 1.74, 0.184, c, 16)
  m.tube(0, 0.19, 0, 1.56, 0.45, c, 16, 1.611)
  m.tube(0, 0.64, 0, 1.698, 0.122, edge, 16)
  water.tube(0, 0.763, 0, 1.51, 0.024, '#65d0d8', 16)
  m.tube(0, 0.77, 0, 0.29, 1.17, c, 10, 0.19)
  for (let j = 0; j < 2; j++) {
    const y = 1.282 + j * 0.638,
      rad = 1.036 - j * 0.448
    m.tube(0, y - 0.258, 0, 0.206, 0.259, c, 12, rad)
    m.tube(0, y, 0, rad + 0.058, 0.112, edge, 12)
    water.tube(0, y + 0.112, 0, rad, 0.021, '#70e0ed', 12)
    for (let k = 0; k < 7; k++) {
      const a = (k * TAU) / 7,
        p = (t) => [
          (rad + t * 0.298) * Math.sin(a),
          y + 0.135 - t * t * 0.626,
          (rad + t * 0.298) * Math.cos(a),
        ]
      for (let n = 0; n < 6; n++)
        water.beam(p(n / 6), p((n + 1) / 6), 0.027 + n * 0.004, n % 2 ? '#b8e9ef' : '#fbfff4', 5)
    }
  }
  m.tube(0, 2.04, 0, 0.147, 0.266, gold)
  m.sprig(0, 2.18, 0.013, 0.91)
  m.mesh(root)
  water.mesh(root, 0, 0, 0, 'light')
}

function paperLetter(g, b) {
  b.box(0, 0, 0, 0.626, 0.465, 0.046, '#fff2c2')
  b.triangle([-0.308, 0.239, 0.024], [0.307, 0.239, 0.024], [0, -0.063, 0.059], '#df9b41')
  b.beam([0, 0, 0.042], [0, 0, 0.096], 0.088, red)
  glow(g, 0, 0, 0, 1.73)
}

function bell(g, b, { n }) {
  for (const s of [-1, 1]) b.box(s * 0.784, 1.22, 0, 0.174, 2.441, 0.199, '#72412e')
  b.box(0, 2.365, 0, 2.099, 0.188, 0.29, '#6d3928')
  const k = 1 - ((n || 1) - 1) * 0.18
  b.tube(0, 1.835, 0, 0.047, 0.499, ink)
  b.rings(
    0,
    1.89,
    0,
    [
      [-1 * k, 0.721 * k],
      [-0.758 * k, 0.531 * k],
      [-0.265 * k, 0.402 * k],
      [0, 0.199 * k],
    ],
    12,
    ['#f39222', gold, cream],
  )
  b.tube(0, 1.88 - k * 1.163, 0, 0.119, 0.196, gold)
}

// Movements shared by several items.
const bob = (model, { s }, t) => (model.position.y = 0.94 + Math.sin(t * 3 + s) * 0.105)
function flutter(o, { t }) {
  bob(o.model, o, t)
  o.model.rotation.y = Math.sin(t) * 0.5
}
function breathe(o, { t }) {
  o.model.rotation.z = Math.sin(t * 2 + o.s) * 0.025
}

// Everything an area's `points` can place on the road, plus coins and the gate.
//   build(g, b, o, i)   add the model of item `o` in area `i` to the group `g`. Anything cut
//                       from `b` is added for you, as glowing paper if `light` is set.
//   move(o, scene)      optional, every frame while in view. It can return a height for the marker.
//   marker              height of the quest marker, when it isn't 2.94
//   stays               still there after it is used
//   clears              hidden once the knight has passed, so it can't block the camera
//
// `scene` has p (the save), z (the area), t, dt, done (already used), reduce (less motion) and spark().
export const itemLooks = {
  path: { build: (g, b, o, i) => wayOut(g, b, o, skies[zones[i]?.sky]?.blown), move: (o, { t, reduce }) => o.drift(reduce ? 0 : t) },
  gate: {
    build(g, b, o, i) {
      o.open = 0
      o.halfWidth = zones[i].gateWidth ?? zones[i].width * 0.75
      o.animateGate = questGate(g, o.halfWidth, zones[i].sky)
    },
    move(o, { p, dt, reduce, spark }) {
      const open = gateProgress(o, p, dt, reduce)
      if (open !== o.open) {
        if (o.open < 0.18 && open >= 0.18) spark(o.x, o.s - 0.5, 2.28, 24)
        o.open = open
        o.animateGate(open)
      }
      return 3.6 - 1.7 * open
    },
  },
  bram: { stays: true, marker: 2.58, build: (g, b, o) => villager(g, 'bram', o.x), move: breathe },
  pip: { stays: true, build: (g, b, o) => villager(g, 'pip', o.x), move: breathe },
  miller: { stays: true, build: (g, b, o) => villager(g, 'miller', o.x), move: breathe },
  miner: { stays: true, build: (g, b, o) => villager(g, 'miner', o.x), move: breathe },
  well: {
    stays: true,
    clears: true,
    build(g, b, o, i) {
      fountain(g)
      g.scale.setScalar(zones[i].grandFountain ? 1 : 0.61)
      shadow(g, 0, 0, 4)
    },
  },
  chest: {
    build(g, b) {
      b.box(0, 0.367, 0, 1.13, 0.653, 0.78, '#783720')
      b.box(0, 0.727, 0, 1.16, 0.216, 0.828, red)
      for (const s of [-1, 1]) b.box(0.423 * s, 0.46, 0, 0.119, 0.831, 0.873, gold)
      b.box(0, 0.582, 0, 1.217, 0.076, 0.865, gold)
      b.box(0, 0.539, 0.447, 0.182, 0.209, 0.073, cream)
      shadow(g, 0, 0, 1.8)
    },
  },
  fork: {
    build(g, b, o, i) {
      b.tube(0, 0, 0, 0.098, 2.47, '#512730')
      b.tube(0, 2.47, 0, 0.113, 0.23, gold, 5, 0.01)
      b.box(0, 1.77, 0, 1.47, 0.637, 0.182, '#183555')
      b.box(0, 1.77, 0.099, 1.38, 0.563, 0.04, '#167b97')
      const sign = Math.sign(o.x - center(i, o.s))
      b.triangle([sign * 0.73, 1.44, 0.08], [sign * 0.73, 2.106, 0.08], [sign * 1.102, 1.77, 0.08], '#19a9b2')
      b.sprig(0, 1.53, 0.14, 0.486, cream)
      for (const a of [-1, 1]) b.blade([a * 0.445, 1.64, 0.14], [a * 0.445, 1.89, 0.14], 0.069, gold)
      shadow(g, 0, 0, 1.24)
    },
  },
  apple: { build: healingApple },
  heartPiece: {
    build: heartPiece,
    move: (o, { p, t, reduce }) => moveHeart(o.model, p, reduce ? 0 : t),
  },
  ember: {
    marker: 2.1,
    build(g, b) {
      b.rings(
        0,
        0,
        0,
        [
          [0, 0.48],
          [0.312, 0.326],
          [0.522, 0.418],
        ],
        7,
        '#401d31',
      )
      b.tube(0, 0.522, 0, 0.451, 0.089, gold, 7)
      for (const a of [-1, 0, 1])
        b.blade([0, 0.597, 0.05], [a * 0.29, a ? 1.26 : 1.68, 0.04], 0.195, a ? '#ff871d' : '#ffffa1')
      glow(g, 0, 1.043, 0.37, 3.02)
    },
  },
  lamp: {
    stays: true,
    clears: true,
    build(g, b, o) {
      o.animateLamp = questLantern(g)
    },
    move: (o, { z, t, done, reduce }) => o.animateLamp(done !== !!z.inkLamps, t, reduce) + 0.44,
  },
  coin: {
    light: true,
    build(g, b) {
      b.beam([0, 0, -0.028], [0, 0, 0.028], 0.172, gold, 10)
      b.blade([0, -0.117, 0.033], [0, 0.118, 0.033], 0.091, cream)
    },
    move(o, { t }) {
      bob(o.model, o, t)
      o.model.rotation.y = t * 2 + o.s
    },
  },
  letter: { marker: 1.68, build: paperLetter, move: flutter },
  page: { build: paperLetter, move: flutter },
  chime: {
    stays: true,
    clears: true,
    build: bell,
    move(o, { done }) {
      o.model.scale.y = done ? 0.51 : 1
    },
  },
  bell: { stays: true, clears: true, build: bell },
  // Drawn with the clearing, because the wind works all of the doors.
  mailbox: { build() {} },
  grate: { build() {} },
  starfall: { build() {} },
  sundial: { build() {} },
  // Drawn with the sheet it lights.
  rush: { stays: true, marker: 2.5, build() {} },
  // His nest is part of the scene.
  drafts: { stays: true, marker: 1.5, build() {} },
  milestone: { stays: true, marker: 1.6, build() {} },
  sedge: { stays: true, marker: 2.58, build: (g, b, o) => villager(g, 'sedge', o.x), move: breathe },
  teasel: { stays: true, marker: 2.1, build: (g, b, o) => villager(g, 'teasel', o.x), move: breathe },
  // He goes off on his round. See clearings/postmansFord/round.js.
  dace: {
    stays: true,
    marker: 2.75,
    build(g, b, o) {
      o.animate = postman(g)
      shadow(g, 0, 0, 1.35)
    },
    move(o, { t, p, reduce }) {
      o.model.position.set(o.x, 0, -o.s)
      if (o.dace) o.animate(o.dace, t, reduce, p.flags['60read'])
    },
  },
  // These three are drawn with the Ford.
  snail: { stays: true, marker: 1.3, build() {} },
  ledger: { stays: true, marker: 1.9, build() {} },
  sealed: { build() {} },
  // These are drawn with the Long Punt.
  mooring: { stays: true, marker: 1.5, build() {} },
  // Part of the scenery. See side/levels/blottingBeds.
  kiln: { stays: true, build() {} },
  notice: { stays: true, marker: 2.1, build() {} },
  kettle: { stays: true, marker: 1.7, build() {} },
  withy: { stays: true, marker: 2.58, build: (g, b, o) => villager(g, 'withy', o.x), move: breathe },
  guardian: { build() {} },
  sunLeaf: { build() {} },
  snowbells: { build() {} },
  cairn: { build() {} },
  oona: { marker: 3.45, build() {} },
  waystar: { marker: 3.84, build() {} },
}

export function makeItem(parent, o, i) {
  const { build, light } = itemLooks[o.type]
  const g = group(parent, o.x, 0, -o.s),
    b = new Cut()
  build(g, b, o, i)
  if (b.pos.length) b.mesh(g, 0, 0, 0, light ? 'light' : undefined)
  return g
}

// Move an item, or hide it. Returns the height for its quest marker while it can be seen.
export function moveItem(o, scene) {
  const { p } = scene
  const { move, marker = 2.94, stays, clears } = itemLooks[o.type]
  const done = !!p.flags[o.id]
  const near = scene.z.diorama || (o.s > p.s - 3.65 && o.s - p.s < 35)
  const blocking = !scene.z.diorama && clears && o.s < p.s - 1 && Math.abs(o.x - p.x) < 1.45
  o.model.visible = near && (!done || !!stays) && !blocking && (o.type !== 'path' || pathOpen(p, o.path))
  if (o.model.visible) return move?.(o, { ...scene, done }) ?? marker
}
