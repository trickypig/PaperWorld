import { Cut, TAU, choose, clamp, cream, glow, group, random } from '../../../paper.js'
import { wayOut } from '../../../wayOut.js'
import { skies } from '../../../skies.js'
import { boardwalk, paperBoat, reedHut, rushlight } from '../../../clearings/reeds/craft.js'
import { shadowSheet } from '../../../clearings/reeds/picture.js'
import { bulrush, deadTree, gilt, glints, greens, grey, husk, lily, nest, plank, pulp, reeds, shade, timber, water as marsh } from '../../../clearings/reeds/plants.js'
import { lanternSnail } from '../../snail.js'
import { pikeView } from '../../pikes.js'
import { end, ledges, mat, water, walk } from './level.js'

const all = part => ledges.filter(l => l.part === part), only = part => all(part)[0]
const left = l => l.x - l.width / 2, right = l => l.x + l.width / 2
const [landing, dock, sand, porch, rest, before, between, after, far] = ['landing', 'dock', 'sand', 'porch', 'rest', 'before', 'between', 'after', 'end'].map(only)
const bed = -2.7
// The boards are dark where the long pike comes over.
const splashed = x => [80, 92].some(slot => Math.abs(x - slot) < 2.7)
// How much of the south has come down with the water, from none at the landing to a few threads at the end.
const stain = x => clamp((x - 62) / 70, 0, 0.09)

function decks(parent, r) {
  const m = new Cut()
  for (const l of [landing, dock, porch, rest, before, between, after, far]) {
    boardwalk(m, r, { x: l.x, z: 0, width: l.width, depth: 2.1, y: l.y, bed, wet: splashed })
    // Crossed braces, so the water shows between the legs.
    for (let x = left(l) + 0.3; x + 2.2 < right(l); x += 2.5) for (const way of [-1, 1])
      m.beam([x, l.y - 1.2 + way * 0.75, 0.84], [x + 2.1, l.y - 1.2 - way * 0.75, 0.84], 0.045, choose(r, grey), 4)
    for (let x = left(l) + 0.4; x < right(l); x += 0.7 + r() * 1.1) if (!splashed(x)) reeds(m, r, x, l.y - 0.1, -1.12, 0.5 + r() * 0.5, 3, greens, null)
  }
  // What a splash leaves behind.
  for (const x of [79.6, 78.5, 81.5, 82.7, 90.5, 89.4, 93.5, 94.6]) for (let j = 0; j < 3; j++)
    m.rings(x + (r() - 0.5) * 0.9, 0.303, (r() - 0.5) * 1.5, [[0, 0.16 + r() * 0.2, 0.1], [0.004, 0.14, 0.09]], 8, '#8fb9ac', r() * 3)
  // Steps back down to the landing.
  for (let j = 0; j < 12; j++) m.box(left(landing) - 0.3 - j * 0.52, -0.06, 0, 0.48, 0.1, 2.05 + r() * 0.1, choose(r, plank))
  m.mesh(parent)
}

function sandbar(parent, r) {
  const m = new Cut(), { x, y, width } = sand
  m.rings(x, y, 0, [[-1.4, width * 0.55, 3.2], [-0.16, width * 0.515, 1.9], [0, width * 0.5, 1.35]], 26, ['#9a8750', '#cdb673', '#dcc98a'])
  for (let j = 0; j < 90; j++) m.box(x + (r() - 0.5) * width * 0.9, y + 0.01, (r() - 0.5) * 2, 0.16 + r() * 0.5, 0.01, 0.05, choose(r, ['#eadca6', '#c4ab66', '#b79e5c']), 0, 0, (r() - 0.5) * 0.6)
  for (let j = 0; j < 9; j++) m.rings(x + (r() - 0.5) * width * 0.85, y, -0.7 - r() * 0.4, [[0, 0.16 + r() * 0.15], [0.08, 0.13], [0.12, 0.05]], 7, choose(r, ['#b9c2b2', '#8c9a95']), r())
  m.mesh(parent)
}

