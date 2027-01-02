import { DoubleSide, MeshBasicMaterial } from 'three'
import { Cut, TAU, choose, clamp, cream, glow, group, random } from '../../../paper.js'
import { wayOut } from '../../../wayOut.js'
import { skies } from '../../../skies.js'
import { boardwalk, paperBoat, reedHut, rushlight, stair } from '../../../clearings/reeds/craft.js'
import { shadowSheet } from '../../../clearings/reeds/picture.js'
import { bulrush, deadTree, gilt, glints, greens, grey, lily, nest, plank, pulp, reeds, roost, shade, timber, water as marsh } from '../../../clearings/reeds/plants.js'
import { heronView } from '../../herons.js'
import { lanternSnail } from '../../snail.js'
import { boards, end, ledges, water } from './level.js'

const all = part => ledges.filter(l => l.part === part), only = part => all(part)[0]
const left = l => l.x - l.width / 2, right = l => l.x + l.width / 2
const [landing, plankway, shelf, rest, porch, summit, view, eyrie, far, yard, foot] = ['landing', 'plank', 'shelf', 'rest', 'porch', 'summit', 'view', 'eyrie', 'far', 'yard', 'end'].map(only)
const sound = [landing, plankway, shelf, rest, porch, summit, view, far, yard, foot]
const bed = water - 1.2, haze = skies.reeds.fog, bark = ['#8c989a', '#77868b', '#9fa8a2'], cord = '#d8c27a'
// A few more threads of it than at the end of the Stilt Walk.
const stain = (x, z) => clamp((x + 30) / 1500 + (-z - 20) / 900, 0, 0.13)
// Where the long gaps are, so that nobody puts a rail across one.
const open = [20, 27, 43, 50, 55, 57.8, 62.8, 65.6, 80.4, 87.4, 107, 118.5]

// Two rows of stilts go all the way down. Every pair of posts is tied across, and braced to the next.
function trestle(m, r, l) {
  const count = Math.max(2, Math.round(l.width / 3.1) + 1), y = l.y, deep = 0.97, drop = 2.5
  const at = j => left(l) + 0.28 + j * (l.width - 0.56) / (count - 1)
  for (const s of [-1, 1]) {
    for (let j = 0; j < count; j++) m.beam([at(j), bed, s * (deep + 0.5)], [at(j), y - 0.1, s * deep], 0.13, choose(r, grey), 6, 0.085)
    for (const k of [0, 1]) {
      const high = y - 0.42 - k * drop, low = high - drop + 0.3, out = h => s * (deep + 0.5 * (y - h) / (y - bed))
      m.beam([at(0), low - 0.1, out(low)], [at(count - 1), low - 0.1, out(low)], 0.05, choose(r, grey), 4)
      for (let j = 1; j < count; j++) for (const way of [-1, 1]) {
        // One is pegged to the outside of each pair of posts and the other to the inside, so they pass.
        const peg = way * 0.08, [a, b] = way > 0 ? [high, low] : [low, high]
        m.beam([at(j - 1), a, out(a) + peg], [at(j), b, out(b) + peg], 0.045, choose(r, grey), 4)
      }
    }
  }
  for (let j = 0; j < count; j++) for (const k of [0, 1, 2]) m.beam([at(j), y - 0.3 - k * drop, -deep - 0.1], [at(j), y - 0.3 - k * drop, deep + 0.1], 0.06, timber, 4)
}

// Cord between posts along the back, where it can't hide anybody's boots.
function rail(m, r, l) {
  const count = Math.max(2, Math.round(l.width / 2.1) + 1)
  let last
  for (let j = 0; j < count; j++) {
    const x = left(l) + 0.16 + j * (l.width - 0.32) / (count - 1), tied = [x, l.y + 0.86, -1.04]
    m.tube(x, l.y - 0.3, -1.04, 0.055, 1.26, choose(r, grey), 6, 0.045)
    if (last) for (let k = 0; k < 4; k++) {
      const p = t => [last[0] + (x - last[0]) * t, last[1] - 0.44 * t * (1 - t), -1.04]
      m.beam(p(k / 4), p((k + 1) / 4), 0.024, cord, 4)
    }
    last = tied
  }
}

