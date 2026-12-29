import { Cut, TAU, choose, cream, gold, group, random, red, shadow } from '../../paper.js'
import { lantern, tree } from '../../village.js'
import { trailDistance } from '../trail.js'
import { cart as brokenCart, oak, sack, wood } from '../west/farm.js'
import { bucket, cable, pylon as cableTower } from '../west/oreCable.js'
import { mill as paperMill } from '../west/mill.js'
import { boulders, cart, exits, flock, land, poles, pylon, rim, tower, trails } from './layout.js'
import { climb, oldMill } from './mill.js'

const grass = ['#6f8038', '#93983c', '#b9a53a', '#587337', '#a8a243']
const stones = ['#9b8580', '#a48a80', '#806a6c', '#b69a86']
const trailAt = (x, s) => trailDistance(trails, x, s)
// What can be seen from the gallery.
const pond = { x: -38, s: 19, width: 9, depth: 6 }
const yard = { x: -42, s: 42 }
const quarry = { x: -12, s: 60 }

function terrain(parent, r) {
  const m = new Cut(), lines = (from, to, near, far) => {
    const all = []
    for (let v = from; v < to; v += v > near && v < far ? 0.9 : 3) all.push(v)
    return all
  }
  const xs = lines(-105, 60, -23, 22), ss = lines(-30, 100, -8, 26)
  const spots = xs.map(x => ss.map(s => {
    const u = x + (r() - 0.5) * 0.4, v = s + (r() - 0.5) * 0.4
    return [u, land(u, v), -v]
  }))
  const face = (a, b, c) => {
    const low = Math.min(a[1], b[1], c[1]), high = Math.max(a[1], b[1], c[1])
    m.triangle(a, b, c, choose(r, low > -0.05 ? ['#9a9a43', '#96973f', '#9f9d46']
      : high - low > 0.75 ? ['#8d6259', '#a0705d', '#96685a', '#8a8c3d'] : ['#75853c', '#7d8a3e', '#6d7f3b', '#838c42']))
  }
  for (let i = 1; i < xs.length; i++)
    for (let j = 1; j < ss.length; j++) {
      const a = spots[i - 1][j - 1], b = spots[i][j - 1], c = spots[i][j], d = spots[i - 1][j]
      if ((i + j) % 2) { face(a, b, c); face(c, d, a) } else { face(a, b, d); face(b, c, d) }
    }
  m.mesh(parent, 0, 0, 0, undefined, false)
}

function meadow(parent, r) {
  const m = new Cut()
  for (const line of trails)
    for (let i = 1; i < line.length; i++) {
      const [ax, as] = line[i - 1], [bx, bs] = line[i], n = Math.ceil(Math.hypot(bx - ax, bs - as) / 0.32)
      for (let j = 0; j < n; j++) {
        const x = ax + (bx - ax) * j / n, s = as + (bs - as) * j / n, y = land(x, s)
        m.tube(x, y + 0.004, -s, 0.68 + r() * 0.24, 0.012, '#b98a50', 9)
        for (let k = 0; k < 3; k++)
          m.tube(x + (r() - 0.5) * 1.4, y + 0.014, -s + (r() - 0.5) * 0.9, 0.1 + r() * 0.2, 0.01, choose(r, ['#c39658', '#ab7c45', '#cda262']), 6)
      }
    }
  for (let i = 0; i < 5200; i++) {
    const x = r() * 36 - 18, s = r() * 24 - 3, y = land(x, s), h = 0.13 + r() * 0.28, color = choose(r, grass)
    if (y < -2 || trailAt(x, s) < 1 || Math.hypot(x - tower.x, s - tower.s) < tower.radius) continue
    for (const k of [-1, 0, 1]) m.blade([x, y, -s], [x + k * h * 0.6, y + h * (1 - r() * 0.4), -s + r() * 0.3], h * 0.2, color)
  }
  for (let i = 0; i < 420; i++) {
    const x = r() * 33 - 16.5, s = r() * 22 - 2.5, h = 0.2 + r() * 0.26, color = choose(r, [cream, '#fff6df', gold, '#f0633a', '#8d6aa8'])
    if (land(x, s) < 0 || trailAt(x, s) < 1.2 || Math.sin(x * 0.7) + Math.sin(s * 0.9 + 2) < 0) continue
    m.beam([x, 0, -s], [x, h, -s], 0.018, '#587337', 3)
    for (let k = 0; k < 5; k++) m.blade([x, h, -s], [x + Math.sin(k * 1.257) * 0.16, h + 0.06, -s + Math.cos(k * 1.257) * 0.16], 0.07, color, [0, 0, 0], [0, 1, 0])
  }
  // Rocks hold up the brow, except where the trails leave.
  for (let i = 0; i < 100; i++) {
    const a = i * TAU / 100, u = Math.cos(a), v = Math.sin(a), d = ((u / 16) ** 4 + (v / 10.2) ** 4) ** -0.25
    const x = u * d, s = 9 + v * d, size = 0.26 + r() * 0.42
    if (trailAt(x, s) < 1.7 || r() < 0.2) continue
    m.rings(x, -0.4, -s, [[0, size * 1.2], [0.4, size], [0.45 + size * 0.45, size * 0.5]], 6, choose(r, stones), r())
  }
  for (const [x, s, size] of boulders)
    m.rings(x, -0.1, -s, [[0, size * 1.15], [size * 0.6, size], [size * 1.15, size * 0.45, size * 0.55]], 7, ['#8a7475', '#a48a80'], r())
  // Sacks and a millstone left at the door.
  sack(m, tower.x + 1.1, 0, -tower.s + 2.5)
  m.rings(tower.x - 1, 0.02, -tower.s + 2.6, [[0, 0.62], [0.24, 0.62]], 14, '#a99a94')
  m.tube(tower.x - 1, 0.2, -tower.s + 2.6, 0.14, 0.08, '#4b3a44', 8)
  m.mesh(parent)
  shadow(parent, tower.x, -tower.s, 7.5)
}