// A hoop with a sheet of paper laced over it. Returns (t, reduce) => {}, which beats it.
function drum(parent, r, l, player) {
  const g = group(parent, l.x, l.y, 0), m = new Cut(), skin = new Cut(), R = l.width / 2
  g.name = 'drum'
  m.rings(0, 0, 0, [[-2.9, R * 0.66], [-0.75, R * 0.82], [-0.08, R * 0.98], [0.02, R], [-0.04, R * 0.9]], 18, ['#6f5a48', '#8a6a45', '#b58845', '#8a6a45'])
  for (const h of [-0.3, -0.95]) m.rings(0, h, 0, [[0, R * (h < -0.5 ? 0.83 : 0.96)], [0.09, R * (h < -0.5 ? 0.85 : 0.98)]], 18, '#7c93a0')
  for (let j = 0; j < 18; j++) {
    const a = j * TAU / 18, b = (j + 0.5) * TAU / 18
    m.beam([R * 0.99 * Math.sin(a), -0.02, R * 0.99 * Math.cos(a)], [R * 0.97 * Math.sin(b), -0.28, R * 0.97 * Math.cos(b)], 0.016, pulp, 3)
    m.beam([R * 0.97 * Math.sin(b), -0.28, R * 0.97 * Math.cos(b)], [R * 0.99 * Math.sin(b + 0.17), -0.02, R * 0.99 * Math.cos(b + 0.17)], 0.016, pulp, 3)
  }
  m.mesh(g)
  for (let j = 0; j < 18; j++) {
    const at = (k, d, y) => [R * d * Math.sin(k * TAU / 18), y, R * d * Math.cos(k * TAU / 18)]
    skin.triangle([0, 0, 0], at(j, 0.5, 0.012), at(j + 1, 0.5, 0.012), j % 2 ? husk : '#edcb7c')
    skin.quad(at(j, 0.5, 0.012), at(j, 0.98, 0.03), at(j + 1, 0.98, 0.03), at(j + 1, 0.5, 0.012), j % 2 ? pulp : '#fff8e4')
  }
  const sheet = skin.mesh(g)
  return (t, reduce) => {
    const age = player.drum === l ? t - player.drummed : 9
    const wave = reduce || age > 1.2 ? 0 : Math.exp(-5 * age) * Math.cos(24 * age)
    sheet.position.y = -0.16 * wave
    sheet.scale.set(1 - 0.03 * wave, 1, 1 - 0.03 * wave)
  }
}

// An old nest, wide enough to stand in, in the fork of a tree that gave up long ago.
function roost(parent, r, l) {
  const m = new Cut(), { x, y, width } = l, wood = ['#7c93a0', '#6b6558', '#8f8468', '#a3987a']
  m.rings(x, y, 0, [[-0.75, width * 0.26, 0.5], [-0.3, width * 0.45, 0.95], [-0.05, width * 0.5, 1.05], [-0.03, width * 0.4, 0.8]], 16, ['#5f5a4d', '#7a705a', '#8f8468'])
  for (let j = 0; j < 95; j++) {
    const u = (r() - 0.5) * 2, h = r() * 0.6, wide = width / 2 * (1 - h * 0.5), len = 0.5 + r() * 0.7, z = (r() < 0.6 ? 1 : -1) * (0.6 + r() * 0.5) * (1 - h * 0.4)
    m.beam([x + u * wide - len / 2, y - 0.06 - h, z], [x + u * wide + len / 2, y - 0.06 - h + (r() - 0.5) * 0.24, z + (r() - 0.5) * 0.3], 0.03, choose(r, wood), 4, 0.014)
  }
  // Lined with soft things. Some of them had writing on.
  for (let j = 0; j < 34; j++) m.box(x + (r() - 0.5) * width * 0.86, y - 0.012 + r() * 0.012, (r() - 0.5) * 1.5, 0.3 + r() * 0.4, 0.012, 0.09 + r() * 0.12, choose(r, ['#dcc98a', '#c9b366', pulp, '#b7ad4f']), 0, 0, r() * 3)
  const trunk = [x + (r() - 0.5) * width * 0.3, -1.25]
  for (let j = 0; j < 6; j++) {
    const at = k => [trunk[0] + Math.sin(k * 1.1 + x) * 0.16, bed + (y + 3.2 - bed) * k / 6, trunk[1]]
    m.beam(at(j), at(j + 1), 0.36 - j * 0.045, choose(r, ['#8c989a', '#77868b', '#9fa8a2']), 7, 0.36 - (j + 1) * 0.045)
  }
  for (const side of [-1, 1]) {
    m.beam([trunk[0], y - 1.9, trunk[1]], [x + side * width * 0.36, y - 0.5, -0.25], 0.17, '#8c989a', 6, 0.1)
    m.beam([trunk[0], y - 1.3, trunk[1]], [x + side * width * 0.2, y - 0.5, 0.4], 0.12, '#77868b', 5, 0.08)
    const tip = [trunk[0] + side * (0.9 + r() * 0.6), y + 2.2 + r(), trunk[1] - 0.2]
    m.beam([trunk[0], y + 1.1 + r() * 0.6, trunk[1]], tip, 0.11, '#9fa8a2', 5, 0.05)
    m.beam(tip, [tip[0] + side * 0.5, tip[1] + 0.7, tip[2]], 0.05, '#8c989a', 4, 0.01)
  }
  m.mesh(parent)
}

