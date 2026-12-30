import { Cut, TAU, choose, cream, glow, gold, group, ink, random, red } from '../../../paper.js'
import { lantern } from '../../../village.js'
import { sack } from '../../../clearings/west/farm.js'
import { wayOut } from '../../../wayOut.js'
import { hoistPost } from '../../../millRepair.js'
import { ledges, loft, nook, ridge } from './level.js'

const wood = '#673b30', beam = '#4a2836', oak = '#a85e34', rope = '#e6ab54'
const boards = ['#d79a5e', '#c98a52', '#e3aa6b', '#bd7c48']
const shaft = loft.movers.find(o => o.part === 'hoist').path(0)[0]
const wall = { from: -20, to: 100, back: -5.2 }

// The back wall, its windows and the roof timbers.
function shell(parent, r) {
  const m = new Cut(), light = new Cut()
  const windows = [-3.9, 8.5, 20.9, 33.3, 45.7, 58.1, 70.5, 82.9]
  for (let x = wall.from; x < wall.to; x += 0.7) {
    const near = windows.find(w => Math.abs(w - x - 0.35) < 1.05)
    const tone = choose(r, ['#5d3540', '#663a42', '#6f4245', '#573040'])
    if (near === undefined) m.box(x + 0.35, 6, wall.back, 0.71, 20, 0.16, tone)
    else {
      m.box(x + 0.35, -0.6, wall.back, 0.71, 6.8, 0.16, tone)
      m.box(x + 0.35, 10.6, wall.back, 0.71, 10.8, 0.16, tone)
    }
  }
  for (const x of windows) {
    for (const side of [-1, 1]) {
      m.box(x + side * 1.08, 4, wall.back + 0.14, 0.2, 2.8, 0.28, oak)
      // Boards close the gap between the frame and the planks.
      m.box(x + side * 1.32, 4, wall.back - 0.02, 0.5, 2.5, 0.14, '#5d3540')
    }
    for (const y of [2.72, 4, 5.28]) m.box(x, y, wall.back + 0.14, 2.3, y === 4 ? 0.09 : 0.22, 0.3, oak)
    m.box(x, 4, wall.back + 0.14, 0.09, 2.5, 0.2, oak)
    // Dusty sunlight slants in from each window.
    light.quad([x - 0.95, 5.2, wall.back + 0.3], [x + 0.95, 5.2, wall.back + 0.3], [x + 3.1, -2.6, -1.6], [x + 0.9, -2.6, -1.6], '#ffd98a')
  }
  // The braces and rafters meet at the wall plate below the ridge.
  const plate = ridge - 1.3, postZ = wall.back + 0.4
  m.box((wall.from + wall.to) / 2, plate, postZ, wall.to - wall.from, 0.42, 0.5, beam)
  m.box((wall.from + wall.to) / 2, ridge + 0.15, -0.2, wall.to - wall.from, 0.36, 0.5, beam)
  for (let x = -19.4; x < wall.to; x += 6.2) {
    m.box(x, (plate - 4) / 2, postZ, 0.42, plate + 4, 0.42, beam)
    m.beam([x, plate, postZ], [x, ridge + 0.1, -0.4], 0.2, wood, 4)
    for (const side of [-1, 1])
      m.beam([x, plate - 2.5, postZ], [x + side * 2.2, plate, postZ], 0.13, oak, 4)
  }
  // Flour sacks fill the storey below.
  m.box((wall.from + wall.to) / 2, loft.bottom - 1.2, -1.5, wall.to - wall.from, 0.3, 9, beam)
  for (let i = 0; i < 200; i++) {
    const x = wall.from + r() * (wall.to - wall.from), y = loft.bottom - 1.1 + r() * 0.5, z = -4.4 + r() * 5
    if (Math.abs(x - shaft) > 2.1) sack(m, x, y, z)
  }
  // Light from the Grinding Floor shines up the hoist's shaft.
  for (const side of [-1, 1]) {
    m.box(shaft + side * 1.65, loft.bottom - 0.85, -0.9, 0.24, 0.5, 3.4, oak)
    m.box(shaft, loft.bottom - 0.85, -0.9 + side * 1.6, 3.5, 0.5, 0.24, oak)
  }
  light.box(shaft, loft.bottom - 1, -0.9, 3.1, 0.08, 3, '#ffd98a')
  light.quad([shaft - 1.5, loft.bottom - 0.9, -1], [shaft + 1.5, loft.bottom - 0.9, -1], [shaft + 0.9, 2.2, -1], [shaft - 0.9, 2.2, -1], '#ffd98a')
  m.mesh(parent)
  const shafts = light.mesh(parent, 0, 0, 0, 'light', false)
  shafts.material = shafts.material.clone()
  Object.assign(shafts.material, { transparent: true, opacity: 0.13, depthWrite: false })
}