function valley(parent, r) {
  const m = new Cut(), low = -6.6
  m.rings(pond.x, low, -pond.s, [[0, pond.width + 0.9, pond.depth + 0.9], [0.1, pond.width + 0.7, pond.depth + 0.7]], 22, '#a58a55')
  m.rings(pond.x, low + 0.1, -pond.s, [[0, pond.width, pond.depth], [0.08, pond.width, pond.depth]], 22, '#2b8c9d')
  for (let i = 0; i < 90; i++) {
    const a = r() * TAU, d = Math.sqrt(r()) * 0.9
    m.box(pond.x + Math.sin(a) * d * pond.width, low + 0.2, -pond.s + Math.cos(a) * d * pond.depth, 0.5 + r() * 1.4, 0.02, 0.09, choose(r, ['#69ccd2', '#b8e1ce', '#e8dcae']))
  }
  // A boathouse on the bank.
  m.box(pond.x + 5, low + 1.1, -pond.s - pond.depth, 2.8, 2, 2.4, '#a85e34')
  for (const side of [-1, 1]) m.box(pond.x + 5 + side * 0.85, low + 2.5, -pond.s - pond.depth, 2.1, 0.14, 2.9, red, -side * 0.65)
  // Quarried steps in the far hillside.
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 12; j++) {
      const w = 3.4 + r(), h = 2.4 + i * 2.7 + r() * 0.5
      m.box(quarry.x - 20 + j * 3.6, low + h / 2, -quarry.s - i * 3.2 - 1.5 * Math.sin(j), w, h, 3.6, choose(r, i % 2 ? ['#a48a86', '#b69a90', '#947a80'] : ['#8b7079', '#9b8084', '#ae9189']))
    }
  m.mesh(parent, 0, 0, 0, undefined, false)
  const buildings = group(parent, yard.x, low, -yard.s)
  buildings.rotation.y = 1
  paperMill(buildings, random(927))
  for (let i = 0; i < 74; i++) {
    const x = -70 + r() * 105, s = -14 + r() * 66
    const clear = rim(x, s) > 3.2 && trailAt(x, s) > 2.4 && Math.hypot((x - pond.x) / 12, (s - pond.s) / 9) > 1 &&
      Math.hypot(x - yard.x, s - yard.s) > 17 && (s < 50 || x > 34) && !(x < -14 && x > -40 && s > 4 && s < 40)
    // Leave the foreground clear when the camera looks north from the path.
    if (clear && s > -4) tree(parent, x, -s, r, 0.75 + r() * 0.5, r() < 0.55).position.y = land(x, s) - 0.1
  }
}

function sheep(parent, [x, s, turn], r) {
  const g = group(parent, x, 0, -s), m = new Cut(), fleece = choose(r, [['#efdcbb', '#fff3d9'], ['#e8d0ab', '#fbe8c6']])
  const puff = (x, y, z, d) => m.rings(x, y, z, [[0, d * 0.62], [d * 0.55, d], [d * 1.15, d * 0.8], [d * 1.5, d * 0.28]], 7, fleece, r())
  puff(0, 0.36, 0, 0.46)
  for (let i = 0; i < 9; i++) puff(Math.sin(i * TAU / 9) * 0.24, 0.38 + 0.12 * (i % 2), Math.cos(i * TAU / 9) * 0.46, 0.3)
  for (const side of [-1, 1]) for (const end of [-1, 1]) m.beam([side * 0.2, 0.46, end * 0.36], [side * 0.2, 0, end * 0.38], 0.065, '#3d2a35', 6)
  m.mesh(g)
  g.rotation.y = turn
  const head = group(g, 0, 0.84, 0.6), h = new Cut()
  h.beam([0, 0.06, -0.06], [0, -0.08, 0.34], 0.17, '#3d2a35', 8, 0.105)
  h.rings(0, 0.06, -0.02, [[0, 0.14], [0.1, 0.21], [0.22, 0.09]], 7, fleece)
  for (const side of [-1, 1]) {
    h.blade([side * 0.12, 0.1, 0.02], [side * 0.37, 0.02, 0.04], 0.075, '#533845', [0, 0, 0], [0, 1, 0])
    h.box(side * 0.115, 0.06, 0.19, 0.05, 0.06, 0.05, cream)
  }
  h.mesh(head)
  shadow(g, 0, 0, 1.4, 1.7)
  return head
}

