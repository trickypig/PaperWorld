import { Cut, TAU, choose, cream, glow, gold, group, ink, random, red } from '../../paper.js'
import { lantern, tree } from '../../village.js'
import { badger } from '../../actors/villagers.js'
import { cattails, willowTree } from '../../passages/willowLane/scenery.js'
import { pad } from '../pool/wildlife.js'
import { oak, wood } from '../west/farm.js'
import { mill } from '../west/mill.js'
import { bank, dam, shrine } from './area.js'

const stone = ['#78928a', '#9da481', '#697b78']
const boards = [oak, '#bf7840', '#d69149']

function fisherman(parent) {
  const boat = group(parent), m = new Cut()
  m.rings(0, 0, 0, [[-0.17, 1.38, 0.43], [0.39, 2, 0.79], [0.48, 2.05, 0.84]], 8, [wood, cream])
  m.rings(0, 0.49, 0, [[0, 1.89, 0.74], [0.02, 1.84, 0.71]], 8, '#754433')
  for (const x of [-0.9, 0, 0.9]) m.box(x, 0.55, 0, 0.39, 0.08, 1.32, oak)
  for (const k of [-1, 1]) {
    m.beam([0.45, 0.73, k * 0.35], [-1.55, 0.03, k * 1.42], 0.062, oak)
    m.blade([-1, 0.16, k * 1.12], [-1.95, 0, k * 1.62], 0.23, '#eeac5b', undefined, [0, 1, 0])
  }
  const angler = badger(boat, '#306e77')
  angler.position.set(-0.18, 0.49, 0)
  angler.rotation.y = 0.85
  m.tube(-0.18, 1.92, 0, 0.82, 0.11, gold)
  m.tube(-0.18, 2.01, 0, 0.51, 0.36, '#dc853c', 8, 0.26)
  m.beam([0.32, 1, -0.1], [2.63, 2.87, 0.55], 0.058, wood, 6, 0.019)
  m.tube(2.63, 0.06, 0.55, 0.012, 2.81, cream, 4)
  m.tube(2.63, 0.02, 0.55, 0.12, 0.22, red)
  m.mesh(boat)
  return boat
}

function boathouse(m, r) {
  m.box(-9, 1.7, -18.2, 5.4, 3.4, 0.33, wood)
  for (const side of [-1, 1]) {
    for (const z of [-14.1, -18]) m.box(-9 + side * 2.46, 1.6, z, 0.29, 3.4, 0.28, wood)
    for (let j = 0; j < 12; j++) {
      m.box(-9 + side * 2.46, 1.5, -14.2 - j * 0.34, 0.21, 3, 0.32, choose(r, boards))
      m.box(-9 + side * 1.56, 3.68, -13 - j * 0.51, 3.7, 0.2, 0.53,
        choose(r, ['#27706b', '#338377', '#4a8b76']), -side * 0.49)
    }
    m.beam([-9, 4.61, -12.8], [-9 + side * 3.26, 2.88, -12.8], 0.15, cream, 4)
  }
  m.box(-9, 2.98, -13.95, 5.8, 0.29, 0.42, wood)
  for (let j = 0; j < 5; j++)
    m.rings(-9 + (j % 2) * 0.17, 0.2 + j * 0.31, -15, [[0, 1.69, 0.73], [0.29, 2, 0.91]], 8, j % 2 ? '#c65232' : gold)
}

function shrineAndDam(parent, m, r) {
  // An old stone owl holds the pearl between its wings.
  const x = shrine.x, z = -shrine.s - 1
  m.rings(x, -1.64, z, [[0, 1.1], [0.6, 0.88], [1.6, 0.79], [2.2, 0.64], [2.64, 0.83]], 8, stone[0])
  for (const k of [-1, 1]) {
    m.tube(x + k * 0.54, 0.88, z, 0.29, 0.62, stone[0], 5, 0.03)
    m.beam([x + k * 0.34, 0.53, z], [x + k * 0.34, 0.53, z + 0.74], 0.35, stone[1], 9)
    m.beam([x + k * 0.34, 0.53, z + 0.73], [x + k * 0.34, 0.53, z + 0.77], 0.17, ink, 8)
    m.beam([x + k * 0.68, 0, z], [x + k * 0.27, -0.47, z + 0.99], 0.27, stone[2])
  }
  m.tube(x, -0.03, z + 0.7, 0.02, 0.38, gold, 4, 0.22)
  const pearl = new Cut()
  pearl.rings(0, 0, 0, [[-0.3, 0.12], [0, 0.33], [0.29, 0.15]], 9, ['#8deeff', '#fffaeb'])
  const gem = pearl.mesh(parent, x, 0.17, -shrine.s, 'light')
  glow(gem, 0, 0, 0, 1.7)
  const path = new Cut()
  for (let i = 0; i < 10; i++) path.box(x + 0.65 * i, -0.19, -shrine.s, 0.63, 0.33, 2.01, choose(r, stone), 0, 0, r() * 0.09)
  const logs = new Cut()
  for (let j = 0; j < 26; j++) {
    const y = r() * 0.85, u = -r() * 0.97
    logs.beam([u, y, -2.1 + r()], [u + r() - 0.44, y + r() * 0.29, 1.3 + r()], 0.12, choose(r, boards), 6)
  }
  logs.box(0, 0.68, 0, 0.13, 1.95, 0.22, wood, -0.27)
  logs.box(0.27, 1.53, 0, 0.43, 0.26, 0.42, gold)
  return { gem, path: path.mesh(parent), logs: logs.mesh(parent, dam.x, 0, -dam.s) }
}

