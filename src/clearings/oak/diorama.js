import { Cut, TAU, choose, cream, gold, group, random, red, shadow } from '../../paper.js'
import { lantern, tree } from '../../village.js'
import { trailDistance } from '../trail.js'
import {
  bench, boulders, brow, climbed, deck, exits, lamps, land, platform, trailAt, trails, trunk,
} from './layout.js'
import { acorn, greatOak } from './tree.js'
import { valley } from './valley.js'

const grass = ['#6f8038', '#93983c', '#b9a53a', '#587337', '#a8a243']
const edge = [[...brow, brow[0]]]

function hilltop(parent, r) {
  const m = new Cut()
  for (const line of trails)
    for (let i = 1; i < line.length; i++) {
      const [ax, as] = line[i - 1], [bx, bs] = line[i], n = Math.ceil(Math.hypot(bx - ax, bs - as) / 0.3)
      for (let j = 0; j < n; j++) {
        const x = ax + ((bx - ax) * j) / n, s = as + ((bs - as) * j) / n, y = land(x, s)
        if (y < -0.05 && y > -5.3) {
          // Log steps on the slope.
          if (j % 2) m.box(x, y + 0.05, -s, 1.9 + r() * 0.3, 0.15, 0.26, choose(r, ['#94633f', '#a16f45', '#87593b']), 0, 0, Math.atan2(bs - as, bx - ax) + Math.PI / 2 + (r() - 0.5) * 0.1)
          continue
        }
        m.tube(x, (y > -1 ? 0 : -5.6) + 0.004, -s, 0.72 + r() * 0.24, 0.01, '#b98a50', 9)
        for (let k = 0; k < 3; k++)
          m.tube(x + (r() - 0.5) * 1.4, (y > -1 ? 0 : -5.6) + 0.012, -s + (r() - 0.5) * 0.9, 0.1 + r() * 0.2, 0.01, choose(r, ['#c39658', '#ab7c45', '#cda262']), 6)
      }
    }
  // The boar has been up here too. Its deep hoofprints lead east.
  for (let i = 0; i < 13; i++) {
    const t = i / 12, x = 5.4 + t * 8, s = 4.9 - t * 0.55 + (i % 2 ? 0.2 : -0.2)
    for (const side of [-1, 1]) m.blade([x - 0.16, 0.034, -s + side * 0.075], [x + 0.18, 0.034, -s + side * 0.045], 0.075, '#76482f', [0, 0, 0], [0, 1, 0])
  }

  for (let i = 0; i < 5200; i++) {
    const x = r() * 32 - 16, s = r() * 24 - 5, y = land(x, s)
    if (y < -2.4 || trailAt(x, s) < 1 || Math.hypot(x - trunk.x, s - trunk.s) < 2.3) continue
    const h = 0.14 + r() * 0.3, color = choose(r, grass)
    for (let k = -1; k <= 1; k++) m.blade([x, y, -s], [x + k * h * 0.6, y + h * (1 - r() * 0.4), -s + r() * 0.3], h * 0.2, color)
  }
  // Fallen leaves and acorns gather under the branches.
  for (let i = 0; i < 1300; i++) {
    const a = r() * TAU, d = 1.8 + r() ** 0.7 * 10, x = trunk.x - 1.5 + Math.sin(a) * d, s = trunk.s - 1 + Math.cos(a) * d
    if (land(x, s) < 0) continue
    const turn = r() * TAU, size = 0.12 + r() * 0.16
    m.blade([x, 0.03, -s], [x + Math.sin(turn) * size, 0.05 + r() * 0.06, -s + Math.cos(turn) * size], size * 0.42,
      choose(r, ['#e8892f', '#d2612b', '#f0ab3e', '#a8482a', '#c24a2b']), [0, 0.02, 0], [0, 1, 0])
  }
  for (let i = 0; i < 46; i++) {
    const a = r() * TAU, d = 2.8 + r() * 5
    const x = trunk.x + Math.sin(a) * d, s = trunk.s + Math.cos(a) * d
    if (land(x, s) === 0) acorn(m, x, 0.02, -s, 1.3, r)
  }
  // Wildflowers away from the paths, thickest at the edge.
  for (let i = 0; i < 620; i++) {
    const x = r() * 30 - 15, s = r() * 21 - 3.5
    if (land(x, s) < 0 || trailAt(x, s) < 1.2 || trailDistance(edge, x, s) > 3.6 || Math.sin(x * 0.8) + Math.sin(s * 0.9 + 1) < 0) continue
    const h = 0.22 + r() * 0.28, color = choose(r, [cream, '#fff6df', gold, '#f0633a', '#8d6aa8'])
    m.beam([x, 0, -s], [x, h, -s], 0.018, '#587337', 3)
    for (let k = 0; k < 5; k++) m.blade([x, h, -s], [x + Math.sin(k * 1.257) * 0.17, h + 0.07, -s + Math.cos(k * 1.257) * 0.17], 0.075, color, [0, 0, 0], [0, 1, 0])
  }
  // Rocks hold up the brink.
  for (let i = 1; i < edge[0].length; i++) {
    const [ax, as] = edge[0][i - 1], [bx, bs] = edge[0][i], n = Math.ceil(Math.hypot(bx - ax, bs - as) / 0.8)
    for (let j = 0; j < n; j++) {
      const x = ax + ((bx - ax) * j) / n + (r() - 0.5) * 0.4, s = as + ((bs - as) * j) / n + (r() - 0.5) * 0.4, size = 0.28 + r() * 0.42
      if (trailAt(x, s) < 1.7) continue
      m.rings(x, -0.5, -s, [[0, size * 1.2], [0.42, size], [0.5 + size * 0.45, size * 0.5]], 6, choose(r, ['#9b8580', '#a48a80', '#806a6c', '#b69a86']), r())
    }
  }
  for (const [x, s, size] of boulders) {
    m.rings(x, -0.1, -s, [[0, size * 1.15], [size * 0.6, size], [size * 1.15, size * 0.45, size * 0.55]], 7, ['#8a7475', '#a48a80'], r())
    m.rings(x + size * 0.8, -0.05, -s + size * 0.5, [[0, size * 0.42], [size * 0.4, size * 0.24]], 6, '#9b8580', r())
  }
  // A log bench facing the valley.
  m.beam([bench.x - 0.95, 0.42, -bench.s], [bench.x + 0.95, 0.42, -bench.s], 0.24, '#6b4044', 9)
  m.box(bench.x, 0.62, -bench.s, 1.8, 0.07, 0.4, '#ca8550')
  for (const side of [-1, 1]) m.box(bench.x + side * 0.6, 0.12, -bench.s, 0.24, 0.3, 0.5, '#5b312d')
  m.mesh(parent)
  shadow(parent, trunk.x, -trunk.s, 8.5)
}