// Where a tall tree broke off.
function snag(m, r, [x, y, z], size) {
  for (const [out, up, k] of [[-0.3, 0.9, 0.5], [0.16, 1.5, 0.7], [0.42, 0.6, 0.4]]) m.beam([x + out * size * 0.5, y - 0.25, z], [x + out * size, y + up * size, z + (r() - 0.5) * size * 0.4], size * k * 0.5, choose(r, bark), 5, 0.02)
}

// Where it goes into the water, among whatever has grown up around it.
function roots(m, r, x, z, size) {
  m.rings(x, water, z, [[-0.5, size * 2.3], [0.05, size * 1.75], [1.1, size * 1.15], [1.9, size * 0.9]], 9, bark)
  m.rings(x, water + 0.012, z, [[0, size * 2.7], [0.008, size * 2.5]], 16, '#b5dcc5')
  for (let j = 0; j < 7; j++) { const a = j * 0.9 + r(); reeds(m, r, x + Math.sin(a) * size * 2.5, water - 0.1, z + Math.cos(a) * size * 2.5, 1.1 + r() * 0.9, 4, r() < 0.4 ? gilt : greens, null) }
}

// The trees that were here first. Most of the walk leans on them.
function trunks(parent, r) {
  const perches = [], m = new Cut()
  for (const [x, y, more, nests] of [
    [-3.4, 0, 6.5, [[1, 0.8, 1]]], [10.8, 0, 5, [[-1, 0.9, 0.9]]], [29.6, 0, 7, [[1, 0.78, 1.1], [-1, 0.9, 0.8]]], [39.4, 0, 5.5, [[1, 0.86, 1]]],
    [69.4, 6.8, 6, [[-1, 0.88, 1]]], [78.9, 6.8, 7.2, []], [93.4, 6, 6, [[1, 0.86, 1.1]]], [103.4, 6, 7, [[-1, 0.8, 1], [1, 0.92, 0.8]]], [124.6, 4.4, 7, [[1, 0.84, 1.1]]],
  ]) {
    const z = -4.4, tree = deadTree(parent, r, x, bed, z, y - bed + more, nests)
    perches.push(...tree.userData.nests)
    snag(m, r, tree.userData.top, (y - bed + more) * 0.05)
    roots(m, r, x, z, (y - bed + more) * 0.05)
    for (const [side, h] of [[-1, 2.1], [1, 1.7]]) m.beam([x, y - h - 0.6, z + 0.3], [x + side * 1.3, y - 0.3, -0.6], 0.13, choose(r, bark), 6, 0.08)
    for (let j = 0; j < 4; j++) m.beam([x - 0.7, y - 0.5 + j * 0.06, z + 0.62], [x + 0.7, y - 0.46 + j * 0.06, z + 0.62], 0.035, cord, 4)
  }
  m.mesh(parent)
  return perches
}

// Darker than the rest, short of a board or two, and hung on cord. Returns (t, reduce) => {}.
function rotten(parent, r, o) {
  const g = group(parent), m = new Cut(), n = Math.round(o.width / 0.42), step = o.width / n
  g.name = 'dark'
  for (let j = 0; j < n; j++) m.box((j + 0.5) * step - o.width / 2, -0.06 - r() * 0.02, 0, step - (j % 3 === 1 ? 0.24 : 0.09), 0.09, 2 - r() * 0.22, choose(r, ['#7a6a4c', '#6b5d45', '#857453', '#5f543f']), (r() - 0.5) * 0.06, (r() - 0.5) * 0.04, (r() - 0.5) * 0.12)
  for (const z of [-0.62, 0.62]) m.beam([-o.width / 2, -0.14, z], [o.width / 2, -0.14, z], 0.045, '#6b5d45', 4)
  m.mesh(g)
  const ropes = new Cut()
  for (const s of [-1, 1]) for (const z of [-0.95, 0.95]) ropes.beam([o.x + s * (o.width / 2 + 0.14), o.y - 0.02, z], [o.x + s * (o.width / 2 - 0.3), o.y - 0.16, z * 0.66], 0.022, cord, 4)
  ropes.mesh(parent)
  const { hold, mend } = o.rot
  return (t, reduce) => {
    const age = o.gone ? mend - o.gone : -1, back = o.gone ? clamp(o.gone / 0.5, 0, 1) : 0, worn = o.worn / hold
    g.visible = age < 1.1 || back < 1
    const fell = age >= 0 && back === 1 ? 7 * age * age : back * 1.5
    g.position.set(o.x, o.y - fell - 0.1 * worn, 0)
    g.rotation.z = (worn && !reduce ? Math.sin(t * 61) * 0.018 * worn : 0) + (back === 1 ? Math.min(0.5, age * 0.8) : back * 0.3)
  }
}

