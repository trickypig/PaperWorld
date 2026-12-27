import * as T from 'three'
import { Cut, group, cream, gold, red, ink, shade, random, choose, TAU, shadow, glow } from './paper.js'
import { lantern, questLantern, banner, bunting, house, tree, millwheel, maple } from './village.js'
import { zones, center, foes, roostHeight } from './story.js'
import { badger } from './actors.js'
import { caveEdge } from './cavern.js'
import { cloudscape } from './clouds.js'

const warm = ['#ad7b70', '#aa7972', '#c08c77', '#ce9577', '#cd9380', '#b58171', '#986e6e', '#e1a483']
const moss = ['#989783', '#b1a588', '#96917e', '#c2b092', '#ba9b79']
const cold = ['#5c647b', '#6a7385', '#554e6c', '#808499', '#73697e']
function pathTile(m, x, z, w, d, h, c, r) {
  const a = w * 0.488,
    b = d * 0.484,
    p = 0.067 + r() * 0.102
  const corners = [
    [-a + p, -b],
    [a - p, -b],
    [a, -b + p],
    [a, b - p],
    [a - p, b],
    [-a + p, b],
    [-a, b - p],
    [-a, -b + p],
  ]
  const pts = corners.map(([i, j]) => [x + i + r() * 0.021, h, z + j + r() * 0.019])
  const edge = [shade(c, 0.645), shade(c, 1.39)]
  for (let n = 0; n < 8; n++) {
    const a = pts[n],
      b = pts[(n + 1) % 8]
    const down = ([i, y, j]) => [i + (i - x) * 0.032, y - 0.03, j + (j - z) * 0.034]
    m.triangle([x, h, z], a, b, c)
    m.quad(a, b, down(b), down(a), edge[n < 4 ? 0 : 1])
  }
}
function arch(parent, x, z, w, h, c, bannered) {
  const b = new Cut()
  for (const s of [-1, 1]) {
    const dx = s * w
    b.box(dx, h / 2, 0, 0.75, h, 0.82, c)
    b.box(dx, 0.47, 0, 1.1, 0.94, 1.138, shade(c, 0.79))
    for (const y of [1, h - 0.29, h]) b.box(dx, y, 0, 1, 0.176, 1, gold === c ? cream : shade(c, 1.25))
    const p = (t) => [dx * Math.cos(t), h + Math.sin(t) * w * 0.83, 0]
    for (let j = 0; j < 10; j++)
      b.beam(p((j * TAU) / 40), p(((j + 1) * TAU) / 40), 0.452, j % 2 ? c : shade(c, 0.816), 6)
    if (bannered) banner(b, dx, h + 0.14, 0.569, 1.36)
  }
  b.blade([0, h + w * 0.83 - 0.88, 0.428], [0, h + w * 0.83 + 0.589, 0.438], 0.44, gold)
  return b.mesh(parent, x, 0, z)
}

