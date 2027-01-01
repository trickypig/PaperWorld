import { Cut, TAU, cream, gold, ink } from '../paper.js'
import { brass, clay, rose, slate, turquoise } from '../clearings/oldQuarry/stone.js'
import { facePath } from './shared.js'
import { walkingBeast } from './walking.js'

const hide = '#a9675f', belly = '#d9a78b', dark = '#663d36', size = 1.08

// A strap around the barrel of the body, which lies along z.
function strap(m, z, rx, ry, y, width) {
  const at = j => [rx * Math.sin(j * TAU / 12), y + ry * Math.cos(j * TAU / 12), z]
  for (let j = 0; j < 12; j++) m.beam(at(j), at(j + 1), width, slate, 4)
}

function hog(m) {
  m.rings(0, 0, -0.14, [[0.33, 0.33, 0.5], [0.58, 0.6, 0.82], [0.9, 0.58, 0.8], [1.08, 0.31, 0.5]], 9, [belly, hide, rose])
  m.rings(0, 0, 0.52, [[0.36, 0.24, 0.24], [0.6, 0.45, 0.42], [0.87, 0.41, 0.34], [1.02, 0.22, 0.2]], 8, [belly, hide, rose])
  // A bristly ridge, clipped short.
  for (let i = 0; i < 5; i++) m.blade([0, 1.02, 0.3 - i * 0.2], [0, 1.24 - i * 0.02, 0.14 - i * 0.2], 0.1, dark, [0, 0, 0], [1, 0, 0])
  for (const side of [-1, 1]) {
    // Ears folded over at the tip.
    m.blade([side * 0.2, 0.92, 0.5], [side * 0.6, 1.2, 0.36], 0.16, hide)
    m.blade([side * 0.5, 1.12, 0.4], [side * 0.68, 0.94, 0.52], 0.12, belly)
  }
  strap(m, 0.2, 0.61, 0.42, 0.72, 0.055)
  strap(m, -0.42, 0.58, 0.4, 0.72, 0.045)
  // The ring that used to hook onto a tub.
  for (let j = 0; j < 8; j++) {
    const at = i => [0.13 * Math.sin(i * TAU / 8), 1.16 + 0.13 * Math.cos(i * TAU / 8), -0.42]
    m.beam(at(j), at(j + 1), 0.035, brass, 4)
  }
}

// As broad as its shoulders and as flat as a shovel.
function shovel(parent) {
  const m = new Cut()
  m.beam([0, 0.02, -0.12], [0, -0.05, 0.2], 0.3, hide, 8, 0.34)
  // The scoop slopes forward, so it shows from above as well as from in front.
  const slope = Math.atan2(0.46, 0.56), along = (t, w) => [w, 0.16 - 0.56 * t, 0.22 + 0.46 * t]
  m.quad(along(0, -0.5), along(0, 0.5), along(1, 0.7), along(1, -0.7), clay)
  m.quad([-0.5, 0.1, 0.14], [0.5, 0.1, 0.14], [0.66, -0.42, 0.56], [-0.66, -0.42, 0.56], hide)
  m.box(0, 0.17, 0.2, 1.04, 0.1, 0.14, rose, 0, -slope)
  m.box(0, -0.4, 0.69, 1.46, 0.1, 0.16, turquoise, 0, -slope)
  for (const side of [-1, 1]) {
    m.beam(along(0, side * 0.5), along(1, side * 0.7), 0.065, turquoise, 4)
    m.box(side * 0.16, -0.05, 0.44, 0.14, 0.2, 0.05, ink, 0, -slope)
    m.beam([side * 0.52, -0.18, 0.3], [side * 0.86, 0.1, 0.42], 0.075, cream, 6, 0.012)
  }
  const mesh = m.mesh(parent)
  mesh.name = 'snout'
  return mesh
}

function eyes(parent, shut) {
  const m = new Cut()
  for (const side of [-1, 1]) {
    if (shut) m.box(side * 0.25, 0.8, 0.86, 0.17, 0.035, 0.05, ink, side * -0.2)
    else {
      m.box(side * 0.25, 0.81, 0.85, 0.16, 0.15, 0.05, cream)
      m.box(side * 0.23, 0.8, 0.88, 0.08, 0.1, 0.04, ink)
      m.box(side * 0.25, 0.91, 0.86, 0.22, 0.05, 0.07, dark, side * 0.35)
    }
  }
  const mesh = m.mesh(parent)
  mesh.name = shut ? 'asleep' : 'eyes'
  return mesh
}