// An otter's net, slung out in front. All sorts of things end up in it.
function net(m, r, l) {
  const { x, y, width, depth: z } = l, n = Math.round(width / 0.36), deep = 0.92, sag = (u, v) => y - 0.03 - 0.12 * (1 - u * u) * (1 - v * v)
  const at = (j, v) => { const u = j / n * 2 - 1; return [x + u * width / 2, sag(u, v), z + v * deep] }
  for (let j = 0; j < n; j++) for (let k = 0; k < 5; k++) {
    const v = k / 2.5 - 1, next = (k + 1) / 2.5 - 1
    m.beam(at(j, v), at(j + 1, next), 0.014, '#cbb98a', 3)
    m.beam(at(j + 1, v), at(j, next), 0.014, '#b8a577', 3)
  }
  for (const v of [-1, 1]) for (let j = 0; j < n; j++) m.beam(at(j, v), at(j + 1, v), 0.035, '#e6cf8f', 4)
  for (const j of [0, n]) m.beam(at(j, -1), at(j, 1), 0.05, '#8a6a45', 5)
  // Tied back to the stilts.
  for (const [j, s] of [[0, -1], [n, 1]]) for (const v of [-1, 1]) m.beam(at(j, v), [x + s * (width / 2 + 0.3), y + 1.5, 0.9], 0.026, '#e6cf8f', 4)
  for (let j = 0; j < 7; j++) m.box(x + (r() - 0.5) * width * 0.9, y + 0.01, z + (r() - 0.5) * 1.3, 0.3, 0.012, 0.22, choose(r, [pulp, '#fff8e4', '#efe0b8']), (r() - 0.5) * 0.3, (r() - 0.5) * 0.3, r() * 3)
  paperBoat(m, x + width * 0.3, y + 0.02, z - 0.4, 0.36, 0.4, '#e9dcb4')
}

// A brass bell on an arm, with a wooden fish to ring it by. Returns (age, t, reduce) => {}.
function fishBell(parent, { x, y }) {
  const m = new Cut(), swing = group(parent, x, y + 2.42, -0.42), b = new Cut(), fish = group(swing, 0, -0.5, 0), f = new Cut()
  m.tube(x + 0.8, y - 0.2, -0.5, 0.1, 3.05, timber, 7, 0.08)
  m.beam([x + 0.95, y + 2.62, -0.48], [x - 0.3, y + 2.62, -0.42], 0.06, timber, 6)
  m.beam([x + 0.8, y + 1.9, -0.5], [x + 0.2, y + 2.58, -0.44], 0.045, timber, 5)
  m.mesh(parent)
  b.beam([0, 0.2, 0], [0, 0, 0], 0.025, cord, 4)
  b.rings(0, -0.5, 0, [[0, 0.37], [0.06, 0.34], [0.26, 0.24], [0.42, 0.17], [0.5, 0.05]], 14, ['#d9a93f', '#c8953a', '#b58845', '#8a6a45'])
  b.rings(0, -0.51, 0, [[0, 0.385], [0.06, 0.37]], 14, '#f0c65a')
  for (let j = 0; j < 7; j++) { const a = j * TAU / 7; b.beam([0.25 * Math.sin(a), -0.24, 0.25 * Math.cos(a)], [0.27 * Math.sin(a + 0.5), -0.24, 0.27 * Math.cos(a + 0.5)], 0.018, '#79b8a4', 4) }
  b.mesh(swing)
  f.beam([0, 0.1, 0], [0, -0.3, 0], 0.016, cord, 4)
  f.rings(0, -0.72, 0, [[0, 0.03, 0.02], [0.1, 0.12, 0.05], [0.24, 0.13, 0.055], [0.38, 0.05, 0.03]], 8, ['#a7843f', '#c2964f', '#b58845'])
  for (const s of [-1, 1]) f.blade([0, -0.7, 0], [s * 0.13, -0.88, 0], 0.045, '#8a6a45')
  f.beam([0.05, -0.44, 0.05], [0.05, -0.44, 0.075], 0.022, '#2f3a44', 6)
  f.mesh(fish)
  glow(parent, x, y + 2, 0.1, 2.1)
  return (age, t, reduce) => {
    const wild = reduce ? 0 : Math.exp(-age * 0.9) * 0.55
    swing.rotation.z = wild * Math.sin(age * 7) + (reduce ? 0 : 0.02 * Math.sin(t * 1.3 + x))
    fish.rotation.z = wild * 1.5 * Math.sin(age * 7 - 1)
  }
}