function raft(m, r, { x, y, width }) {
  for (let j = 0; j < 7; j++) {
    const z = -0.93 + j * 0.31
    for (let k = 0; k < 5; k++) m.beam([x - width / 2 - r() * 0.12, y - 0.13 - (k % 2) * 0.09, z + (k - 2) * 0.055], [x + width / 2 + r() * 0.12, y - 0.13 - (k % 2) * 0.09, z + (k - 2) * 0.055], 0.12, choose(r, gilt), 5)
  }
  for (const u of [-0.34, 0, 0.34]) m.box(x + u * width, y - 0.13, 0, 0.1, 0.32, 2.16, '#7c5f3d')
  for (const s of [-1, 1]) m.tube(x + s * (width / 2 - 0.25), bed, -1.05, 0.07, y - bed + 0.7, choose(r, grey), 5)
}

// A lotus leaf on a long stalk, which bows before it sinks.
function lotus(parent, r, o) {
  const g = group(parent), m = new Cut()
  g.name = 'pad'
  lily(m, 0, -0.03, 0, o.width / 2 + 0.06, r() * TAU, null)
  for (let j = 0; j < 9; j++) { const a = j * TAU / 9 + 0.2; m.beam([0, 0.005, 0], [0.82 * Math.sin(a), 0.025, 0.82 * Math.cos(a)], 0.014, '#c9d68a', 3) }
  m.beam([0, -0.05, 0], [0.12, -3.4, -0.1], 0.07, '#5b7a50', 6, 0.1)
  m.mesh(g)
  return (t, reduce) => {
    g.position.set(o.x, o.y, 0)
    const wobble = o.held && !reduce ? Math.min(1, o.held / o.sink.after) : 0
    g.rotation.z = 0.035 * wobble * Math.sin(t * 24)
  }
}