// Wattle hurdles stand across both paths until they lead somewhere.
function hurdles(parent, r) {
  for (const { x, s, dx, ds } of exits) {
    const g = group(parent, x + dx * 0.95, land(x + dx, s + ds), -(s + ds * 0.95)), m = new Cut(), half = 1.15
    g.rotation.y = dx ? Math.PI / 2 : 0
    for (const side of [-1, 1]) m.box(side * half, 0.55, 0, 0.16, 1.25, 0.16, '#6b3b31', side * 0.05)
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 6; j++) {
        const u = -half + (j * half) / 3, bow = (j + i) % 2 ? 0.07 : -0.07
        m.beam([u, 0.17 + i * 0.13, -bow], [u + half / 3, 0.17 + i * 0.13, bow], 0.055, choose(r, ['#a87646', '#956139', '#b98852']), 4)
      }
    m.triangle([half, 1.14, 0.12], [half + 0.08, 0.8, 0.14], [half + 0.6, 0.9, 0.12], red)
    m.mesh(g)
  }
}

// Starlings line the rail, then burst out over the valley as the knight comes up.
function starlings(parent, r, heard) {
  const wing = side => {
    const w = new Cut()
    w.triangle([0, 0, 0.12], [side * 0.46, 0.04, -0.12], [0, 0, -0.16], '#4b3a5e')
    return w
  }
  const birds = Array.from({ length: 9 }, (_, i) => {
    const g = group(parent), b = new Cut()
    b.beam([0, 0, -0.18], [0, 0.03, 0.16], 0.07, '#352b48', 6, 0.1)
    b.beam([0, 0.07, 0.14], [0, 0.07, 0.27], 0.085, '#413457', 6, 0.05)
    b.blade([0, 0.06, 0.26], [0, 0.05, 0.38], 0.025, gold)
    b.blade([0, 0, -0.14], [0, -0.04, -0.42], 0.06, '#2b2238', [0, 0, 0], [0, 1, 0])
    b.mesh(g)
    const wings = [-1, 1].map(side => wing(side).mesh(g))
    const north = i < 6
    const home = north
      ? [5.4 + i * 0.75, deck + 1.04, -(platform.north + 0.35)]
      : [platform.east + 0.35, deck + 1.04, -(platform.south + (i - 6) * 0.5)]
    return { g, wings, home, turn: north ? Math.PI + (r() - 0.5) : Math.PI / 2, spread: r() - 0.5, lift: r(), wait: r() * 0.35, i }
  })
  let away = false, age = 0, time = 0
  return (dt, climb, reduce) => {
    time += dt
    age += dt
    if (!away && climb > 0.45) {
      ;[away, age] = [true, 0]
      heard('birds')
    } else if (away && climb < 0.02 && age > 9) away = false
    for (const o of birds) {
      const t = away ? Math.max(0, age - o.wait) : 0
      o.g.visible = !away || (!reduce && t < 7)
      const out = t * (3.2 + t * 0.9), swerve = o.spread * out * 0.55 + Math.sin(t * 1.3 + o.i) * Math.min(1, t)
      // Northeast, away from the camera.
      o.g.position.set(o.home[0] + out * 0.75 + swerve * 0.66, o.home[1] + t * (1.5 + o.lift * 0.8) - t * t * 0.05, o.home[2] - out * 0.66 + swerve * 0.75)
      const hop = t || reduce ? 0 : Math.max(0, Math.sin(time * 2.1 + o.i * 1.7) - 0.94)
      o.g.position.y += hop
      o.g.rotation.set(0, t ? Math.PI - 0.85 : o.turn + 0.3 * Math.sign(Math.sin(time * 0.8 + o.i * 2)), 0)
      o.g.scale.setScalar(1.15)
      const flap = t ? 0.9 * Math.sin(age * 24 + o.i) : -1.25
      o.wings.forEach((w, j) => (w.rotation.z = (j ? 1 : -1) * flap))
    }
  }
}