function questGate(parent, w, sky) {
  const night = sky === 'chapel' || sky === 'cave'
  arch(parent, 0, 0, w, 2.7, sky === 'clouds' ? '#cadce6' : night ? '#52536e' : '#ab8062', true)
  const paint = sky === 'clouds' ? '#14628b' : sky === 'cave' ? '#15717c' : night ? '#39417c' : sky === 'sentinel' ? '#24615c' : '#9e3037'
  const trim = '#4d2633',
    bronze = '#c37635'
  const door = new Cut(),
    span = w - 0.36
  // Fold the boards along their centers and crop the tops to the curve of the arch.
  const top = (x) => 2.7 + 0.83 * Math.sqrt((w - 0.29) ** 2 - (span - x) ** 2)
  const boards = Math.ceil(span / 0.53)
  for (let j = 0; j < boards; j++) {
    const a = (span * j) / boards,
      b = (span * (j + 1)) / boards,
      mid = (a + b) / 2
    const low = [mid, 0.04, 0.09],
      high = [mid, top(mid), 0.09]
    door.quad([a, 0.04, 0], low, high, [a, top(a), 0], paint)
    door.quad(low, [b, 0.04, 0], [b, top(b), 0], high, shade(paint, 0.69))
    door.beam([a, top(a) - 0.19, 0.1], [b, top(b) - 0.19, 0.1], 0.056, gold)
  }
  door.box(span - 0.085, top(span) / 2, 0.06, 0.17, top(span), 0.22, trim)
  door.box(span - 0.143, top(span) / 2, 0.18, 0.034, top(span), 0.04, gold)
  for (const y of [0.55, 2.28, 3.47]) {
    door.box(span / 2, y, 0.13, span, 0.23, 0.12, trim)
    door.box(span / 2, y, 0.196, span, 0.045, 0.024, bronze)
    for (let j = 0; j < boards; j++)
      door.box(((j + 0.5) * span) / boards, y, 0.218, 0.096, 0.096, 0.06, gold, Math.PI / 4)
  }
  const y = 2.28
  for (let j = -3; j <= 3; j++) {
    const angle = (j * Math.PI) / 8,
      ray = j % 2 ? 1.09 : 1.54
    door.blade(
      [span, y, 0.26],
      [span - ray * Math.cos(angle), y + ray * Math.sin(angle), 0.26],
      j % 2 ? 0.096 : 0.155,
      j % 2 ? bronze : gold,
    )
  }
  const left = door.mesh(parent, -span, 0, -0.13)
  const right = left.clone()
  right.userData.shared = true
  right.scale.x = -1
  right.position.x = span
  parent.add(right)

  // A single stamped seal holds both leaves together until the latch releases.
  const seal = new Cut()
  seal.beam([0, 0, 0], [0, 0, 0.12], 0.79, bronze, 12, 0.72)
  seal.beam([0, 0, 0.12], [0, 0, 0.17], 0.71, gold, 12)
  seal.beam([0, 0, 0.17], [0, 0, 0.21], 0.59, '#b92031', 12)
  seal.beam([0, 0.12, 0.21], [0, 0.12, 0.24], 0.206, ink, 10)
  seal.quad([-0.17, -0.35, 0.246], [0.17, -0.35, 0.246], [0.076, 0.06, 0.246], [-0.076, 0.06, 0.246], ink)
  const lock = seal.mesh(parent, 0, y, 0.24)
  return (open) => {
    const release = Math.min(1, open / 0.22)
    lock.visible = release < 1
    lock.scale.setScalar((1 - release ** 3) * (1 + 0.22 * Math.sin(Math.PI * release)))
    lock.position.z = 0.24 + release * 0.36
    const swing = Math.max(0, (open - 0.18) / 0.82)
    left.rotation.y = 1.63 * swing * swing * (3 - 2 * swing)
    right.rotation.y = -left.rotation.y
  }
}