function deck(parent, { part, x, y, width }, r) {
  const m = new Cut(), half = width / 2, count = Math.ceil(width / 0.55), w = width / count
  for (let i = 0; i < count; i++) {
    const u = -half + (i + 0.5) * w
    m.box(u, -0.08, 0, w - 0.015, 0.16, 2.1, choose(r, boards))
    m.box(u, -0.03, 1.06, w - 0.015, 0.06, 0.03, cream)
  }
  m.box(0, -0.3, 0.6, width, 0.3, 0.3, wood)
  m.box(0, -0.3, -0.6, width, 0.3, 0.3, beam)
  // Posts and braces down to the storey below, or straps up to the roof for the eaves.
  for (const side of [-1, 1]) {
    const u = side * (half - 0.25)
    if (part === 'eaves') m.beam([u, 0, -0.8], [u, ridge - y, -0.8], 0.07, wood, 4)
    else {
      m.box(u, (loft.bottom - 1.2 - y) / 2, -0.6, 0.3, y - loft.bottom + 0.8, 0.3, beam)
      m.beam([u, -1.3, 0.3], [u - side * 0.95, -0.35, 0.3], 0.1, oak, 4)
    }
  }
  if (part === 'belfry') for (const u of [-2.3, 2.3]) sack(m, u, 0, -0.75)
  if (part === 'landing') for (const u of [-0.2, 2.2, 2.9]) sack(m, u, 0, -0.75)
  m.mesh(parent, x, y)
}

// A bundle of sacks with a board across the top, hung from two ropes that meet at the ridge.
function bundle(parent, width) {
  const m = new Cut()
  m.box(0, -0.08, 0, width, 0.16, 1.5, '#ffb842')
  m.box(0, -0.03, 0.76, width, 0.06, 0.03, '#fff4aa')
  for (const x of [-0.23, 0.23]) sack(m, x * width, -1.04, 0.1)
  sack(m, 0, -1.12, -0.3)
  m.box(0, -0.62, 0.48, width * 0.9, 0.08, 0.06, rope)
  return m.mesh(parent)
}

function cage(parent, width) {
  const m = new Cut()
  m.box(0, -0.1, 0, width, 0.2, 1.9, '#ffb842')
  m.box(0, -0.04, 0.97, width, 0.08, 0.04, '#fff4aa')
  m.box(0, -0.27, 0, width - 0.2, 0.16, 1.6, wood)
  for (const side of [-1, 1]) {
    m.box(side * (width / 2 - 0.1), 1.2, -0.85, 0.14, 2.5, 0.14, oak)
    m.beam([side * (width / 2 - 0.1), 2.4, -0.85], [0, 3, -0.85], 0.07, oak, 4)
  }
  m.box(0, 2.42, -0.85, width, 0.14, 0.14, oak)
  m.beam([0, 3, -0.95], [0, 3, -0.75], 0.14, ink, 8)
  return m.mesh(parent)
}

function hookMesh(parent) {
  const m = new Cut()
  let last = [0, 0.75, 0]
  for (let i = 0; i <= 9; i++) {
    const a = 0.2 + i * 0.46, next = [Math.sin(a) * 0.36, 0.18 + Math.cos(a) * 0.36, 0]
    m.beam(last, next, 0.085, i > 7 ? gold : '#55485c', 6, i === 9 ? 0.02 : 0.085)
    last = next
  }
  m.tube(0, 0.68, 0, 0.17, 0.3, gold, 8)
  // A scrap of red cloth warns of it.
  m.blade([0.1, 0.75, 0.05], [0.62, 0.5, 0.05], 0.13, red)
  return m.mesh(parent)
}

// A line that is stretched and turned to reach between two moving points.
function strand(parent, color, z) {
  const m = new Cut()
  m.beam([0, 0, 0], [0, 1, 0], 0.035, color, 4)
  const mesh = m.mesh(parent, 0, 0, z)
  return (ax, ay, bx, by) => {
    mesh.position.set(ax, ay, z)
    mesh.scale.y = Math.hypot(bx - ax, by - ay)
    mesh.rotation.z = -Math.atan2(bx - ax, by - ay)
  }
}

