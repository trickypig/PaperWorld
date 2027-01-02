import { Cut, TAU, choose, cream, group, lightPool, random, shadow } from '../../paper.js'
import { tree } from '../../village.js'
import { boardwalk, dryingRack, paperBoat, pulpVat, reedBales, reedHut, rushlight, tripHammer } from '../reeds/craft.js'
import { shadowSheet } from '../reeds/picture.js'
import { bulrush, deadTree, gilt, glints, greens, grey, heron, husk, lily, plank, pulp, reeds, shade, timber, water } from '../reeds/plants.js'
import { bales, banks, boards, elevation, floor, hammer, sheets, stones, teasel, towboat, vat, yard } from './layout.js'

const level = -0.55
const inBank = (x, s, grow = 0) => Object.values(banks).some(([u, v, a, b]) => Math.hypot((x - u) / (a + grow), (s - v) / (b + grow)) < 1)
const onBoards = (x, s, gap) => Object.values(boards).some(([u, v, w, d]) => Math.abs(x - u) < w + gap && Math.abs(s - v) < d + gap) || Math.hypot(x - yard.x, s - yard.s) < yard.radius + gap
const shore = (x, s) => Math.min(...Object.values(banks).map(([u, v, a, b]) => Math.hypot((x - u) / a, (s - v) / b) - 1)) * 2.6

function mudbanks(parent, r) {
  const m = new Cut()
  for (const [x, s, a, b] of Object.values(banks)) {
    m.rings(x, 0, -s, [[-1.3, a * 1.3, b * 1.3], [level, a * 1.13, b * 1.13], [-0.12, a * 1.03, b * 1.03], [0, a * 0.97, b * 0.97]], 22, ['#77683f', '#8f7c48', '#a39a52'])
    // Trodden mats of old reeds.
    for (let j = 0; j < a * b * 9; j++) {
      const t = r() * TAU, d = Math.sqrt(r()) * 0.93, u = x + Math.sin(t) * a * d, v = s + Math.cos(t) * b * d
      if (r() < 0.62) m.box(u, 0.012 + r() * 0.012, -v, 0.34 + r() * 0.6, 0.012, 0.07 + r() * 0.07, choose(r, ['#c9b366', '#b7a653', '#d8c27a', '#a9a04f']), 0, 0, r() * TAU)
      else for (const k of [-1, 1]) m.blade([u, 0, -v], [u + k * 0.1, 0.12 + r() * 0.2, -v], 0.04, choose(r, greens))
    }
  }
  for (const [x, s] of stones) {
    const turn = r() * 3
    m.rings(x, 0, -s, [[-1, 0.7], [level, 0.86, 0.78], [-0.05, 0.84, 0.76], [0, 0.76, 0.68]], 9, ['#6b7a7a', '#8c9a95', '#b9c2b2'], turn)
    for (let j = 0; j < 3; j++) m.tube(x + (r() - 0.5) * 0.7, 0.002, -s + (r() - 0.5) * 0.6, 0.06 + r() * 0.08, 0.006, '#9aa96a', 6)
  }
  m.mesh(parent)
}

function decking(parent, r) {
  const m = new Cut(), R = yard.radius
  // The yard's boards run around the vat like the rings of a tree.
  for (let k = 0; k < 9; k++) {
    const a = k * R / 9, b = (k + 1) * R / 9 - 0.035, n = Math.max(6, Math.round((k + 1) * 5.2)), turn = r() * TAU
    for (let j = 0; j < n; j++) {
      const p = (i, d) => { const t = turn + (i * TAU + (i === j ? 0.05 : -0.05) / (k + 1)) / n; return [yard.x + d * Math.sin(t), 0, -yard.s + d * Math.cos(t)] }
      const [c, d, e, f] = [p(j, a), p(j + 1, a), p(j + 1, b), p(j, b)]
      m.quad(f, e, d, c, choose(r, plank))
      if (k === 8) m.quad(f, e, [e[0], -0.16, e[2]], [f[0], -0.16, f[2]], '#8a6a45')
    }
  }
  for (let j = 0; j < 15; j++) { const t = j * TAU / 15; m.tube(yard.x + (R - 0.12) * Math.sin(t), -1.6, -yard.s + (R - 0.12) * Math.cos(t), 0.11, 1.56, choose(r, grey), 6) }
  for (const [key, [x, s, w, d]] of Object.entries(boards)) {
    if (key === 'steps') continue
    boardwalk(m, r, { x, z: -s, width: w * 2, depth: d * 2, y: 0.012, along: key === 'pier' ? 'z' : 'x' })
  }
  // The pier goes on into the marsh, and the steps on up to the village.
  boardwalk(m, r, { x: 0, z: 9, width: 2.5, depth: 14.2, y: 0.01, along: 'z' })
  const [x, , w] = boards.steps
  for (let s = 17.2; s < 29; s += 0.52) {
    const y = elevation(0, s)
    m.box(x, y - 0.11, -s, w * 2, 0.22, 0.54, choose(r, plank))
    for (const k of [-1, 1]) if (Math.round(s * 2) % 4 === 0) m.tube(x + k * (w + 0.06), -1.5, -s, 0.1, y + 2.4, choose(r, grey), 6)
  }
  for (const k of [-1, 1]) m.beam([x + k * (w + 0.06), elevation(0, 18.4) + 0.84, -18.2], [x + k * (w + 0.06), elevation(0, 29) + 0.84, -29], 0.05, timber, 5)
  m.mesh(parent)
}

