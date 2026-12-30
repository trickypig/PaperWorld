import { Cut, TAU, choose, random, red } from '../../paper.js'
import { house, lantern } from '../../village.js'
import { duckGap, pond, race, swim } from '../west/layout.js'
import { bird, oak, sack, wood } from '../west/farm.js'
import { mill } from '../west/mill.js'
import { landscape } from '../west/scenery.js'
import { repaired } from '../../millRepair.js'
import { cellar, dock, flourStand, fountain } from './area.js'

function saleStand(parent) {
  const { x, s } = flourStand, m = new Cut(), bags = new Cut()
  for (const side of [-1, 1]) {
    m.box(side * 1.42, 1.2, -0.49, 0.17, 2.4, 0.17, wood)
    m.box(side * 1.42, 0.45, 0.54, 0.17, 0.9, 0.17, wood)
  }
  for (let i = 0; i < 3; i++)
    m.box(0, 0.22 + i * 0.26, 0.53, 2.74, 0.24, 0.12, i === 1 ? oak : '#c47c43')
  m.box(0, 0.93, 0, 3.34, 0.14, 1.46, '#e4a65d')
  m.box(0, 2.46, -0.49, 3.36, 0.14, 0.2, oak)
  // Keep the striped awning behind the display so the bags show from above.
  for (let i = -3; i <= 3; i++) {
    const cloth = i % 2 ? '#397263' : '#fff1cf'
    m.box(i * 0.5, 2.55, -0.35, 0.5, 0.09, 1.46, cloth, 0, 0.23)
    m.box(i * 0.5, 2.29, 0.35, 0.5, 0.21, 0.08, cloth)
  }
  m.mesh(parent, x, 0, -s)
  for (const offset of [-1.35, -0.45, 0.45, 1.35]) sack(bags, offset, 0, 0)
  const stock = bags.mesh(parent, x, 1, -s + 0.36)
  stock.scale.setScalar(0.76)
  stock.name = 'flourBags'
  stock.visible = false
  return stock
}

// Outside stairs climb the side of the mill to the loft. Their foot is on the right.
function loftStairs(parent, r) {
  const m = new Cut(), foot = 8.9, top = 3.5, height = 4.7, count = 13, z = -16.7
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count, x = foot + (top - foot) * t, y = height * (i + 1) / count
    m.box(x, y - 0.07, z, 0.5, 0.14, 1.7, choose(r, ['#d79a5e', '#c98a52', '#e3aa6b']))
    m.box(x, y - 0.05, z + 0.86, 0.5, 0.06, 0.03, '#fff1cf')
  }
  for (const side of [-1, 1]) {
    const at = z + side * 0.78
    m.beam([foot + 0.2, 0, at], [top, height - 0.25, at], 0.14, wood, 4)
    m.beam([foot - 0.5, 1.45, at], [top, height + 1, at], 0.07, oak, 4)
    for (let i = 0; i < 5; i++) {
      const t = 0.09 + i * 0.22, x = foot + (top - foot) * t, y = height * t
      m.box(x, (y + 1) / 2, at, 0.14, y + 1, 0.14, wood)
    }
  }
  // A scrap of the prize sash marks the way up.
  m.blade([foot - 0.45, 1.5, z + 0.9], [foot - 0.95, 0.85, z + 0.95], 0.14, red)
  m.mesh(parent)
}

// Two steps from the bank to the loading dock, and a lamp by its door.
function dockSteps(parent, m) {
  const { right, step, height } = dock
  for (let i = 0; i < 2; i++) {
    const h = height * (2 - i) / 3
    m.box(right + step * (i + 0.5) / 2, h / 2, -11.55, step / 2, h, 1.5, i ? oak : '#bc7542')
  }
  lantern(parent, 2.25, 2.1, -12.05, 0.66)
}