// Eight lengths of walkway, and what is left of the roll running on ahead of them.
function rollout(parent, r, { player, movers }) {
  const strips = movers.filter(o => o.part === 'mat'), g = group(parent)
  const meshes = strips.map(o => {
    const m = new Cut(), n = 5
    for (let j = 0; j < n; j++) m.box((j + 0.5) * o.width / n - o.width / 2, -0.05, 0, o.width / n - 0.03, 0.1, 1.9 + r() * 0.1, choose(r, plank))
    for (const z of [-0.62, 0.62]) m.box(0, -0.12, z, o.width + 0.02, 0.05, 0.1, '#7c5f3d')
    const mesh = m.mesh(g)
    mesh.name = 'mat'
    return mesh
  })
  const roll = group(parent), coil = new Cut()
  roll.name = 'roll'
  for (let j = 0; j < 30; j++) {
    const a = j * 0.62, b = a + 0.62, d = k => 0.2 + k * 0.036, p = (k, v) => [Math.cos(v) * d(k), Math.sin(v) * d(k)]
    const [x, y] = p(j, a), [u, v] = p(j + 1, b)
    coil.box((x + u) / 2, (y + v) / 2, 0, Math.hypot(u - x, v - y) - 0.012, 0.055, 1.94, choose(r, plank), Math.atan2(v - y, u - x))
    // Its end shows how it was wound.
    coil.beam([x, y, 0.985], [u, v, 0.985], 0.03, j % 2 ? '#8a6a45' : '#7c5f3d', 4)
  }
  coil.mesh(roll)
  const cord = group(parent, mat.from - 0.05, strips[0].path(99)[1], 0), m = new Cut()
  cord.name = 'cord'
  for (const z of [-0.5, 0.5]) for (let j = 0; j < 14; j++) {
    const at = k => [0.95 + 1.3 * Math.cos(k * TAU / 14), 1.24 + 1.3 * Math.sin(k * TAU / 14), z]
    m.beam(at(j), at(j + 1), 0.05, '#f4dfa6', 5)
  }
  // It's hitched to a post at the end of the boards, in reach of a sword.
  const post = [walk.bell.x - mat.from + 0.05, 1.1, -0.2]
  m.beam([-0.3, 1.3, 0.5], [post[0] + 0.1, post[1], post[2]], 0.05, '#f4dfa6', 5)
  m.beam([-0.3, 1.3, -0.5], [post[0] + 0.1, post[1], post[2]], 0.05, '#f4dfa6', 5)
  for (let j = 0; j < 3; j++) m.beam([post[0] - 0.13, post[1] - 0.06 + j * 0.07, post[2]], [post[0] + 0.13, post[1] - 0.03 + j * 0.07, post[2]], 0.13, '#e6cf8f', 7)
  m.mesh(cord)
  glow(cord, post[0], post[1], 0.3, 1.9)
  const stake = new Cut()
  stake.tube(walk.bell.x, walk.bell.y - 0.1, -0.2, 0.11, 1.5, timber, 7, 0.09)
  stake.mesh(parent)
  const whole = mat.to - mat.from
  return () => {
    strips.forEach((o, j) => {
      meshes[j].visible = o.y > -5
      meshes[j].position.set(o.x, o.y, 0)
    })
    const gone = player.won ? clamp(player.power / (mat.lengths * mat.pace), 0, 1) : 0
    // It gets thinner as it pays out, and lies down flat at the far side.
    const size = Math.sqrt(1 - gone) * 0.98
    roll.visible = gone < 0.98
    roll.scale.set(Math.max(0.01, size), Math.max(0.01, size), 1)
    roll.position.set(mat.from + 0.95 * (1 - gone) + whole * gone, walk.bell.y + 1.26 * size, 0)
    roll.rotation.z = -gone * whole / 0.9
    cord.visible = !player.won
  }
}