// A long way down. Everything here is as big as it ever was.
function below(parent, r) {
  marsh(parent, r, { x: [-95, 215], z: [-76, 4], y: water, cell: 3.7, depth: (x, z) => clamp(0.5 + 0.3 * Math.sin(x * 0.11 + 1) + 0.22 * Math.sin(z * 0.19), 0, 1), ink: stain })
  const m = new Cut(), flowers = new Cut()
  for (let j = 0; j < 1500; j++) {
    const x = -70 + r() * 270, z = -7 - r() ** 0.8 * 56
    // Beds of reeds, with channels winding between them.
    if (Math.sin(x * 0.13) + Math.sin(z * 0.24 + x * 0.05) + Math.sin(x * 0.041 + 2) < 0.15) continue
    r() < 0.14 ? bulrush(m, r, x, water - 0.1, z, 1.7) : reeds(m, r, x, water - 0.1, z, 1.3 + r() * 1.1, 4, r() < 0.3 ? gilt : r() < 0.4 ? shade : greens)
  }
  for (let j = 0; j < 260; j++) lily(flowers, -60 + r() * 250, water + 0.01, -9 - r() * 30, 0.35 + r() * 0.5, r() * TAU, r() < 0.3 ? choose(r, ['#b9a3cf', pulp, '#e9d08a']) : null)
  // Somebody's landing, and the boards that go by it.
  for (const [x, z, width, depth, along] of [[16, -23, 26, 1.5, 'x'], [29.6, -28, 1.5, 11, 'z'], [72, -27, 30, 1.5, 'x'], [57.6, -33, 1.5, 12, 'z']])
    boardwalk(m, r, { x, z, width, depth, y: water + 0.5, bed: water - 0.6, along })
  for (const [x, z] of [[7, -19], [24, -25.6], [50, -18], [66, -23.4], [97, -24], [118, -20]]) paperBoat(m, x, water, z, 0.7, r() * 3, choose(r, [pulp, '#e9dcb4']))
  m.mesh(parent, 0, 0, 0, undefined, false)
  flowers.mesh(parent, 0, 0, 0, undefined, false)
  reedHut(parent, r, 12, water + 1.5, -28, { turn: 0.3 })
  reedHut(parent, r, 76, water + 1.5, -32, { turn: -0.35 })
  return glints(parent, r, 900, r => [-70 + r() * 270, -6 - r() * 58], water)
}

// Mist lies over everything farther off, in layers. The sky starts where it stops.
function mist(parent) {
  return [[-63, haze, 11, 0], [-47, '#cfe0c8', 15, 2.6]].map(([z, color, wide, lower], j) => {
    const m = new Cut(), r = random(6530 + j)
    for (let x = -130; x < 130; x += wide) {
      const tall = 1 + r() * 2.2, n = 9, half = wide * 0.66
      for (let k = 0; k < n; k++) {
        const at = i => [x + Math.cos(Math.PI * (1 - i / n)) * half, Math.sin(Math.PI * i / n) * tall - lower, 0], [a, b] = [at(k), at(k + 1)]
        m.quad([a[0], -60, 0], [b[0], -60, 0], b, a, '#ffffff')
      }
    }
    const paint = new MeshBasicMaterial({ color, fog: false, side: DoubleSide, transparent: !!j, opacity: j ? 0.5 : 1, depthWrite: !j })
    const mesh = m.mesh(parent, 0, 0, z, paint, false)
    mesh.name = 'mist'
    mesh.receiveShadow = false
    return { mesh, j }
  })
}

