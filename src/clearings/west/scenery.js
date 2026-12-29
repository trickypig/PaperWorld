import { Cut, TAU, choose, cream, gold, group, random, red } from '../../paper.js'
import { house, lantern, tree } from '../../village.js'
import { besideWater, ditch, lane, plank, pond, pondDistance, race } from './layout.js'
import { bird, cart, grain, oak, sack, straw, windmill, wood } from './farm.js'
import { mill } from './mill.js'

function landscape(parent, channel, r) {
  const m = new Cut(), plants = new Cut()
  const { s, half, crossing, span } = channel, farm = channel === ditch
  const path = (x, t) => farm ? Math.abs(t - lane(x)) < 1.55 :
    Math.abs(t - 5) < 1.65 || (t > 11 && t < 14.6 && x > -0.4)
  m.box(0, -0.33, -s, 100, 0.1, 2 * half, '#2498a8')
  for (const side of [-1, 1]) {
    m.box(0, -0.32, -s + side * (20 + half), 100, 0.64, 40, '#94a044')
    m.box(0, -0.2, -s + side * half, 100, 0.36, 0.06, '#79503c')
    for (let j = 0; j < 135; j++) {
      const x = j * 0.45 - 30
      m.box(x, -0.24, -s + side * r() * half, 0.17 + r() * 0.76, 0.012, 0.075,
        choose(r, ['#93e6d9', '#3cb6c4', '#287d91']))
      if (Math.abs(x - crossing) < span || (!farm && Math.abs(x - plank) < 0.95)) continue
      const z = -s + side * (half + 0.08)
      m.rings(x, -0.31, z, [[0, 0.4, 0.25], [0.36, 0.31, 0.23], [0.45, 0.17]], 5,
        choose(r, ['#877268', '#97887b', '#839343']), r())
      if (r() < 0.36) plants.sprig(x, 0, z, 0.35 + r() * 0.65, '#70852e')
    }
  }
  for (let j = -22; j < 65; j++) {
    const t = j * 0.5
    if (!besideWater(t, channel)) continue
    for (let i = -52; i <= 52; i++) {
      const x = i * 0.52 + (j % 2) * 0.26
      if (!farm && pondDistance(x, t) < 1.04) continue
      const walk = path(x, t) || (Math.abs(x - crossing) < span && t < (farm ? 9 : 14) && (farm || t > 4))
      if (walk) {
        m.box(x, 0.009, -t, 0.54, 0.022, 0.51, choose(r, farm ?
          ['#ddac62', '#e0b26b', '#e6b568'] : ['#cf9861', '#d89d61', '#e6b977']), 0, 0, r() * 0.08)
        if (r() < 0.25) m.box(x, 0.022, -t, r() * 0.28, 0.01, 0.085, '#b77946', 0, 0, r())
      } else if (farm && (t > 11.3 && t < 23 && (x < 1 || x > 10) ||
        t < 7.5 && t > 5.4 && Math.abs(x) > 11 || t < 0.5 && t > -6)) {
        grain(plants, r, x + 0.14 * r(), -t)
        grain(plants, r, x + 0.25, -t - 0.18)
      } else if (r() < 0.41) {
        const h = 0.14 + r() * 0.32
        for (const k of [-1, 0, 1]) plants.blade([x, 0, -t], [x + k * 0.15, h, -t + r() * 0.15], 0.067,
          choose(r, ['#60822f', '#bfbe44', '#8c962a']))
        if (r() < 0.24) plants.tube(x, h, -t, 0.09, 0.07, choose(r, [cream, '#f75224', gold]), 5)
      }
    }
  }
  for (let x = -26; x < 26; x += 0.4)
    for (const side of [-1, 1]) m.box(x, 0.032, -(farm ? lane(x) : 5) + side * 0.69, 0.42, 0.01, 0.13, '#af7342',
      0, 0, farm ? lane(x + 0.5) - lane(x - 0.5) : 0)
  // The deck stays flat to match the ground on both banks.
  const deck = new Cut()
  for (let t = -half - 0.35; t < half + 0.55; t += 0.31)
    deck.box(crossing, 0, -s + t, span * 2, 0.12, 0.29, choose(r, [wood, oak, '#bc7542']))
  for (const side of [-1, 1]) {
    const x = crossing + side * span
    deck.box(x, 0.64, -s, 0.1, 0.13, half * 2 + 1.1, oak)
    for (const end of [-1, 1])
      deck.box(x, 0.33, -s + end * (half + 0.34), 0.17, 1.24, 0.18, wood)
    if (!farm) deck.box(x, 1.27, -s, 0.14, 2.58, 0.14, wood)
  }
  if (!farm) {
    const roof = new Cut()
    for (const side of [-1, 1]) {
      for (let i = -5; i <= 5; i++)
        roof.box(side, 0, i * 0.45, 2.35, 0.16, 0.47, choose(r, ['#a63a28', '#c94d27', '#b64428']), -side * 0.47)
      roof.box(side * 1.8, -0.55, 0, 0.21, 0.2, 5, wood)
    }
    roof.mesh(group(parent, crossing, 2.95, -s)).parent.name = 'bridgeRoof'
    for (const offset of [-0.52, 0, 0.52])
      deck.box(plank + offset, 0, -s, 0.49, 0.14, 4.6, offset ? oak : wood)
  }
  deck.mesh(parent)
  m.mesh(parent, 0, 0, 0, undefined, false)
  plants.mesh(parent, 0, 0, 0, undefined, false)
  for (let i = 0; i < 22; i++) tree(parent, -30 + i * 2.8, -24 - r() * 8, r, 0.8 + r() * 0.65, i % 3 === 0)
  const post = new Cut()
  for (const side of [-1, 1]) {
    const exit = farm || side === 1
    for (const t of [-3, 0, 14, 18, 22]) tree(parent, side * (17 + r() * 4), -t, r, 0.6 + r() * 0.53)
    if (exit) for (const t of [-1, 1]) lantern(parent, side * 14.6, 1.83, -(farm ? 9 : 5) + t * 2, 0.8, true)
    for (let t = 0; t < 19; t += 2) {
      if (!besideWater(t, channel) || (exit && Math.abs(t - (farm ? 9 : 5)) < 2.5)) continue
      post.box(side * 15.9, 0.48, -t, 0.16, 1, 0.16, wood)
      for (const h of [0.39, 0.77]) post.box(side * 15.9, h, -t, 0.12, 0.12, 2.1, oak)
    }
  }
  post.mesh(parent)
}