function roadside(m, x, z, r, kind) {
  const cool = kind === 'chapel'
  for (let j = 0; j < 8; j++) {
    const dx = x + r() - 0.5,
      dz = z + r() - 0.5
    m.blade(
      [dx, 0, dz],
      [dx + r() - 0.5, 0.117 + r() * 0.593, dz],
      0.068 + r() * 0.064,
      choose(
        r,
        cool ? ['#43807c', '#192f49', '#28556e'] : ['#c75725', '#fad261', '#b39a38', '#9b4333', '#e78628'],
      ),
    )
  }
  if (r() < 0.56) maple(m, x, 0.115, z, 0.392 + r() * 0.23, cool ? '#a11c36' : '#d81724', r() - 0.5)
}
function makeRoad(parent, i, start, end, r, roosts) {
  const z = zones[i],
    w = z.width,
    night = z.sky === 'chapel',
    field = z.sky === 'sentinel',
    town = i === 0 || i === 2
  const ground = new Cut(),
    details = new Cut()
  const colors = z.cave
    ? z.kind === 'geode'
      ? ['#67517d', '#7b5d85', '#54446b', '#70557e']
      : ['#485975', '#526085', '#596889', '#46667a', '#635f87']
    : i === 9
      ? ['#763833', '#843d3d', '#9c5240', '#934131']
      : i === 11
        ? ['#424869', '#574c77', '#824c72', '#52547a']
        : night
          ? cold
          : field
            ? moss
            : warm
  const stone = night ? '#4d5269' : field ? '#807868' : '#955c52'
  for (let j = start; j < end; j++) {
    const x = center(i, j)
    ground.box(x, -0.222, -j, w * 2 + 0.38, 0.44, 1.09, night || z.cave ? '#292b43' : field ? '#786954' : '#754747')
    for (let row = 0; row < 2; row++) {
      for (let a = -w - r() * 0.62; a < w; ) {
        const size = 0.559 + r() * 0.67
        pathTile(
          ground,
          x + a + size / 2,
          -j + 0.25 - row * 0.5,
          size,
          0.5,
          0.017 + r() * 0.019,
          choose(r, colors),
          r,
        )
        a += size
      }
    }
    for (const sign of [-1, 1]) {
      const xx = x + sign * w
      if (z.cave) caveEdge(details, z.kind, xx, -j, sign, r, center(i, j + 1) + sign * w, roosts.has(j))
      else if (!night || i === 7)
        details.box(
          xx,
          0.069,
          -j,
          0.489,
          0.232,
          0.973,
          shade(stone, 0.828 + r() * 0.554),
          0,
          0,
          -Math.atan(center(i, j + 1) - x),
        )
      if (town || z.kind === 'bridge' || z.kind === 'cloister') {
        if (j % 4 === 0) {
          details.box(xx, 0.459, -j, 0.559, 0.989, 0.541, stone)
          details.box(xx, 0.979, -j, 0.64, 0.137, 0.641, shade(stone, 1.36))
        }
        details.box(xx, 0.348, -j, 0.4, 0.539, 1.066, shade(stone, 0.9 + r() * 0.35))
        details.box(xx, 0.645, -j, 0.476, 0.122, 1.056, shade(stone, 1.26))
      }
      if (!z.cave && r() < 0.86) roadside(details, xx - sign * 0.32, -j, r, z.sky)
      for (let q = 0; q < 5; q++) {
        const u = x + sign * (w - 0.178 - r() ** 2 * (w - 0.55)),
          v = -j + r() - 0.5
        const a = r() * TAU,
          s = 0.098 + r() * 0.211
        details.blade(
          [u, 0.049, v],
          [u + Math.sin(a) * s, 0.061, v + Math.cos(a) * s],
          s * 0.27,
          choose(r, z.cave ? ['#66acab', '#9986df', '#91eada', '#384059'] : [red, '#dc3424', '#a22529', '#f38824', gold]),
          [0, 0, 0],
          [0, 1, 0],
        )
      }
      if ((field && i !== 3 && i !== 10) || z.kind === 'wood' || i === 9) {
        details.rings(
          xx + sign * 3.4,
          0,
          -j,
          [
            [-0.458, 4.1, 1.433],
            [0.072, 3.53, 1.36],
            [r() * 1.86 + 0.42, 1.806, 0.82, sign * 1.37],
          ],
          6,
          field ? '#c49336' : '#8b4229',
        )
      }
      if (j % 8 === 0) {
        if (town || i === 1 || i === 3 || i === 9 || night)
          lantern(parent, xx - sign * 0.48, 0.25 + (town ? 2.024 : 1.73), -j, town ? 0.86 : 0.736, true)
        if (night) {
          details.tube(xx + sign * 0.61, 0, -j, 0.553, 6.7, '#303553', 8, 0.42)
          details.tube(xx + sign * 0.61, 0, -j, 0.835, 0.86, stone, 8)
          if (i === 7 || j % 16 === 0) banner(details, xx + sign * 0.61, 5.73, -j + 0.667, 1.28)
        }
      }
    }
  }
  ground.mesh(parent, 0, 0, 0, undefined, false)
  details.mesh(parent)
}

// Short sections of vaulted ceiling leave the combat camera a clear view of the aisle.
function batRoost(parent, i, bat) {
  const m = new Cut()
  const h = roostHeight + 0.52
  for (const side of [-1, 1]) {
    const x = side * bat.span
    const column = side * (zones[i].width + 0.61)
    m.box(x + side * 0.72, h + 0.16, 0, 2.48, 0.32, 1.4, '#595b80')
    m.box(x + side * 0.72, h + 0.36, 0, 2.63, 0.09, 1.51, gold)
    m.box(x + side * 0.72, h + 0.51, 0, 2.75, 0.22, 1.53, '#807d9d')
    for (const z of [-0.53, 0.53]) {
      m.beam([column, h - 1.55, z], [x + side * 0.64, h, z], 0.16, '#747499')
      m.beam([column, h + 1.9, z], [x, h + 0.55, z], 0.21, '#464864')
    }
    m.tube(x, h - 0.08, 0, 0.23, 0.1, gold, 8, 0.32)
  }
  m.mesh(parent, center(i, bat.s), 0, -bat.s)
}