// The bank below the village, where the last of the maples stop.
function hillside(parent, r) {
  const m = new Cut(), edge = (x, k) => 22.6 + k * 2.6 + Math.sin(x * 0.4 + k) * 0.7 + Math.abs(x) * 0.05
  const high = k => k ? 0.35 + k * 1.15 : -0.8
  for (let x = -34; x < 34; x += 2) for (let k = 0; k < 6; k++) {
    if (Math.abs(x + 1) < 1.1 && k < 3) continue
    const p = (u, j) => [u, high(j), -edge(u, j)]
    m.quad(p(x, k), p(x + 2, k), p(x + 2, k + 1), p(x, k + 1), choose(r, k < 1 ? ['#cdb673', '#c4ab66'] : ['#c9c968', '#b7bd58', '#d4cc74', '#d8c46a']))
  }
  for (let j = 0; j < 240; j++) {
    const x = (r() - 0.5) * 62, k = 1 + r() * 4
    if (Math.abs(x) > 2.4) reeds(m, r, x, high(k) - 0.1, -edge(x, k), 0.5 + r() * 0.5, 4, [...greens, ...gilt], null)
  }
  m.mesh(parent)
  for (const [x, k, size] of [[-7, 4.6, 0.75], [7.6, 4.4, 0.8], [-13.5, 5, 0.95], [14.6, 5, 0.9], [-21, 5, 1], [22, 5, 1.05], [3.9, 5.2, 0.62]])
    tree(group(parent, 0, high(k) - 0.3, 0), x, -edge(x, k), r, size)
}

function marsh(parent, r) {
  const m = new Cut(), lilies = new Cut()
  const open = (x, s) => Math.abs(x) < 1.9 && s < 9
  for (let j = 0; j < 1750; j++) {
    const x = (r() - 0.5) * 62, s = -13 + r() * 35.5, near = Math.max(0, 1 - Math.hypot(x / 21, (s - 9) / 15))
    if (floor(x, s) || onBoards(x, s, 0.4) || open(x, s) || stones.some(([u, v]) => Math.hypot(x - u, s - v) < 1.35)) continue
    if (Math.hypot(x - towboat.x, (s - towboat.s) * 0.7) < 2.1) continue
    const bank = shore(x, s)
    // Thick at the edges of the map and along the banks, with open water between.
    if (bank > 0.75 && r() < 0.35 + near * 1.15) continue
    // Nothing tall may stand between the knight and the camera.
    const hides = [1, 2, 3].some(d => floor(x, s + d) || onBoards(x, s + d, 0))
    const height = hides ? 0.5 + r() * 0.35 : s < 0 ? 0.7 + r() * 0.5 : 1.2 + r() * 1.2
    if (r() < 0.2) bulrush(m, r, x, level - 0.1, -s, height * 1.05)
    else reeds(m, r, x, level - 0.1, -s, height, hides ? 4 : 6, r() < 0.3 ? gilt : r() < 0.3 ? shade : greens)
  }
  for (let j = 0; j < 120; j++) {
    const x = (r() - 0.5) * 42, s = -8 + r() * 30
    if (inBank(x, s, 0.7) || onBoards(x, s, 0.5) || Math.hypot(x - towboat.x, s - towboat.s) < 2.4) continue
    lily(lilies, x, level + 0.01, -s, 0.26 + r() * 0.36, r() * TAU, r() < 0.24 ? choose(r, ['#b9a3cf', '#f7ebcb', '#e9d08a']) : null)
  }
  m.mesh(parent)
  return lilies.mesh(parent, 0, 0, 0, undefined, false)
}

// A flat-bottomed boat with a lantern pole, waiting for a tow.
function moored(parent) {
  const g = group(parent, towboat.x, level, -towboat.s), m = new Cut()
  g.name = 'towboat'
  m.rings(0, 0, 0, [[-0.14, 0.62, 1.7], [0.3, 0.92, 2.15], [0.42, 0.96, 2.22], [0.42, 0.82, 2.04], [0.1, 0.64, 1.72]], 12, ['#6f5a48', '#c2964f', '#e3c27a', '#8a6a45'])
  for (const z of [-1, 0.1, 1.1]) m.box(0, 0.34, z, 1.6, 0.07, 0.3, '#b58845')
  m.beam([0, 0.2, -1.5], [0, 2.1, -1.62], 0.045, timber, 5)
  m.box(0.16, 1.95, -1.62, 0.34, 0.05, 0.05, timber)
  m.beam([-0.85, 0.5, 0.4], [-2.4, 0.66, 0.3], 0.022, '#d8c27a', 4)
  m.mesh(g)
  return t => { g.position.y = level + 0.035 * Math.sin(t * 1.3); g.rotation.z = 0.025 * Math.sin(t * 1.1 + 1) }
}