export function pondScenery(parent) {
  const r = random(3535), m = new Cut(), water = new Cut()
  const edge = (a, d, y) => [10 * d * Math.cos(a), y, -9 + 6 * d * Math.sin(a)]
  for (let j = 0; j < 96; j++) {
    const a = TAU * j / 96, b = TAU * (j + 1) / 96
    m.quad(edge(a, 1, 0), edge(b, 1, 0), edge(b, 7, 0), edge(a, 7, 0), '#8eaa50')
    m.quad(edge(a, 1, 0), edge(b, 1, 0), edge(b, 1, -2), edge(a, 1, -2), '#735a45')
    const [x, , z] = edge(a, 1, 0)
    if (Math.abs(x + 2) < 1.4 || (x > 0 && Math.abs(z + 9) < 2)) continue
    m.rings(x, -0.65, z, [[0, 0.54], [0.78, 0.42], [0.91, 0.23]], 6, choose(r, stone))
    if (r() < 0.54) cattails(m, x, z, r, -0.14)
    if (r() < 0.23) pad(water, x * 0.86, -9 + (z + 9) * 0.83, 0.46, a, r() < 0.4)
  }
  water.box(0, -0.1, -9, 21, 0.2, 13, '#228f9e')
  for (let j = 0; j < 380; j++) {
    const x = r() * 20 - 10, s = 3 + r() * 12
    water.box(x, 0.017, -s, 0.21 + r() * 0.85, 0.017, 0.038 + r() * 0.08, choose(r, ['#42b7b3', '#67d4c6', '#207f96']))
  }
  // A broken reflection of the far gables in the ripples.
  for (let j = 0; j < 29; j++) {
    const d = r() * 0.3
    water.box(-4 + d, 0.032, -14.5 + j * 0.132, (29 - j) * 0.16, 0.015, 0.092, j < 13 ? '#97bba0' : '#367e70')
  }
  const surface = water.mesh(parent, 0, 0, 0, undefined, false)
  const far = group(parent, -2, 0, -17)
  far.scale.setScalar(0.52)
  mill(far, r)
  for (let j = -10; j <= 10; j++) if (j < -3 || j > 0) tree(parent, j * 2.6, -21 - r() * 3, r)
  for (const x of [-18, 18]) for (const z of [-2, -15]) willowTree(m, x, z, r)
  for (let j = 0; j < 2000; j++) {
    const x = r() * 40 - 20, s = r() * 25 - 4
    const d = bank(x, s)
    if (d < 1.1) continue
    if (d < 1.4 || (Math.abs(x - 11) < 1.32 && s > 10) || (x < -10 && Math.abs(s - 9) < 1.38))
      m.box(x, 0.01, -s, 0.6 + r(), 0.018, 0.57, choose(r, ['#ce9a59', '#e5b66e', '#eabc7b']), 0, 0, r())
    else m.sprig(x, 0, -s, 0.17 + r() * 0.37, choose(r, ['#a9b73c', '#708b34', '#578240', cream]))
  }
  m.rings(-2, -1.7, -8.5, [[0, 2.6], [1.56, 2.28], [1.72, 2.19]], 18, ['#82624f', '#a2b846'])
  for (let j = 0; j < 19; j++) m.box(-2, -0.056, 1.5 - 0.46 * j, 2.22, 0.17, 0.44, choose(r, boards))
  for (const x of [-3.12, -0.88]) for (const z of [1.4, -2.6, -6.4]) m.tube(x, -1.6, z, 0.13, 2.04, wood)
  boathouse(m, r)
  for (const [x, s] of [[-14, 7], [-14, 11], [9, 17.6], [13, 17.6], [-3.4, 3]]) lantern(parent, x, 1.82, -s, 0.84, true)
  const { gem, path, logs } = shrineAndDam(parent, m, r)
  m.mesh(parent)
  const boat = fisherman(parent)
  let t = 0
  return (s, dt, x, reduce, { drawdown = 0 } = {}, p) => {
    if (!reduce) t += dt
    surface.position.y = -0.17 - drawdown * 1.08
    logs.position.y = -0.86 * drawdown
    path.position.y = -0.52 * (1 - drawdown)
    gem.visible = drawdown === 1 && !p?.flags.pondPearl
    boat.position.set(-6.43 + 0.22 * Math.sin(t * 0.4), surface.position.y + 0.04 * Math.sin(t * 2), -9.7 + 0.82 * Math.cos(t * 0.4))
    boat.rotation.y = -1.02 + Math.sin(t * 0.48) * 0.14
    boat.rotation.z = 0.047 * Math.sin(t * 1.6)
  }
}