export function scenery(parent, i) {
  if (zones[i].cloud) return cloudscape(parent, zones[i])
  const z = zones[i],
    r = random(1104 + i * 76),
    bats = foes(i).filter((f) => f.type === 'bat'),
    roosts = new Set(bats.map((f) => f.s)),
    animated = [],
    chunks = []
  for (let start = -10; start <= z.length + 5; start += 10) {
    const chunk = group(parent)
    chunks.push({ chunk, start })
    makeRoad(chunk, i, start, Math.min(start + 10, z.length + 9), r, roosts)
    for (const side of [-1, 1]) {
      const s = start + 4,
        base = center(i, s),
        x = base + side * z.width
      if (i === 0 || i === 2) {
        if (i === 0 || s % 20 !== 4) {
          const front = s === 4
          house(chunk, x + side * (front ? 1.61 : 2.1 + r() * 2), -s, r, side === -1 && s % 20 === 4)
          if ((i === 2 || s === 14) && side === 1) animated.push(millwheel(chunk, x + side * 1.46, -s + 1.22))
        }
        tree(chunk, x + side * (s === 4 ? 2.2 : 3.24), -s + 4.71, r, (s === 4 ? 1.12 : 0.84) + r() * 0.38)
        if (side < 0 && s % 30 === 4) bunting(chunk, base, -s - 3.54)
        if (s > 9) house(chunk, x + side * 8.2, -s - 2.27, r)
      } else if (i === 9) {
        for (let j = 0; j < 3; j++) tree(chunk, x + side * (2 + r() * 3), -s + r() * 7, r, 1.6 + r() * 0.4)
        lantern(chunk, x - side * 0.61, 1.04, -s, 0.87, true)
      } else if (i === 10) {
        const flags = new Cut()
        flags.tube(x, 0, -s, 0.049, 3.99, ink)
        banner(flags, x, 4, -s, 1.26)
        flags.mesh(chunk)
      } else if (i === 11) {
        const books = new Cut()
        for (let j = 0; j < 5; j++) {
          books.box(x + side, j * 0.641 + 0.08, -s, 0.762, 0.155, 7, '#382039')
          for (let k = 0; k < 32; k++)
            books.box(
              x + side * 0.97,
              j * 0.641 + 0.383,
              -s - 3.24 + k * 0.207,
              0.637,
              0.348 + r() * 0.19,
              0.191,
              choose(r, ['#d62931', '#97513c', '#288b89', '#773358', '#946429', '#3872a5']),
            )
        }
        books.mesh(chunk)
      } else if (i < 6) {
        if (i === 3 && s % 20 === 4) continue
        for (let j = 0; j < 4; j++) {
          const u = x + side * ((i === 3 ? 6 : 1.37) + r() * 5)
          tree(
            chunk,
            u,
            -s + r() * 8 - 4,
            r,
            (i === 3 ? 0.39 : 0.72) + r() * (i === 3 ? 0.42 : 1.021),
            i !== 1 && (i !== 5 || j % 2 === 1),
          )
        }
      }
    }
    if (((i === 7 || i === 5) && start % 30 === 0) || (i === 3 && start % 60 === 0))
      arch(chunk, center(i, start), -start, z.width + 0.27, 3.4, i === 7 ? '#464864' : '#a99067', i !== 3)
  }
  if (!z.cave) for (const bat of bats) batRoost(parent, i, bat)
  const water = new Cut()
  water.box(0, -0.61, -z.length * 0.5, 100, 0.17, z.length + 62, z.cave ? '#124467' : z.sky === 'chapel' ? '#195077' : '#38788b')
  for (let k = 0; k < 600; k++)
    water.box(
      r() * 50 - 25,
      -0.512,
      -r() * (z.length + 12),
      0.3 + r() * 2,
      0.02,
      0.09,
      choose(r, ['#7bc0bc', '#ffe0a1', '#338596']),
    )
  water.mesh(parent, 0, 0, 0, undefined, false)
  return (s, dt) => {
    for (const { chunk, start } of chunks) chunk.visible = start < s + 35 && start > s - 21
    for (const m of animated) m.rotation.z += dt * 0.268
  }
}
function fountain(root) {
  const m = new Cut(),
    water = new Cut()
  const c = '#956259',
    edge = '#ddb18b'
  m.tube(0, 0.015, 0, 1.74, 0.184, c, 16)
  m.tube(0, 0.19, 0, 1.56, 0.45, c, 16, 1.611)
  m.tube(0, 0.64, 0, 1.698, 0.122, edge, 16)
  water.tube(0, 0.763, 0, 1.51, 0.024, '#65d0d8', 16)
  m.tube(0, 0.77, 0, 0.29, 1.17, c, 10, 0.19)
  for (let j = 0; j < 2; j++) {
    const y = 1.282 + j * 0.638,
      rad = 1.036 - j * 0.448
    m.tube(0, y - 0.258, 0, 0.206, 0.259, c, 12, rad)
    m.tube(0, y, 0, rad + 0.058, 0.112, edge, 12)
    water.tube(0, y + 0.112, 0, rad, 0.021, '#70e0ed', 12)
    for (let k = 0; k < 7; k++) {
      const a = (k * TAU) / 7,
        p = (t) => [
          (rad + t * 0.298) * Math.sin(a),
          y + 0.135 - t * t * 0.626,
          (rad + t * 0.298) * Math.cos(a),
        ]
      for (let n = 0; n < 6; n++)
        water.beam(p(n / 6), p((n + 1) / 6), 0.027 + n * 0.004, n % 2 ? '#b8e9ef' : '#fbfff4', 5)
    }
  }
  m.tube(0, 2.04, 0, 0.147, 0.266, gold)
  m.sprig(0, 2.18, 0.013, 0.91)
  m.mesh(root)
  water.mesh(root, 0, 0, 0, 'light')
}
export function prop(parent, o, i) {
  const g = group(parent, o.x, 0, -o.s),
    b = new Cut(),
    t = o.type
  if (t === 'gate') {
    o.open = 0
    o.halfWidth = zones[i].width * 0.75
    o.animateGate = questGate(g, o.halfWidth, zones[i].sky)
  } else if (t === 'bram' || t === 'pip') {
    const npc = badger(g, t === 'bram' ? '#476268' : '#819644')
    npc.rotation.y = -Math.sign(o.x) * 0.48
    if (t === 'bram') {
      b.beam([0.501, 0.326, 0.199], [0.61, 1.152, 0.17], 0.052, '#883a25')
      b.box(0.61, 1.15, 0.17, 0.51, 0.294, 0.24, '#3e3641', -0.128)
      b.box(0.61, 1.15, 0.17, 0.092, 0.308, 0.264, gold, -0.128)
    }
  } else if (t === 'well') {
    fountain(g)
    g.scale.setScalar(i ? 0.61 : 1)
    shadow(g, 0, 0, 4)
  } else if (t === 'chest') {
    b.box(0, 0.367, 0, 1.13, 0.653, 0.78, '#783720')
    b.box(0, 0.727, 0, 1.16, 0.216, 0.828, red)
    for (const s of [-1, 1]) b.box(0.423 * s, 0.46, 0, 0.119, 0.831, 0.873, gold)
    b.box(0, 0.582, 0, 1.217, 0.076, 0.865, gold)
    b.box(0, 0.539, 0.447, 0.182, 0.209, 0.073, cream)
    shadow(g, 0, 0, 1.8)
  } else if (t === 'fork') {
    b.tube(0, 0, 0, 0.098, 2.47, '#512730')
    b.tube(0, 2.47, 0, 0.113, 0.23, gold, 5, 0.01)
    b.box(0, 1.77, 0, 1.47, 0.637, 0.182, '#183555')
    b.box(0, 1.77, 0.099, 1.38, 0.563, 0.04, '#167b97')
    const sign = Math.sign(o.x - center(i, o.s))
    b.triangle([sign * 0.73, 1.44, 0.08], [sign * 0.73, 2.106, 0.08], [sign * 1.102, 1.77, 0.08], '#19a9b2')
    b.sprig(0, 1.53, 0.14, 0.486, cream)
    for (const a of [-1, 1]) b.blade([a * 0.445, 1.64, 0.14], [a * 0.445, 1.89, 0.14], 0.069, gold)
    shadow(g, 0, 0, 1.24)
  } else if (t === 'ember') {
    b.rings(
      0,
      0,
      0,
      [
        [0, 0.48],
        [0.312, 0.326],
        [0.522, 0.418],
      ],
      7,
      '#401d31',
    )
    b.tube(0, 0.522, 0, 0.451, 0.089, gold, 7)
    for (const a of [-1, 0, 1])
      b.blade([0, 0.597, 0.05], [a * 0.29, a ? 1.26 : 1.68, 0.04], 0.195, a ? '#ff871d' : '#ffffa1')
    glow(g, 0, 1.043, 0.37, 3.02)
  } else if (t === 'lamp') {
    o.animateLamp = questLantern(g)
  } else if (t === 'coin') {
    b.beam([0, 0, -0.028], [0, 0, 0.028], 0.172, gold, 10)
    b.blade([0, -0.117, 0.033], [0, 0.118, 0.033], 0.091, cream)
  } else if (t === 'letter' || t === 'page') {
    b.box(0, 0, 0, 0.626, 0.465, 0.046, '#fff2c2')
    b.triangle([-0.308, 0.239, 0.024], [0.307, 0.239, 0.024], [0, -0.063, 0.059], '#df9b41')
    b.beam([0, 0, 0.042], [0, 0, 0.096], 0.088, red)
    glow(g, 0, 0, 0, 1.73)
  } else if (t === 'chime' || t === 'bell') {
    for (const s of [-1, 1]) b.box(s * 0.784, 1.22, 0, 0.174, 2.441, 0.199, '#72412e')
    b.box(0, 2.365, 0, 2.099, 0.188, 0.29, '#6d3928')
    const k = 1 - ((o.n || 1) - 1) * 0.18
    b.tube(0, 1.835, 0, 0.047, 0.499, ink)
    b.rings(
      0,
      1.89,
      0,
      [
        [-1 * k, 0.721 * k],
        [-0.758 * k, 0.531 * k],
        [-0.265 * k, 0.402 * k],
        [0, 0.199 * k],
      ],
      12,
      ['#f39222', gold, cream],
    )
    b.tube(0, 1.88 - k * 1.163, 0, 0.119, 0.196, gold)
  }
  if (b.pos.length) b.mesh(g, 0, 0, 0, t === 'coin' ? 'light' : undefined)
  return g
}