function mouse(parent, x, y, z) {
  const g = group(parent, x, y, z), m = new Cut(), fur = '#a28a94'
  m.rings(0, 0, 0, [[0, 0.09, 0.13], [0.1, 0.14, 0.2], [0.21, 0.05, 0.08]], 7, fur)
  m.beam([0, 0.12, 0.12], [0, 0.09, 0.32], 0.09, fur, 6, 0.02)
  for (const side of [-1, 1]) {
    m.beam([side * 0.08, 0.2, 0.14], [side * 0.08, 0.2, 0.17], 0.07, '#e6a6a0', 7)
    m.box(side * 0.05, 0.14, 0.23, 0.025, 0.03, 0.025, ink)
  }
  m.beam([0, 0.05, -0.17], [0.12, 0.05, -0.5], 0.022, '#e6a6a0', 4, 0.008)
  m.mesh(g)
  g.scale.setScalar(1.5)
  g.rotation.y = 0.9
  return g
}

function keepsakes(parent, r) {
  const m = new Cut()
  // A pie cools on the sill beside a snapped clothes peg.
  m.box(-2.6, 0.45, -0.72, 1.5, 0.9, 0.62, oak)
  m.tube(-2.75, 0.9, -0.72, 0.27, 0.13, '#d68a3b', 12, 0.36)
  m.tube(-2.75, 1.03, -0.72, 0.34, 0.06, '#f4bd63', 12, 0.2)
  for (let i = 0; i < 8; i++) m.box(-2.75 + Math.sin(i * TAU / 8) * 0.34, 1.06, -0.72 + Math.cos(i * TAU / 8) * 0.34, 0.11, 0.07, 0.11, '#e39a45')
  m.box(-2.12, 0.93, -0.6, 0.3, 0.05, 0.06, cream, 0, 0, 0.6)
  m.box(-1.96, 0.93, -0.46, 0.26, 0.05, 0.06, cream, 0, 0, -0.5)
  // An open chest spills its coins behind the torn sack.
  const { x, y } = nook
  m.box(x + 0.1, y + 0.24, -0.62, 0.95, 0.48, 0.6, '#8d4b30')
  for (const side of [-1, 1]) m.box(x + 0.1 + side * 0.4, y + 0.25, -0.6, 0.1, 0.52, 0.64, gold)
  m.box(x + 0.1, y + 0.72, -0.98, 0.98, 0.56, 0.12, '#a85e34', 0, -0.35)
  for (let i = 0; i < 16; i++) m.tube(x + 0.1 + (r() - 0.5) * 0.75, y + 0.44 + r() * 0.08, -0.62 + (r() - 0.5) * 0.4, 0.1, 0.03, gold, 8)
  m.rings(x - 0.95, y, 0.55, [[0, 0.42], [0.5, 0.52], [1.1, 0.44], [1.4, 0.16]], 8, '#f6d7a0')
  m.blade([x - 0.8, y + 1.05, 0.98], [x - 0.95, y + 0.3, 1.05], 0.13, '#7a4635')
  for (let i = 0; i < 24; i++) m.tube(x - 1 + r() * 0.9, y + 0.01, 0.5 + r() * 0.5, 0.04 + r() * 0.09, 0.03, '#fff3d5', 6)
  m.mesh(parent)
}

// The prize sash runs from the window to the bell's frame, then over the hoist to a post on the
// landing, where it hangs low enough to cut.
function prizeSash(parent) {
  const m = new Cut(), back = -1.9, front = -0.85
  const frame = [loft.bell.x - 1.035, loft.bell.y + 2.5, front]
  const knot = [hoistPost.x, hoistPost.y + 1.75, front + 0.2]
  const line = [
    [-3.9, 5.1, back], [3, 6.9, back], [10, 6.3, back], [17, 7.1, back], [25, 6.8, back], [32, 7.2, back], [40, 7, back], [45, 7.6, back],
    frame, [55.5, 7.7, back], [61, 7.3, back], [67, 7.9, back], [71.5, 7.4, back], knot,
  ]
  for (let i = 1; i < line.length; i++)
    for (let j = 0; j < 6; j++) {
      const at = t => line[i].map((v, k) => line[i - 1][k] + (v - line[i - 1][k]) * t - (k === 1 ? Math.sin(Math.PI * t) * 0.35 : 0))
      const [ax, ay, az] = at(j / 6), [bx, by, bz] = at((j + 1) / 6)
      m.quad([ax, ay - 0.15, az], [bx, by - 0.15, bz], [bx, by + 0.15, bz + 0.1], [ax, ay + 0.15, az + 0.1], red)
    }
  for (const [x, y, z] of [frame, knot]) {
    m.box(x, y, z + 0.1, 0.32, 0.34, 0.36, red)
    m.blade([x, y, z + 0.31], [x - 0.42, y - 0.95, z + 0.35], 0.15, red)
    m.blade([x, y, z + 0.31], [x + 0.2, y - 1.15, z + 0.35], 0.15, red)
  }
  const sash = m.mesh(parent)
  sash.name = 'sash'
  return sash
}