function backCellar(parent, m) {
  const { x, s } = cellar, z = -s - 0.4, r = random(2814)
  const stone = ['#77585a', '#957267', '#896866', '#a8806c']
  // A low stone annex tucked against the mill, with an open arch facing the plank.
  for (let row = 0; row < 7; row++) {
    const n = row % 2 ? 6 : 5
    for (let j = 0; j < n; j++)
      m.box(x - 3 + (j + 0.5) * 6 / n, 0.25 + row * 0.5, z - 2, 6 / n - 0.018, 0.49, 4, choose(r, stone))
  }
  m.box(x, 3.54, z - 2, 6.4, 0.24, 4.42, wood)
  for (let i = 0; i < 6; i++) for (let j = 0; j < 10; j++)
    m.box(x - 2.97 + j * 0.66, 3.71 + i * 0.17, z + 0.1 - i * 0.8, 0.65, 0.16, 0.93,
      choose(r, ['#386659', '#548052', '#718b49']), 0, 0.18)
  m.box(x, 0.8, z + 0.04, 2.24, 1.6, 0.1, '#271c30')
  for (let i = 0; i < 11; i++) {
    const a = (i + 0.5) * Math.PI / 11
    const arc = t => [x + 1.14 * Math.cos(t), 1.6 + 1.14 * Math.sin(t), z + 0.09]
    m.triangle([x, 1.6, z + 0.09], arc(i * Math.PI / 11), arc((i + 1) * Math.PI / 11), '#271c30')
    m.box(x + 1.33 * Math.cos(a), 1.6 + 1.33 * Math.sin(a), z + 0.16,
      i === 5 ? 0.67 : 0.46, 0.37, 0.35, i === 5 ? '#f4c885' : '#d5aa86', a)
  }
  for (const sign of [-1, 1]) {
    for (let j = 0; j < 4; j++) m.box(x + sign * 1.33, 0.2 + j * 0.4, z + 0.16, 0.46, 0.39, 0.35, '#d5aa86')
    lantern(parent, x + sign * 2.04, 1.91, z + 0.34, 0.78)
  }
  for (let j = 0; j < 4; j++)
    m.box(x, 0.11 + j * 0.13, z + 0.14, 2.17 - j * 0.18, 0.08, 0.12, choose(r, stone))
  m.box(x, 0.04, z + 0.48, 2.48, 0.1, 0.65, '#c59a79')
}

export function yardScenery(parent) {
  const r = random(927), m = new Cut()
  landscape(parent, race, r)
  const roof = parent.getObjectByName('bridgeRoof')
  const { work } = mill(parent, r)
  loftStairs(parent, random(3928))
  backCellar(parent, m)
  dockSteps(parent, m)
  const cottage = house(parent, 12, -14, r)
  cottage.scale.setScalar(0.82)
  cottage.rotation.y = -0.14
  const smoke = Array.from({ length: 5 }, () => {
    const puff = new Cut()
    puff.rings(0, 0, 0, [[0, 0.15], [0.3, 0.46], [0.62, 0.24]], 6, '#ffefca')
    return puff.mesh(cottage)
  })
  const stock = saleStand(parent)
  for (const x of [10, 11, 11.8]) sack(m, x, 0, -2)
  const { x, s, width, depth } = pond
  m.rings(x, 0, -s, [[0.01, width, depth], [0.04, width, depth]], 36, '#259eae')
  for (let j = 0; j < 48; j++) {
    const a = TAU * j / 48, u = width * Math.sin(a), v = depth * Math.cos(a)
    // Leave out the stones and reeds that would poke through the fountain.
    if (Math.hypot(x + u - fountain.x, s - v - fountain.s) < 1) continue
    m.rings(x + u, 0, -s + v, [[0, 0.41], [0.2, 0.29], [0.26, 0.15]], 6,
      choose(r, ['#767767', '#938a62', '#849038']))
    if (j % 5 === 0) m.sprig(x + u, 0.15, -s + v, 0.74, '#668136')
    const d = r() * 0.9
    m.box(x + d * u, 0.05, -s + d * v, r() * 0.42 + 0.15, 0.01, 0.057, '#89dbd5')
  }
  m.mesh(parent)
  const ducks = [0, 1, 2].map(() => bird(parent, true))
  let t = 0
  return (s, dt, x, reduce, hero, p) => {
    if (!reduce) t += dt
    const near = Math.abs(x - 6) < 2.4 && s > 6 && s < 15
    roof.scale.x += ((near ? 0.013 : 1) - roof.scale.x) * (reduce ? 1 : 1 - Math.exp(-dt * 16))
    roof.visible = roof.scale.x > 0.05
    const running = repaired(p)
    work(running, dt, reduce)
    stock.visible = running
    smoke.forEach((puff, j) => {
      const u = (t * 0.22 + j / smoke.length) % 1
      puff.position.set(1.58 + 2 * u * u, cottage.userData.gable.y + u * 3.4, -3.1)
      puff.scale.setScalar(Math.sin(Math.PI * u))
    })
    ducks.forEach((duck, j) => {
      const u = t * 0.28 - j * duckGap, at = swim(u)
      duck.position.set(at.x, 0.07 + Math.sin(5 * u) * 0.03, -at.s)
      duck.rotation.y = at.angle
    })
  }
}