export function landingScenery(parent) {
  const r = random(5701)
  water(parent, r, {
    x: [-36, 36], z: [-27, 20], y: level, cell: 1.5,
    depth: (x, z) => Math.min(1, Math.max(0, shore(x, -z) * 0.34) + 0.12 * Math.sin(x * 0.7 + z * 0.4)),
  })
  const sky = glints(parent, r, 420, r => { const x = (r() - 0.5) * 56, s = -12 + r() * 34; return inBank(x, s, 0.3) ? null : [x, -s] }, level)
  mudbanks(parent, r)
  decking(parent, r)
  hillside(parent, r)
  const lilies = marsh(parent, r), boat = moored(parent)

  reedHut(parent, r, 14.1, 0, -17.3, { turn: -0.14 })
  reedHut(parent, r, -19.5, 0, -18, { turn: 0.4, size: 0.92 })
  reedHut(parent, r, 24.5, 0, -18.2, { turn: -0.55, size: 0.86, lit: false })
  const racks = [dryingRack(parent, r, 9.6, -15.25, 3, 0.08), dryingRack(parent, r, 20, -7.4, 4, -0.3)]
  const stir = pulpVat(parent, vat.x, -vat.s, vat.radius), pound = tripHammer(parent, hammer.x, -hammer.s, 0.5)
  const m = new Cut()
  reedBales(m, r, bales.x, -bales.s, 5)
  // Everything that came down the stream this week, most of it from the miller.
  for (let j = 0; j < 11; j++) paperBoat(m, teasel.x - 0.9 + r() * 1.3, 0.02 + (j > 6 ? 0.22 : 0), -teasel.s - 1.1 - r() * 0.7, 0.36 + r() * 0.16, r() * TAU, choose(r, [pulp, '#e9dcb4', '#d9d3b6']))
  m.mesh(parent)
  shadow(parent, bales.x, -bales.s, 3)
  for (const [x, z, h, nests] of [[-26, -21, 8, [[1, 0.6, 0.9], [-1, 0.8, 0.7]]], [27, -20.5, 9, [[-1, 0.62, 1]]], [-25, 2, 6.5, [[1, 0.7, 0.8]]]]) deadTree(parent, r, x, level, z, h, nests)
  const fleet = [0, 1, 2, 3].map(j => { const b = new Cut(); paperBoat(b, 0, 0, 0, 0.42, j, j % 2 ? pulp : '#e9dcb4'); return b.mesh(parent) })

  const hung = sheets.map(({ x, s, rush, picture }, n) => ({
    show: shadowSheet(parent, x, 0, -s, picture), burn: rushlight(parent, rush.x, 0, -rush.s), id: '57rush' + n, light: undefined,
  }))
  // Once all three are lit, the rest catch one after another, out from the yard.
  const runners = [[-4.6, 13.4], [4.7, 13.4], [-7.4, 13.4], [7.3, 13.4], [1.55, 7.8], [-1.55, 5], [-10.4, 13.4], [10, 11], [1.55, 1.8], [-16, 13.5], [-1.55, -1.2], [16.1, 11], [-1.95, 19.4], [1.95, 21]]
    .map(([x, s]) => ({ burn: rushlight(parent, x, elevation(x, s), -s, { tall: 0.85, pool: false }), wait: Math.hypot(x, s - yard.s) * 0.16 }))
  lightPool(group(parent, 14, 0, -14.3), 3.4, 2.4, true)
  let t = 0, caught
  return (s, dt, x, reduce, hero, p) => {
    t += reduce ? 0 : dt
    for (const o of hung) {
      const lit = !!p?.flags[o.id]
      // Sheets lit on an earlier visit are already up.
      o.light = o.light === undefined || reduce ? +lit : Math.min(+lit, o.light + dt / 1.5)
      o.show(o.light)
      o.burn(lit, t, reduce)
    }
    const all = hung.every(o => p?.flags[o.id])
    caught = all ? caught === undefined ? 99 : caught + dt : 0
    for (const o of runners) o.burn(all && caught > o.wait, t, reduce)
    racks.forEach(move => move(t, reduce))
    stir(t, reduce)
    pound(t, reduce)
    boat(t)
    sky.position.x = 0.3 * Math.sin(t * 0.35)
    lilies.position.y = 0.012 * Math.sin(t * 1.2)
    fleet.forEach((mesh, j) => {
      const u = (t * 0.02 + j / 4) % 1
      mesh.position.set(-22 + u * 15 + Math.sin(u * 9 + j), level + 0.02, -10.2 + Math.sin(u * 7 + j * 2) * 0.5 - j * 0.2)
      mesh.rotation.y = 0.4 * Math.sin(t * 0.3 + j)
      mesh.scale.setScalar(Math.min(1, u * 9, (1 - u) * 9))
    })
  }
}