// More of them, standing in the mist, and the biggest of all at the end of the walk.
function grove(parent, r) {
  const perches = [], tops = new Cut()
  for (const [x, z, h, nests] of [
    [-16, -17, 17, [[1, 0.8, 1]]], [6, -33, 23, [[-1, 0.8, 1.2], [1, 0.9, 1]]], [22, -15, 19, [[1, 0.74, 1.1]]], [34, -38, 25, [[1, 0.8, 1.2]]], [47, -13, 19, [[-1, 0.78, 1.1], [1, 0.9, 0.9]]],
    [62, -30, 26, [[-1, 0.8, 1.2]]], [73.6, -14, 25, [[1, 0.84, 1.1]]], [87, -24, 27, [[-1, 0.76, 1.2], [1, 0.88, 1]]], [99, -13, 24, [[1, 0.86, 1]]], [112, -19, 27, [[-1, 0.72, 1.2], [1, 0.84, 1.1], [-1, 0.94, 0.9]]], [116, -34, 27, [[1, 0.8, 1.2]]],
  ]) {
    const { userData } = deadTree(parent, r, x, bed, z, h, nests)
    perches.push(...userData.nests)
    snag(tops, r, userData.top, h * 0.05)
    roots(tops, r, x, z, h * 0.05)
  }
  tops.mesh(parent)
  // Where the stair goes: his tree, with the way up it winding round.
  const g = group(parent, 146, water, -18), m = new Cut(), girth = h => 3.3 - h * 0.075
  g.name = 'heronry'
  m.rings(0, -1, 0, [[0, 5.2], [1.6, 3.9], [4, 3.2], [12, 2.5, 2.4, 0.3], [20, 2.1, 2, -0.2], [25, 2.2]], 13, [bark[1], bark[0], bark[1], bark[2], bark[0]])
  for (let j = 0; j < 7; j++) {
    const a = j * 2.4, h = 9 + j * 2.2, p = (d, v, w = 0) => [d * Math.sin(a + w), v, d * Math.cos(a + w)]
    m.beam(p(1.6, h), p(5.4, h + 1.6, 0.1), 0.6, choose(r, bark), 6, 0.3)
    m.beam(p(5.4, h + 1.6, 0.1), p(7.2, h + 4.4, 0.2), 0.3, choose(r, bark), 5, 0.05)
    nest(m, r, ...p(5.6, h + 2.1, 0.1), 1.5)
  }
  for (let j = 0; j < 130; j++) {
    const a = 0.6 - j * 0.075, h = 2 + j * 0.15, d = girth(h) + 3.1 - j * 0.012
    m.box(d * Math.sin(a), h, d * Math.cos(a), 0.34, 0.12, 2, choose(r, plank), 0, 0, a + Math.PI / 2)
    if (j % 9 === 0) m.beam([girth(h) * 0.8 * Math.sin(a), h - 2.2, girth(h) * 0.8 * Math.cos(a)], [d * Math.sin(a), h - 0.1, d * Math.cos(a)], 0.11, choose(r, bark), 5)
  }
  m.mesh(g)
  // Somebody has left a light on up there.
  glow(g, -1.5, 25.6, 2, 2.6)
  return perches
}