function marshes(parent, r) {
  marsh(parent, r, { x: [-26, 152], z: [-32, 8], y: water, cell: 1.9, depth: (x, z) => clamp(0.55 + 0.25 * Math.sin(x * 0.23) - z * 0.012 - (Math.abs(x - sand.x) < 9 && Math.abs(z) < 4 ? 0.5 : 0), 0, 1), ink: x => stain(x) })
  const near = new Cut(), back = new Cut(), flowers = new Cut()
  // Low in front, so that they never hide the knight's boots. Tall behind.
  for (let x = -14; x < 134; x += 0.34) {
    if (r() < 0.55) reeds(near, r, x, water - 0.1, 1.9 + r() * 2.6, 0.45 + r() * 0.55, 4, r() < 0.4 ? shade : greens, null)
    if (r() < 0.85) {
      const z = -2.1 - r() * 2.4, gap = Math.sin(x * 0.31) + Math.sin(x * 0.13 + 1) > 1.05
      if (!gap) r() < 0.24 ? bulrush(back, r, x, water - 0.1, z, 1.9 + r() * 0.9) : reeds(back, r, x, water - 0.1, z, 1.5 + r() * 1.3, 5, r() < 0.3 ? gilt : greens)
    }
    if (r() < 0.8) reeds(back, r, x * 1.1 - 6, water - 0.1, -7 - r() * 6, 2.2 + r() * 1.6, 4, r() < 0.4 ? gilt : shade)
  }
  for (let j = 0; j < 130; j++) lily(flowers, -14 + r() * 146, water + 0.01, r() < 0.5 ? 1.5 + r() * 4 : -1.6 - r() * 5, 0.2 + r() * 0.3, r() * TAU, r() < 0.3 ? choose(r, ['#b9a3cf', pulp, '#e9d08a']) : null)
  for (const m of [near, back, flowers]) m.mesh(parent, 0, 0, 0, undefined, false)
  return glints(parent, r, 620, r => [-16 + r() * 150, 6 - r() * 26], water)
}

// Reeds growing up through the boards. Two of these clumps are not what they seem.
function cover(parent, r) {
  const m = new Cut()
  for (const [x, n] of [[31.2, 6], [34.6, 7], [36.9, 6], [38.2, 6], [41.6, 7], [83.4, 5], [85.8, 6], [87.2, 6]]) reeds(m, r, x, 0.25, -0.78, 1.5 + r() * 0.35, n, gilt, '#8a6a45')
  m.mesh(parent)
}

// Where he grew up. It rises out of the haze once the mat is down.
function heronry(parent, r) {
  const g = group(parent)
  g.name = 'heronry'
  for (const [x, z, h, nests] of [
    [119, -12, 13, [[1, 0.55, 1.3], [-1, 0.74, 1.1], [1, 0.88, 0.8]]], [110.5, -15, 10.5, [[-1, 0.66, 1.1], [1, 0.82, 0.9]]],
    [128, -14, 15, [[-1, 0.5, 1.4], [1, 0.68, 1.1], [-1, 0.86, 0.9]]], [102, -19, 9, [[1, 0.72, 1]]], [137, -11, 11, [[-1, 0.64, 1.2]]],
  ]) deadTree(g, r, x, water - 0.4, z, h, nests)
  // Somebody has left a light on up there.
  glow(g, 121, 7.05, -11.2, 1.7)
  const m = new Cut()
  // The stair to it, and what is missing from it.
  for (let j = 0; j < 11; j++) if (![2, 3, 6].includes(j)) m.box(right(far) - 0.9 + j * 0.62, far.y + 0.18 + j * 0.42, -0.4 - j * 0.3, 0.6, 0.1, 1.7, choose(r, plank), 0, 0, 0.3)
  for (const z of [0.5, -1.2]) m.beam([right(far) - 1.3, far.y, z], [right(far) + 6.2, far.y + 5, z - 3.3], 0.07, timber, 5)
  // Two hurdles and a rope. He means it.
  const x = end + 2.55
  for (const z of [-0.85, 0.85]) m.tube(x, far.y - 0.1, z, 0.085, 1.25, timber, 6)
  for (const h of [0.45, 0.9]) m.beam([x, far.y + h, -0.95], [x, far.y + h + 0.08, 0.95], 0.06, '#b58845', 5)
  m.beam([x - 0.05, far.y + 0.3, -0.85], [x - 0.05, far.y + 1, 0.85], 0.05, '#c2964f', 5)
  m.mesh(g)
}