function hay(m, x, z) {
  m.rings(x, 0, z, [[0, 1.27, 0.8], [1, 1.09, 0.84], [1.66, 0.74, 0.58], [2, 0.22]], 10, ['#d78626', straw, gold])
  for (const y of [0.54, 1.16]) m.rings(x, y, z, [[0, 1.25 - y * 0.13, 0.88], [0.09, 1.25 - y * 0.13, 0.88]], 10, oak)
}

export function fieldsScenery(parent) {
  const r = random(429), m = new Cut()
  landscape(parent, ditch, r)
  const tower = group(parent, -2, 0, -19.5)
  tower.scale.setScalar(0.72)
  const sails = windmill(tower, 0, 0)
  const farm = house(parent, 6, -14.5, r)
  farm.rotation.y = -0.08
  farm.scale.setScalar(0.91)
  hay(m, -10, -6)
  hay(m, -8, -15)
  cart(parent, 9, -6.7)
  // Scarecrow with a floppy hat and two tails of a scarf.
  m.box(-5, 1.3, -12, 0.13, 2.6, 0.13, wood)
  m.box(-5, 1.68, -12, 2, 0.17, 0.13, wood, 0.15)
  m.tube(-5, 0.91, -12, 0.52, 0.94, '#356574', 7, 0.29)
  m.tube(-5, 1.84, -12, 0.38, 0.57, cream, 8)
  for (const x of [-5.13, -4.87]) m.box(x, 2.16, -11.65, 0.058, 0.086, 0.069, wood)
  m.tube(-5, 2.4, -12, 0.68, 0.09, straw)
  m.tube(-5, 2.46, -12, 0.39, 0.3, gold, 8, 0.23)
  m.tube(-5, 1.79, -12, 0.4, 0.17, red)
  m.blade([-5, 1.86, -11.6], [-6.21, 1.35, -11.41], 0.16, red)
  for (let i = 0; i < 12; i++) {
    const x = 9.9 + (i % 3) * 0.58, z = -13 - Math.floor(i / 3) * 0.74
    m.tube(x, 0, z, 0.24, 0.17, '#ed7722', 7)
    m.sprig(x, 0.1, z, 0.43, '#4a773b')
  }
  m.mesh(parent)
  const boats = [0, 1, 2].map(() => {
    const hull = new Cut()
    hull.rings(0, 0, 0, [[0, 0.31, 0.16], [0.23, 0.58, 0.23]], 4, '#fff8d6')
    hull.triangle([-0.24, 0.23, 0], [0.23, 0.23, 0], [0, 0.58, 0], '#ffeab8')
    return hull.mesh(parent)
  })
  const hens = [0, 1, 2].map(() => bird(parent, false))
  let t = 0
  return (s, dt, x, reduce) => {
    if (!reduce) t += dt
    sails.rotation.z = 0.42 - t * 0.24
    boats.forEach((boat, j) => {
      boat.position.set((t * 0.93 + j * 16 + 2) % 48 - 24, -0.24, -4 + 0.2 * Math.sin(t + j))
      boat.visible = Math.abs(boat.position.x - ditch.crossing) > 0.99
    })
    hens.forEach((hen, j) => {
      const u = t * 0.74 + j * 1.75
      hen.position.set(5 + j + Math.sin(u), 0.18, -12 - Math.cos(u) * 0.63)
      hen.rotation.y = u
      hen.rotation.z = -Math.max(0, Math.sin(u * 6)) * 0.51
    })
  }
}