// Returns animate(dt, reduce, camera).
export function highScenery(scene, run) {
  const { player, movers } = run, r = random(6501)
  const shine = below(scene, r), banks = mist(scene), perches = [...trunks(scene, r), ...grove(scene, r)]
  const m = new Cut()
  for (const l of sound) {
    boardwalk(m, r, { x: l.x, z: 0, width: l.width, depth: 2.1, y: l.y, posts: false })
    trestle(m, r, l)
    rail(m, r, l)
  }
  // Frayed ends, where the boards used to go on.
  for (const x of open) {
    const l = sound.find(l => Math.abs(left(l) - x) < 0.01 || Math.abs(right(l) - x) < 0.01)
    if (!l) continue
    const way = Math.abs(right(l) - x) < 0.01 ? 1 : -1
    for (const z of [-0.85, 0.85]) m.beam([x - way * 0.4, l.y - 0.18, z], [x + way * (0.25 + r() * 0.4), l.y - 0.26 - r() * 0.12, z], 0.07, timber, 4, 0.05)
    m.beam([x - way * 0.16, l.y + 0.82, -1.04], [x + way * 0.16, l.y + 0.1 - r() * 0.3, -1.1], 0.022, cord, 4)
  }
  for (const l of all('net')) net(m, r, l)
  stair(m, r, { x: left(landing) - 0.3, y: landing.y - 0.3, z: 0.1, step: [-0.42, -0.42, 0.06], n: 27, newer: [4, 5, 9], bed })
  stair(m, r, { x: right(foot) + 0.3, y: foot.y - 0.3, z: -0.1, step: [0.42, -0.42, -0.1], n: 36, newer: [3, 8, 9], bed })
  // Reeds have been carried up for cover. Two of these clumps are not what they seem.
  for (const [x, y, n] of [[34.2, 0, 6], [36.8, 0, 7], [38.9, 0, 6], [41.2, 0, 6], [92.6, 6, 6], [95, 6, 7], [97.2, 6, 6], [99.6, 6, 6]]) reeds(m, r, x, y - 0.05, -0.78, 1.5 + r() * 0.35, n, gilt, '#8a6a45')
  nest(m, r, 32.6, 0.42, -1.8, 0.7)
  m.mesh(scene)
  for (const l of [...all('nest'), eyrie]) roost(scene, r, l, bed, 0.62)

  const treads = movers.filter(o => o.rot).map(o => rotten(scene, r, o))
  const bells = [boards.bell, boards.secondLever].map(o => fishBell(scene, o))
  const fly = heronView(scene, run, perches), [low] = all('net')
  const snail = lanternSnail(group(scene, 0, 0, 0.7), [[left(low) + 0.8, low.y], [right(low) - 0.8, low.y]])
  const lamps = [[-3.6, 0], [18.9, 0], [42.4, 0], [66.4, 6.8], [100.3, 6], [119.3, 4.4], [128.4, 4.4]].map(([x, y]) => rushlight(scene, x, y, -0.78, { tall: 1.3, pool: false }))
  const easel = group(scene, 74.6, view.y, -1.72)
  easel.scale.setScalar(1.3)
  const show = shadowSheet(easel, 0, 0, 0, 'height', { lean: -0.12 }), flame = rushlight(scene, 72.7, view.y, -0.78, { pool: false })
  const ways = [{ x: -2.4, y: 0, dx: -1 }, { x: end + 2.2, y: foot.y, dx: 1 }].map(({ x, y, dx }) => {
    const way = { x, s: 0, dx, ds: 0, quiet: true }, out = group(scene, x, y, 0)
    out.scale.setScalar(0.6)
    wayOut(out, null, way, skies.reeds.blown)
    return way
  })
  const seeds = Array.from({ length: 3 }, () => {
    const fluff = new Cut()
    for (let i = 0; i < 90; i++) {
      const x = -12 + r() * 150, y = -3 + r() * 20, z = r() * 7 - 5
      for (const a of [0, 2.1, 4.2]) fluff.beam([x, y, z], [x + 0.06 * Math.cos(a), y + 0.06 * Math.sin(a), z], 0.008, cream, 3)
    }
    return fluff.mesh(scene, 0, 0, 0, 'light', false)
  })
  let light = 0
  return (dt, reduce, camera) => {
    const t = player.time, { fog } = scene.parent
    // The air is clearer up here, until it isn't.
    const back = fog.near - 1
    fog.near = back + 9
    fog.far = back + 62
    for (const { mesh, j } of banks) {
      mesh.position.x = camera.position.x * (j ? 0.72 : 0.9) + (reduce || !j ? 0 : 3 * Math.sin(t * 0.06))
      mesh.position.y = camera.position.y - (camera.position.z - mesh.position.z) * 0.2
    }
    for (const move of treads) move(t, reduce)
    for (const ring of bells) ring(player.won ? player.power : 99, t, reduce)
    fly(dt, t, reduce)
    snail(t, reduce)
    for (const lamp of lamps) lamp(true, t, reduce)
    const near = Math.abs(player.x - view.x) < 5 && player.y > view.y - 2
    light = reduce ? +near : clamp(light + dt * (near ? 0.7 : -0.7), 0, 1)
    flame(light > 0, t, reduce)
    show(light)
    if (reduce) return
    for (const way of ways) way.drift(t)
    shine.position.x = 0.35 * Math.sin(t * 0.4)
    seeds.forEach((mesh, j) => {
      const u = (t * 0.035 + j / 3) % 1
      mesh.position.set(u * 9 - 4, 1.4 * Math.sin(u * TAU) - u * 1.5, 0)
    })
  }
}