// Returns animate(dt, reduce).
export function stiltScenery(scene, run) {
  const { player, movers } = run, r = random(5801)
  const shine = marshes(scene, r)
  decks(scene, r)
  sandbar(scene, r)
  cover(scene, r)
  heronry(scene, r)
  const m = new Cut()
  for (const l of all('raft')) raft(m, r, l)
  nest(m, r, 41.3, 0.72, -1.7, 0.72)
  m.mesh(scene)
  for (const l of all('nest')) roost(scene, r, l)
  reedHut(scene, r, 11, water + 0.9, -6.4, { turn: 0.2, size: 0.95 })
  reedHut(scene, r, 47, water + 1.1, -7.2, { turn: -0.24, size: 0.9, lit: false })
  for (const [x, z, h, nests] of [[-7, -9, 8, [[1, 0.7, 0.9]]], [24, -13, 9, [[-1, 0.66, 1], [1, 0.84, 0.8]]], [39, -10, 7.5, []], [70, -11, 9.5, [[1, 0.7, 1.1]]], [84, -13, 10, [[-1, 0.62, 1], [1, 0.8, 0.9]]]]) deadTree(scene, r, x, water - 0.4, z, h, nests)
  const drums = all('drum').map(l => drum(scene, r, l, player))
  const pads = movers.filter(o => o.part === 'pad').map(o => lotus(scene, r, o))
  const unroll = rollout(scene, r, run), leap = pikeView(scene, run)
  const snail = lanternSnail(scene, [[left(sand) + 1, sand.y], [right(sand) - 1, sand.y]])
  const lamps = [[-3.4, 0], [14.2, dock.y], [30, porch.y], [73.6, before.y], [111, far.y]].map(([x, y]) => rushlight(scene, x, y, -0.78, { tall: 1.3, pool: false }))
  // Large enough to see over the knight's head.
  const easel = group(scene, 117.2, far.y, -1.7)
  easel.scale.setScalar(1.3)
  const show = shadowSheet(easel, 0, 0, 0, 'crown', { lean: -0.12 }), flame = rushlight(scene, 115.4, far.y, -0.78, { pool: false })
  const way = { x: -2.4, s: 0, dx: -1, ds: 0, quiet: true }, out = group(scene, way.x, 0, 0)
  out.scale.setScalar(0.6)
  wayOut(out, null, way, skies.reeds.blown)
  const boats = [8.6, 56, 79.9, 104].map((x, j) => {
    const b = new Cut()
    paperBoat(b, 0, 0, 0, 0.4, 0.3, j % 2 ? pulp : '#e9dcb4')
    return { x, mesh: b.mesh(scene) }
  })
  const seeds = Array.from({ length: 3 }, () => {
    const fluff = new Cut()
    for (let i = 0; i < 80; i++) {
      const x = -12 + r() * 142, y = -0.6 + r() * 10, z = r() * 7 - 4.6
      for (const a of [0, 2.1, 4.2]) fluff.beam([x, y, z], [x + 0.06 * Math.cos(a), y + 0.06 * Math.sin(a), z], 0.008, cream, 3)
    }
    return fluff.mesh(scene, 0, 0, 0, 'light', false)
  })
  let light = 0
  return (dt, reduce) => {
    const t = player.time
    for (const move of drums) move(t, reduce)
    for (const move of pads) move(t, reduce)
    unroll()
    leap(dt, t, reduce)
    snail(t, reduce)
    for (const lamp of lamps) lamp(true, t, reduce)
    // It catches as the knight comes off the mat.
    const near = player.x > mat.to - 1
    light = reduce ? +near : clamp(light + dt * (near ? 0.7 : -0.7), 0, 1)
    flame(light > 0, t, reduce)
    show(light)
    if (reduce) return
    way.drift(t)
    shine.position.x = 0.35 * Math.sin(t * 0.4)
    boats.forEach(({ x, mesh }, j) => {
      mesh.position.set(x + Math.sin(t * 0.13 + j * 2) * 2.2, water + 0.02 * Math.sin(t * 1.4 + j), -1.9)
      mesh.rotation.y = 0.5 * Math.sin(t * 0.2 + j)
    })
    seeds.forEach((mesh, j) => {
      const u = (t * 0.035 + j / 3) % 1
      mesh.position.set(u * 9 - 4, 1.4 * Math.sin(u * TAU) - u * 1.5, 0)
      mesh.scale.setScalar(1)
    })
  }
}