export function sky(scene, index) {
  const z = zones[index],
    night = z.sky === 'chapel' || z.sky === 'cave',
    field = z.sky === 'sentinel'
  const fog =
    z.cloud ? 0xc0d6ed : z.cave ? 0x43497a : index === 9 ? 0x8b253e : index === 11 ? 0x54487b : night ? 0x315979 : field ? 0x99aba2 : 0xb96972
  scene.fog = new T.Fog(fog, night ? 9 : 11, night ? 39 : 45)
  const texture = new T.TextureLoader().load(window.paperworldArt?.[z.sky] || './' + z.sky + '.png')
  texture.colorSpace = T.SRGBColorSpace
  scene.background = texture
  const sun = new T.DirectionalLight(night ? 0xffedcc : 0xffdfad, z.cloud ? 1.55 : night ? 1.88 : 2.46)
  const fill = new T.DirectionalLight(z.cloud ? 0xe2f6ff : z.cave ? 0xacfafa : 0xffe5cf, 1.08)
  fill.position.set(4, 6, 5)
  scene.add(
    sun,
    sun.target,
    fill,
    new T.HemisphereLight(night ? 0xc1dbff : 0xfff1f3, z.cloud ? 0x819aea : night ? 0x7d709b : 0xf5adad, night ? 1.45 : 1.61),
  )
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 0.4, far: 55 })
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.bias = -0.00032
  sun.shadow.normalBias = 0.018
  sun.shadow.radius = 2
  return {
    update(x, s, aspect) {
      sun.target.position.set(x, 0, -s - 6)
      sun.position.set(x - 9, 16, -s - 14)
      const span = Math.min(0.967, aspect * (night ? 0.61 : field ? 0.522 : 0.489))
      if (z.cloud) {
        texture.repeat.set(span, 1.75)
        texture.offset.set((1 - span) * 0.54 + x * 0.002, -0.81)
        return
      }
      texture.repeat.set(span, z.cave ? 1.63 : night ? 1.48 : field ? 1.58 : 1.68)
      texture.offset.set((1 - span) * 0.54 + x * 0.002, z.cave ? -0.65 : night ? -0.59 : field ? -0.759 : -0.823)
    },
    dispose() {
      texture.dispose()
      sun.shadow.dispose()
    },
  }
}