// Stairs down to the yard, past the end of the landing.
function stairs(parent, r) {
  const { x, y, width } = ledges.at(-1), m = new Cut()
  for (let i = 0; i < 9; i++) m.box(0.25 + i * 0.45, -0.3 - i * 0.4, 0, 0.5, 0.14, 1.9, choose(r, boards))
  for (const z of [-0.95, 0.95]) {
    m.beam([0, -0.3, z], [4.1, -3.95, z], 0.13, wood, 4)
    if (z > 0) continue
    m.box(0, 0.6, z, 0.16, 1.3, 0.16, oak)
    m.beam([0, 1.15, z], [4.1, -2.5, z], 0.08, oak, 4)
    for (const u of [1.35, 2.7]) m.box(u, 0.3 - u * 0.89, z, 0.1, 1.1, 0.1, oak)
  }
  m.mesh(parent, x + width / 2, y)
}

// Leaves blow out through the window and down the stairs, as they do along every way out.
function ends(scene) {
  return [[-2.4, 0, -1], [loft.end + 2.6, ledges.at(-1).y, 1]].map(([x, y, dx]) => {
    const g = group(scene, x, y, 0), o = { x, s: 0, dx, ds: 0, quiet: true }
    g.scale.setScalar(0.6)
    wayOut(g, null, o)
    return o
  })
}

export function loftScenery(scene, { player, movers, hooks: swinging }) {
  const r = random(3909)
  shell(scene, r)
  for (const ledge of ledges) deck(scene, ledge, r)
  keepsakes(scene, r)
  const sash = prizeSash(scene), post = new Cut()
  post.box(0, 1.05, -0.85, 0.2, 2.1, 0.2, oak)
  post.box(0, 2.12, -0.85, 0.3, 0.1, 0.3, gold)
  post.mesh(scene, hoistPost.x, hoistPost.y)
  stairs(scene, random(3928))
  const ways = ends(scene)
  for (const [x, y] of [[1.6, 0], [loft.end + 2.6, ledges.at(-1).y]]) lantern(group(scene, x, y, -0.83), 0, 1.94, 0, 0.8, true)
  glow(scene, 20.9, 5, -4.6, 5)
  glow(scene, shaft, loft.bottom - 0.4, 0.2, 5.5)
  const loads = movers.map(o => {
    const lift = o.part === 'hoist'
    return {
      o, lift, mesh: (lift ? cage : bundle)(scene, o.width),
      ropes: lift ? [strand(scene, rope, -0.85)] : [strand(scene, rope, -0.55), strand(scene, rope, 0.55)],
    }
  })
  const irons = swinging.map(o => ({ o, mesh: hookMesh(scene), rope: strand(scene, '#55485c', 0) }))
  const mice = [[37.1, 2, -0.75], [8.8, 5.39, -4.95], [63.9, 2, -0.75]].map(o => mouse(scene, ...o))
  const flour = new Cut()
  for (let i = 0; i < 200; i++) flour.box(r() * 92 - 6, r() * 9 - 2, r() * 5 - 4.6, 0.035, 0.035, 0.035, '#fff3d5', r(), r())
  const dust = flour.mesh(scene, 0, 0, 0, 'light')
  return (dt, reduce) => {
    const t = player.time
    sash.visible = !player.repaired
    for (const { o, lift, mesh, ropes } of loads) {
      mesh.position.set(o.x, o.y, 0)
      const { x } = o
      if (lift) ropes[0](x, o.y + 3, x, ridge)
      else {
        // The board stays level, so it always matches its footing.
        ropes[0](x - o.width / 2 + 0.15, o.y, x, ridge)
        ropes[1](x + o.width / 2 - 0.15, o.y, x, ridge)
      }
    }
    irons.forEach(({ o, mesh, rope }) => {
      mesh.position.set(o.x, o.y, 0)
      rope(o.x, o.y + 0.9, o.pivot, ridge)
    })
    if (reduce) return
    for (const o of ways) o.drift(t)
    dust.position.set(Math.sin(t * 0.3) * 0.6, Math.sin(t * 0.21) * 0.4, 0)
    mice.forEach((g, i) => { g.scale.y = 1.5 + 0.12 * Math.max(0, Math.sin(t * 5 + i * 2)) })
  }
}