// Sheets, shirts and flour sacks drying between two poles.
function washing(parent, r) {
  const m = new Cut(), [[ax, as], [bx, bs]] = poles, high = 2.5
  for (const [x, s] of poles) {
    m.beam([x, 0, -s], [x, high + 0.2, -s], 0.09, wood, 6)
    m.box(x, high, -s, 0.1, 0.1, 0.9, oak)
  }
  const at = t => [ax + (bx - ax) * t, high - Math.sin(Math.PI * t) * 0.35, -(as + (bs - as) * t)]
  for (let i = 0; i < 12; i++) m.beam(at(i / 12), at((i + 1) / 12), 0.022, '#5b312d', 4)
  m.mesh(parent)
  const turn = Math.atan2(bs - as, bx - ax)
  return ['#fff3d9', red, '#83bfc0', cream, '#f0b14f'].map((color, i) => {
    const pivot = group(parent, ...at((i + 0.75) / 5.4)), c = new Cut()
    pivot.rotation.y = turn
    if (i % 2) {
      c.box(0, -0.48, 0, 0.52, 0.86, 0.03, color)
      for (const side of [-1, 1]) c.box(side * 0.37, -0.24, 0, 0.36, 0.24, 0.03, color, side * 0.4)
    } else c.box(0, -0.58, 0, 0.76, 1.1, 0.03, color)
    for (const side of [-0.22, 0.22]) c.box(side, 0, 0, 0.06, 0.17, 0.08, oak)
    c.mesh(pivot)
    return pivot
  })
}

export function hillScenery(parent) {
  const r = random(3707)
  terrain(parent, r)
  meadow(parent, r)
  valley(parent, r)
  const mill = oldMill(parent, r)
  mill.root.position.set(tower.x, 0, -tower.s)
  climb(parent, r)
  const heads = flock.map(o => sheep(parent, o, r)), sheets = washing(parent, r)
  brokenCart(parent, cart.x, -cart.s).rotation.y = 0.5
  for (const { x, s, dx } of exits)
    for (const side of [-1, 1]) lantern(parent, x + (dx ? 0.4 : side * 1.9), 1.83, -(s + (dx ? side * 1.9 : 0.2)), 0.8, true)
  for (const [x, s, size, pine] of [[-15.5, 17.4, 0.8, true], [13.6, 17.6, 0.9, true], [15.8, 14, 0.75], [9.5, 18.8, 0.8, true], [-3.5, 19, 0.75], [16, 2, 0.7]])
    tree(parent, x, -s, r, size, pine).position.y = land(x, s)

  // The cable sets off over the shelf to the mill.
  const m = new Cut(), height = 4.6
  const spans = [[pylon.x, pylon.s], [-21, 21], [-28, 32], [yard.x + 6, yard.s + 1]]
  spans.forEach(([x, s], i) => { if (i < 3) cableTower(parent, x, land(x, s), -s, height, 0.9) })
  const at = cable(m, spans.map(([x, s], i) => [x, land(x, s) + (i < 3 ? height : 6), -s]))
  m.mesh(parent)
  const buckets = [0, 1, 2, 3].map(() => bucket(parent, r))
  bucket(parent, r).position.set(pylon.x + 0.9, 1.5, -pylon.s - 0.2)
  let time = 0
  return (s, dt, x, reduce) => {
    if (!reduce) time += dt
    mill.sails.rotation.z = 0.5 - time * 0.22
    heads.forEach((head, i) => { head.rotation.x = 0.75 + 0.35 * Math.sin(time * 0.6 + i * 2) + 0.05 * Math.sin(time * 6 + i) })
    sheets.forEach((o, i) => { o.rotation.x = 0.14 + 0.16 * Math.sin(time * 1.7 + i * 0.7) })
    buckets.forEach((o, i) => {
      o.position.set(...at((time * 0.018 + i / 4) % 1))
      o.rotation.set(0, 0.9, 0.07 * Math.sin(time * 1.3 + i))
    })
  }
}