function build(root, shape, m) {
  hog(m)
  const walk = walkingBeast(root, shape, '#8d544f', slate, true)
  const snout = shovel(shape), open = eyes(shape, false), shut = eyes(shape, true)
  const puff = new Cut(), ring = new Cut()
  puff.rings(0, 0, 0, [[-0.12, 0.06], [0, 0.17], [0.13, 0.07]], 7, ['#ecd0b4', cream])
  const puffs = [-1, 1].map(side => Object.assign(puff.mesh(root, 0, 0, 0, undefined, false), { side }))
  for (let j = 0; j < 5; j++) {
    const a = j * TAU / 5
    ring.blade([0.5 * Math.sin(a), 0, 0.5 * Math.cos(a)], [0.5 * Math.sin(a), 0.3, 0.5 * Math.cos(a)], 0.12, gold)
  }
  const stars = ring.mesh(root, 0, 1.5, 0.45, 'light')
  stars.name = 'stars'
  let drop = 0
  return (f, dt, t, reduce) => {
    // Its legs haven't noticed there is nothing under them.
    if (f.fall) f.walked += dt * 9
    walk(f, dt, t, reduce)
    const asleep = !f.awake && !f.charge && !f.trot && !f.fall
    const rest = f.charge?.rest, warning = f.wind > 0, low = asleep || warning || f.charge && !rest
    drop = reduce || warning ? +!!low : drop + (low - drop) * (1 - Math.exp(-dt * 12))
    snout.position.set(0, 0.62 - 0.24 * drop, 0.86 + 0.06 * drop)
    snout.rotation.x = 0.22 * drop
    open.visible = !asleep
    shut.visible = asleep
    if (asleep) {
      shape.position.y -= 0.1
      const breath = reduce ? 0 : Math.sin(t * 1.7) * 0.022
      shape.scale.set(1 + breath, 1 + breath, 1)
    } else shape.scale.setScalar(1)
    // Two snorts before it goes.
    for (const mesh of puffs) {
      const u = (f.wind * 2.4) % 1
      mesh.visible = warning && !reduce
      mesh.position.set(mesh.side * (0.2 + 0.5 * (1 - u)), 0.42 + 0.2 * (1 - u), 1.3 + 0.7 * (1 - u))
      mesh.scale.setScalar(0.5 + 1.1 * (1 - u))
    }
    // Under a boulder, legs and all.
    const thin = f.flat > 0 ? 0.14 : 1
    root.scale.set(size * (2 - thin) ** 0.5, size * thin, size * (2 - thin) ** 0.5)
    stars.visible = thin < 1 || !!rest && !!f.charge.dizzy
    stars.scale.y = 1 / thin
    stars.position.y = thin < 1 ? 0.5 / thin : 1.5
    stars.rotation.y = reduce ? 0 : t * 4
  }
}

// How long it takes to turn around at the end of a rest.
const turnTime = 0.35
function face(f, p) {
  const c = f.charge
  // Asleep it faces along its track, or down the trail toward camp.
  const path = c ?? (f.fall ? f.leap : null) ?? f.trot ?? (f.awake ? null : f.lane ?? { x: 0, s: -1 })
  const from = facePath(path, f, p)
  if (!c?.rest || c.rest >= turnTime) return from
  const turn = facePath(null, f, p) - from
  return from + Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - c.rest / turnTime)
}

export const shovehog = {
  scale: size,
  shadow: 1.9,
  warning: 'lane',
  build,
  face,
  // The lane runs out into the air where nothing will stop it, and ends at a hog who will.
  placeWarning(f, lane) {
    if (!f.charge || f.wind <= 0) return false
    lane.rotation.y = f.root.rotation.y
    const { length, end, room = Infinity } = f.charge
    lane.scale.z = Math.min(length + (end === 'open' ? 1.5 : 0.6), room + 1.4)
    return true
  },
  barHeight: () => 1.9,
  lingers: f => !!f.charge || !!f.fall,
}
