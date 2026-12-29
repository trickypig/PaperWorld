import { Cut, choose, cream, gold, group, ink, random, red, TAU } from '../../../paper.js'
import { bunting, house, lantern, maple, tree } from '../../../village.js'
import { banks, water, wheels } from './level.js'

const wood = '#763637', beam = '#482438', copper = '#d5793e'
const moss = ['#839034', '#b99732', '#d7bd4b', '#b74528']

function bank(parent, { x, y, width }, r, stone) {
  const m = new Cut()
  const half = width / 2
  if (stone) {
    for (let j = 0; y - j * 0.57 > water; j++) {
      const w = width / (j % 2 ? 2 : 3)
      for (let u = w / 2; u < width; u += w)
        m.box(u - half, -0.45 - j * 0.57, 0, w - 0.03, 0.56, 1.94 + r() * 0.12,
          choose(r, ['#745064', '#844d56', '#a6655a', '#604259']))
    }
  } else {
    // Open trestles leave the water visible between the timbers.
    const bays = Math.ceil(width / 2.65), w = width / bays
    for (let i = 0; i <= bays; i++) {
      const u = -half + i * w
      m.box(u, -2.25, 0.68, 0.29, 4, 0.34, beam)
      m.box(u, -0.68, 0.68, 0.32, 0.11, 0.37, copper)
      if (i < bays)
        for (const side of [-1, 1])
          m.beam([u, -1.27 + side * 0.83, 0.52], [u + w, -1.27 - side * 0.83, 0.52], 0.125, wood, 4)
    }
    m.box(0, -0.32, 0, width, 0.36, 1.94, wood)
    m.box(0, -0.49, 0, width, 0.08, 2, beam)
  }
  const tiles = Math.ceil(width / 0.63)
  for (let j = 0; j < tiles; j++) {
    const w = width / tiles, u = -half + (j + 0.5) * w
    m.box(u, -0.092, 0, w - 0.009, 0.184, 2.2, choose(r, ['#ebac64', '#e99858', '#ffce81']))
    m.box(u, -0.02, 1.11, w - 0.01, 0.04, 0.03, cream)
    m.beam([u, -0.1, 1.1], [u, -0.1, 1.13], 0.031, wood)
    if (stone || r() < 0.32) {
      for (let i = 0; i < 8; i++) {
        const a = u + r() * 0.52 - 0.26
        m.blade([a, -0.16, 1.15], [a + r() * 0.36 - 0.18, -0.25 - r() * 0.5, 1.22], 0.1, choose(r, moss))
      }
      m.sprig(u, 0, -0.82, 0.35 + r() * 0.5, choose(r, moss))
    }
  }
  m.mesh(parent, x, y)
}

function waterwheel(parent, { x, y, radius, count }) {
  const m = new Cut()
  const point = (a, r, z) => [Math.sin(a) * r, Math.cos(a) * r, z]
  for (let i = 0; i < count * 4; i++) {
    const a = i * TAU / (count * 4), b = (i + 1) * TAU / (count * 4)
    for (const z of [-0.54, 0.54]) {
      for (const [r, size, color] of [[radius, 0.22, wood], [radius - 0.25, 0.065, copper]]) {
        m.beam(point(a, r, z), point(b, r, z), size, color, 6)
      }
      if (i % 2 === 0)
        m.beam([0, 0, z], point(a, radius, z), i % 4 ? 0.09 : 0.17, beam, 5)
    }
    m.box(...point(a, radius, 0), 0.33, 0.48, 1.33, wood, -a)
    if (i % 4 === 0) m.beam(point(a, radius, 0.6), point(a, radius, 2.24), 0.129, ink)
    else m.beam(point(a, radius, 0.66), point(a, radius, 0.7), 0.055, gold)
  }
  m.beam([0, 0, -1.5], [0, 0, 0.81], 0.8, wood, 12)
  m.beam([0, 0, 0.81], [0, 0, 0.9], 0.65, copper, 12)
  m.beam([0, 0, 0.9], [0, 0, 1.12], 0.41, ink, 8)
  m.beam([0, 0, 1.12], [0, 0, 1.23], 0.21, gold, 6)
  return m.mesh(parent, x, y - 0.16, -2.25)
}

function platform(parent, width) {
  const m = new Cut()
  m.box(0, -0.22, 0, width - 0.1, 0.24, 1.75, '#643142')
  m.box(0, -0.08, 0, width, 0.16, 1.88, '#ffb842')
  m.box(0, -0.035, 0.95, width, 0.07, 0.04, '#fff4aa')
  for (const side of [-1, 1]) {
    m.box(side * (width / 2 - 0.28), -0.23, 0, 0.14, 0.26, 1.8, copper)
    m.beam([side * 0.9, -0.27, 0.68], [0, -0.67, 0.68], 0.078, wood)
  }
  m.beam([0, -0.27, 0.62], [0, -0.27, 0.99], 0.23, ink, 8)
  m.beam([0, -0.27, 0.99], [0, -0.27, 1.04], 0.14, gold, 8)
  return m.mesh(parent)
}

