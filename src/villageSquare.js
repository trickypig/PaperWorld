import { boardwalk, rushlight } from './clearings/reeds/craft.js'
import { reeds } from './clearings/reeds/plants.js'
import { bucket, cable, pylon } from './clearings/west/oreCable.js'
import { Cut, choose, clamp, cream, gold, random, red, shadow } from './paper.js'
import { repaired } from './millRepair.js'
import { gableBunting, house, lantern, tree } from './village.js'
import { signpost } from './signpost.js'
import { bank, bridge, posts, roadSigns, shops, stream } from './villageLayout.js'

const paving = ['#dc9972', '#ca886a', '#cf9178', '#e5aa82', '#cb8c73']
const grass = ['#877331', '#d2af36', '#a59832', '#cc6926', '#718333']

// Join the four paths to a round plaza. Keep the small lanes behind the market narrow.
function onPath(x, s) {
  return Math.hypot(x, s - 4) < 5.4 ||
    (Math.abs(s - bridge.s - 0.38 * Math.sin(x * 0.43)) < 1.75) ||
    Math.abs(x - 0.48 * Math.cos(s * 0.57)) < (s > 6 ? 1.85 : 1.48) ||
    (Math.abs(x - 8.9) < 1 && s > 4 && s < 15) ||
    (Math.abs(s - 14.8) < 1.05 && x > -7.5 && x < 9.5) ||
    (Math.abs(s) < 1.04 && Math.abs(x) < 6)
}

function ground(parent, r) {
  const m = new Cut()
  m.box(0, -0.64, -10, 96, 0.2, 66, '#2999ad')
  for (let s = -20; s < 43; s += 0.5) {
    for (const side of [-1, 1]) {
      const edge = t => stream(t) + side * bank(t)
      const x = edge(s), u = edge(s + 0.5), z = -s
      m.quad([x, 0, z], [side * 48, 0, z], [side * 48, 0, z - 0.5], [u, 0, z - 0.5], '#959044')
      m.quad([x, 0, z], [x, -0.57, z], [u, -0.57, z - 0.5], [u, 0, z - 0.5], '#764845')
      m.beam([x, 0, z], [u, 0, z - 0.5], 0.068, '#b09561')
      if (r() < 0.42 && Math.abs(s - bridge.s) > 2.5) {
        const size = 0.21 + r() * 0.5
        m.tube(x - side * 0.1, -0.55, z, size, size, '#766476', 6, size * 0.56)
      }
      for (let k = 0; k < 3; k++)
        m.box(stream(s) + side * bank(s) * r(), -0.53, z - r() * 0.5, 0.1 + r() * 0.64, 0.018,
          0.038 + r() * 0.09, choose(r, ['#69ccd2', '#b8e1ce', '#4ebabb', '#288198']), 0, 0, r() * 0.34)
    }
  }
  for (let j = -17; j < 53; j++) {
    const s = j * 0.58
    for (let i = -32; i < 29; i++) {
      const x = (i + (j % 2) * 0.5) * 0.74
      if (Math.abs(x - stream(s)) < bank(s) + 0.33) continue
      if (onPath(x + r() * 0.24, s + r() * 0.2)) {
        const h = 0.02 + r() * 0.014
        m.box(x, h / 2, -s, 0.726, h, 0.567, choose(r, paving), 0, 0, r() * 0.034)
      } else if (r() < 0.27)
        m.tube(x, 0.002, -s, 0.1 + 0.27 * r(), 0.003, choose(r, ['#b1a34c', '#968b3a', '#9b993d']), 6)
    }
  }
  for (let i = 0; i < 3300; i++) {
    const x = r() * 43 - 23, s = r() * 32 - 8
    if (Math.abs(x - stream(s)) < bank(s) + 0.1) continue
    if (onPath(x, s)) {
      if (r() < 0.28) m.box(x, 0.043, -s, r() * 0.19 + 0.05, 0.01, 0.082,
        choose(r, [red, '#ffb131', '#ef5725', '#ad4637']), 0, 0, 6 * r())
      continue
    }
    const h = 0.14 + r() * 0.37, color = choose(r, grass)
    for (let k = -1; k <= 1; k++)
      m.blade([x, 0, -s], [x + k * h * 0.62, h * (1 - r() * 0.41), -s + r() * 0.33], h * 0.22, color)
    if (r() < 0.18) m.tube(x, h * 0.75, -s, 0.075 + r() * 0.045, 0.081, choose(r, [cream, gold, '#ff6237']), 5, 0.04)
  }
  m.mesh(parent, 0, 0, 0, undefined, false)
}