// Builds Lookout Oak. The function it returns is called every frame with the knight's position.
// `heard` is told about sounds: 'owl' as it wakes, 'birds' as they take off, and 'leaves' as the nest opens.
export function lookoutOak(parent, heard = () => {}) {
  const r = random(815)
  const boar = valley(parent, r)
  hilltop(parent, r)
  hurdles(parent, r)
  const oak = greatOak(parent, r, heard), flock = starlings(parent, r, heard)
  for (const [x, s] of lamps) lantern(parent, x, 2.05, -s, 0.74, true)
  // Trees crowd the western rim, out of reach.
  for (const [x, s, size, pine] of [[-14.6, 12.2, 0.72], [-15.2, 5.6, 0.82, true], [-13.4, 16, 0.86, true], [-9.6, 18, 0.7], [-15, 1, 0.66], [-6.2, 19, 0.8, true]])
    tree(parent, x, -s, r, size, pine).position.y = Math.min(0, land(x, s) + 0.2)

  let open = false
  const update = (s, dt, x, reduce) => {
    const climb = climbed(x, s)
    oak.update(dt, x, s, climb, reduce)
    flock(dt, climb, reduce)
    boar.update(dt, reduce)
    const parted = oak.canopy.hidden < 0.6
    if (parted && !open) heard('leaves')
    open = parted
  }
  return Object.assign(update, { canopy: oak.canopy, boar })
}