function river(parent, r) {
  const waterway = new Cut(), spray = new Cut()
  waterway.box(20, water - 0.15, -5, 112, 0.3, 30, '#296a80')
  for (let i = 0; i < 1400; i++) {
    const x = r() * 80 - 15, z = 7 - r() * 22
    waterway.blade([x, water + 0.01, z], [x + r() * 3, water + 0.01, z], 0.18,
      choose(r, ['#498e99', '#265678', '#277486', '#4a6683']), undefined, [0, 1, 0])
    if (i % 3 === 0)
      spray.box(x, water + 0.105, z, 0.25 + r() * 1.3, 0.022, 0.055, choose(r, [cream, '#afe8dd', '#72b5c4']))
  }
  waterway.mesh(parent, 0, 0, 0, undefined, false)
  return spray.mesh(parent, 0, 0, 0, 'light')
}

function footbridge(scene, plank) {
  const m = new Cut()
  for (let j = 0; j < plank.width * 2; j++) {
    const x = j * 0.5 + 0.25 - plank.width / 2
    m.box(x, -0.11, 0, 0.48, 0.22, 1.4, j % 2 ? '#b96d46' : '#d0854c')
    m.box(x, -0.03, 0.71, 0.48, 0.06, 0.04, cream)
  }
  return m.mesh(scene, plank.x, plank.y, 1.4)
}

export function riverScenery(scene, { player, movers: paddles, plank }) {
  const walk = plank && footbridge(scene, plank)
  let drop = player.won ? 1 : 0
  const r = random(783)
  const flow = river(scene, r)
  const rim = wheels.map(w => waterwheel(scene, w))
  const boards = paddles.map(deck => platform(scene, deck.width))
  banks.forEach((deck, i) => bank(scene, deck, r, [1, 3, 4].includes(i)))

  // The opposite shore slides past more slowly than the playable bank.
  const shore = group(scene, 0, water, -12)
  const hills = new Cut()
  for (let i = -32; i < 85; i += 3.5) {
    const h = r() * 0.84
    hills.tube(i, -0.6, -4, 4.3, h + 0.84, '#58455a', 7, 1.7)
    for (let j = 0; j < 3; j++)
      tree(shore, i + j * 0.87, -2 - r() * 2, r, 0.21 + r() * h * 0.46, true)
  }
  hills.mesh(shore)
  for (const x of [14.8, 35.5, 47.3]) {
    const mill = group(scene, x, water, -5.4)
    house(mill, 0, 0, r)
    mill.rotation.y = x === 35.5 ? 0.25 : -0.2
    mill.scale.setScalar(1.24)
  }
  for (const x of [-4.5, 21.9, 49.8]) {
    const garden = group(scene, x, water, -4.3)
    tree(garden, 0, 0, r, 1.43)
    tree(garden, -2.3, -1.6, r, 1.18, true)
  }
  for (const x of [-5, 23, 45]) bunting(scene, x, -4)
  for (const [x, y] of [[-2, 0], [22.8, 0.65], [44, 1], [48, 1]])
    lantern(group(scene, x, y, -0.83), 0, 1.94, 0, 0.88, true)

  const reeds = new Cut()
  for (let i = 0; i < 110; i++) {
    const x = choose(r, [-3.5, 6.9, 19, 23, 27.5, 31, 45, 49]) + r() * 2 - 1
    const z = 2.3 + r() * 2.2
    reeds.blade([x, water, z], [x + r() - 0.5, water + 0.38 + r() * 0.87, z], 0.12,
      choose(r, ['#183747', '#224345', '#3b5353']))
    if (i % 4 === 0) reeds.sprig(x, water, z, 1.24, '#cf7532')
  }
  reeds.mesh(scene)
  const leaf = new Cut()
  maple(leaf, 0, 0, 0, 0.2, red)
  const leaves = Array.from({ length: 52 }, () => leaf.mesh(scene, r() * 67 - 8, r() * 10, r() * 10 - 7))
  return (dt, reduce) => {
    const t = player.time
    if (walk) {
      walk.visible = player.won
      if (player.won) drop = reduce ? 1 : Math.min(1, drop + dt * 3)
      walk.rotation.x = (1 - drop * drop) * 1.54
    }
    rim.forEach((mesh, i) => mesh.rotation.z = -t * wheels[i].speed)
    boards.forEach((mesh, i) => mesh.position.set(paddles[i].x, paddles[i].y, 0))
    if (reduce) return
    flow.position.set(Math.sin(t * 1.2) * 0.65, Math.sin(t * 3) * 0.037, 0)
    leaves.forEach((leaf, i) => {
      leaf.rotation.set(t * 1.8 + i, t + i, t * 2 + i)
      leaf.position.x += (0.45 + 0.47 * Math.sin(t + i)) * dt
      leaf.position.y -= (0.7 + 0.24 * Math.cos(t + i)) * dt
      if (leaf.position.y < water) leaf.position.set(r() * 67 - 8, 9, leaf.position.z)
    })
  }
}