function footbridge(m, r) {
  const { x, s, width, length } = bridge
  for (let i = 0; i < 14; i++)
    m.box(x + length * ((i + 0.5) / 14 - 0.5), bridge.top - 0.095, -s, length / 14 - 0.013, 0.19, width + r() * 0.1,
      choose(r, ['#ad633b', '#bf7645', '#ca7640', '#985334']))
  for (const side of [-1, 1]) {
    const z = -s + side * width / 2
    for (let j = -2; j <= 2; j++) {
      const u = x + j * length / 4
      m.box(u, 0.29, z, 0.19, 1.33, 0.19, '#522436')
      m.box(u, 0.99, z, 0.25, 0.11, 0.25, gold)
    }
    m.box(x, 0.76, z, length, 0.135, 0.14, '#993338')
    m.box(x, 0.46, z, length, 0.073, 0.1, '#753333')
  }
}

function fence(m, x, s, length, north = false) {
  const dx = north ? 0 : 1, ds = north ? 1 : 0
  for (let i = 0; i <= length; i++) m.box(x + dx * i, 0.45, -s - ds * i, 0.155, 0.93, 0.155, '#743f31')
  for (const h of [0.33, 0.7])
    m.box(x + dx * length / 2, h, -s - ds * length / 2, dx * length + 0.1, 0.115, ds * length + 0.1, '#a05b37')
}

// The shop beside the square opens as a bakery once there is flour again. It stays within the space
// that villageFloor keeps clear in front of the door.
function bakery(shop) {
  const m = new Cut(), oak = '#a05b37'
  for (const side of [-1, 1]) {
    const x = side * 1.75
    m.box(x, 0.98, 0.36, 1.35, 0.1, 0.44, '#c98a52')
    for (const u of [-0.5, 0.5]) m.beam([x + u, 0.95, 0.5], [x + u, 0.55, 0.12], 0.05, oak, 4)
    for (let j = 0; j < 5; j++) m.box(x + (j - 2) * 0.28, 2.36, 0.36, 0.28, 0.06, 0.62, j % 2 ? cream : red, 0, 0.5)
    for (const u of [-0.34, 0.34]) {
      m.tube(x + u, 1.03, 0.37, 0.17, 0.1, '#d68a3b', 10, 0.24)
      m.tube(x + u, 1.13, 0.37, 0.25, 0.07, '#f4bd63', 10, 0.13)
      m.tube(x + u, 1.2, 0.37, 0.05, 0.03, red, 6)
    }
  }
  // A pie on the hanging sign.
  m.box(0, 3.18, 0.42, 1.5, 0.07, 0.07, oak)
  m.box(0, 2.76, 0.45, 1.3, 0.72, 0.08, '#743f31')
  m.box(0, 2.76, 0.5, 1.14, 0.56, 0.04, cream)
  m.beam([0, 2.78, 0.5], [0, 2.78, 0.56], 0.22, '#e39a45', 12)
  m.beam([0, 2.78, 0.56], [0, 2.78, 0.59], 0.15, red, 10)
  const sign = m.mesh(shop)
  sign.name = 'bakery'
  return sign
}