export function yardScenery(parent) {
  const r = random(927), m = new Cut()
  landscape(parent, race, r)
  const roof = parent.getObjectByName('bridgeRoof')
  const spray = mill(parent, r)
  const cottage = house(parent, 12, -14, r)
  cottage.scale.setScalar(0.82)
  cottage.rotation.y = -0.14
  const smoke = Array.from({ length: 5 }, () => {
    const puff = new Cut()
    puff.rings(0, 0, 0, [[0, 0.15], [0.3, 0.46], [0.62, 0.24]], 6, '#ffefca')
    return puff.mesh(cottage)
  })
  for (const x of [-10.2, -7.8]) m.box(x, 1.87, -5, 0.29, 3.74, 0.32, wood)
  m.box(-9, 3.75, -5, 3.7, 0.33, 0.44, oak)
  m.tube(-9, 3.26, -5, 0.13, 0.5, wood)
  for (const side of [-1, 1]) m.box(-9 + side * 0.79, 4.12, -5, 1.97, 0.17, 1.2, '#397263', -side * 0.35)
  for (const x of [10, 11, 11.8]) sack(m, x, 0, -2)
  const { x, s, width, depth } = pond
  m.rings(x, 0, -s, [[0.01, width, depth], [0.04, width, depth]], 36, '#259eae')
  for (let j = 0; j < 48; j++) {
    const a = TAU * j / 48, u = width * Math.sin(a), v = depth * Math.cos(a)
    m.rings(x + u, 0, -s + v, [[0, 0.41], [0.2, 0.29], [0.26, 0.15]], 6,
      choose(r, ['#767767', '#938a62', '#849038']))
    if (j % 5 === 0) m.sprig(x + u, 0.15, -s + v, 0.74, '#668136')
    const d = r() * 0.9
    m.box(x + d * u, 0.05, -s + d * v, r() * 0.42 + 0.15, 0.01, 0.057, '#89dbd5')
  }
  m.mesh(parent)
  const ducks = [0, 1, 2].map(() => bird(parent, true))
  let t = 0
  return (s, dt, x, reduce) => {
    if (!reduce) t += dt
    const near = Math.abs(x - 6) < 2.4 && s > 6 && s < 15
    roof.scale.x += ((near ? 0.013 : 1) - roof.scale.x) * (reduce ? 1 : 1 - Math.exp(-dt * 16))
    roof.visible = roof.scale.x > 0.05
    spray.scale.y = 0.88 + Math.sin(14 * t) * 0.24
    smoke.forEach((puff, j) => {
      const u = (t * 0.22 + j / smoke.length) % 1
      puff.position.set(1.58 + 2 * u * u, cottage.userData.gable.y + u * 3.4, -3.1)
      puff.scale.setScalar(Math.sin(Math.PI * u))
    })
    ducks.forEach((duck, j) => {
      const u = t * 0.31 - j * 0.38
      duck.position.set(pond.x + 3 * Math.sin(u), 0.07 + Math.sin(5 * u) * 0.03, -pond.s + 1.1 * Math.cos(u))
      duck.rotation.y = -u
    })
  }
}