// The top of the steps down to the Reedlands, where the boards begin.
function southSteps(parent) {
  const m = new Cut(), r = random(57)
  boardwalk(m, r, { x: 0.3, z: 7.1, width: 2.7, depth: 8.9, y: 0.14, along: 'z', posts: false })
  for (const x of [-1.5, -1.9, 2.1, 2.6, 3]) reeds(m, r, x, 0, 4 + r() * 1.4, 0.55 + r() * 0.3, 4)
  m.mesh(parent)
  for (const x of [-1.2, 1.8]) rushlight(parent, x, 0, 3.35, { tall: 0.8, pool: false })(true, 0, true)
  signpost(parent, { x: 3.1, s: -3.5, direction: -1, label: 'Reedlands' })
}

export function villageSquare(parent) {
  const r = random(217), wood = new Cut()
  ground(parent, r)
  footbridge(wood, r)
  fence(wood, -8, -3.2, 6)
  fence(wood, 3, -3.2, 11)
  fence(wood, 14, -3.2, 5, true)
  fence(wood, 14, 5, 12, true)
  fence(wood, -18, -0.4, 6)
  fence(wood, -18, -0.4, 2, true)
  fence(wood, -18, 5.2, 3, true)
  fence(wood, -8, 17, 6)
  fence(wood, 2, 17, 12)
  pylon(parent, -2.7, 0, -17, 5.3)
  const line = cable(wood, [[-9, 6.4, -11], [-2.7, 5.3, -17], [3, 8, -30]])
  const load = bucket(parent, random(712))
  load.position.set(...line(0.68))
  wood.mesh(parent)
  for (const [x, s] of posts) {
    lantern(parent, x, 1.53, -s, 0.91, true)
    shadow(parent, x, -s, 0.9)
  }
  for (const sign of roadSigns) signpost(parent, sign)
  southSteps(parent)
  const buildings = shops.map(({ x, s, size, angle, stall }) => {
    const g = house(parent, x, -s, r, stall)
    g.rotation.y = angle
    g.scale.setScalar(size)
    return g
  })
  for (const [x, s, angle, stall] of [
    [-5.9, 18.4, 0.22], [6.8, 19.2, -0.25, true], [16.8, -6.5, -1.6],
    [-16, -10, 1.63, true], [19.5, 10, -0.86], [-22, 8, 1.13],
  ]) house(parent, x, -s, r, stall).rotation.y = angle
  const pies = bakery(buildings[1])
  const flags = gableBunting(parent, buildings[0], buildings[1])
  for (const [x, s, size] of [
    [-13.8, 10, 0.82], [-8.7, 12.6, 0.6], [10.3, 17.9, 0.73], [19.4, -0.6, 0.72],
    [-7.1, -5.8, 0.59], [7.8, -5.8, 0.59], [-20, 0, 0.7], [-20, 11, 1.12],
    [15, 15, 1], [-12, -8, 0.94], [10, -9, 0.95], [-4.8, -9, 0.7], [19, -4, 1],
    [-13.5, -5.7, 0.58], [11.7, 18.4, 0.87], [-8, 18.4, 0.83],
    [-21.5, -4, 0.92], [-24, 8, 1.23], [-18.2, -5.7, 0.67], [-23, 16, 1.4],
    [20, 11, 1.27], [21, -4, 1.3], [14, -7, 0.72], [9.7, -6.2, 0.66],
  ]) tree(parent, x, -s, r, size)
  for (let i = 0; i < 31; i++) {
    const x = i * 1.65 - 25
    tree(parent, x, (Math.abs(x) < 3 ? -30 : -21) - r() * 6, r, 0.66 + r() * 0.68, r() < 0.52)
  }

  // Fold the building down when the knight explores its back lane.
  return (s, dt, x, reduce, hero, p) => {
    pies.visible = repaired(p)
    buildings.forEach((g, i) => {
      const shop = shops[i]
      const behind = s - shop.s
      const across = Math.abs(x - shop.x + Math.sin(shop.angle) * 3)
      const fold = clamp(behind - 2.5, 0, 1) * clamp(4.5 - across, 0, 1)
      const height = shop.size * (1 - 0.94 * fold)
      g.scale.y += (height - g.scale.y) * (reduce ? 1 : 1 - Math.exp(-dt * 16))
    })
    flags.visible = s < 8
  }
}
