import { Cut, TAU, choose, cream, glow, gold, group, random, shadow } from '../../paper.js'
import { makeEnemy } from '../../looks/index.js'
import { ridge } from './ridge.js'
import { log, stump } from './layout.js'
import { treasure } from './routine.js'
import { hurdle } from '../hurdle.js'

function hollowStump(parent, r) {
  const root = group(parent, stump.x, 0, -stump.s)
  shadow(root, 0, 0, 4)
  const base = new Cut(), shards = []
  // Separate sheets of bark with a pale cut edge around a dark cavity.
  const n = 15, heights = Array.from({ length: n }, () => 1.35 + r() * 0.52)
  for (let j = 0; j < n; j++) {
    const a = j * TAU / n, panel = new Cut()
    const point = (i, d, y) => [Math.sin(i * TAU / n) * d, y, Math.cos(i * TAU / n) * d]
    const left = heights[j], right = heights[(j + 1) % n]
    const tone = choose(r, ['#753930', '#9e4927', '#8d4023', '#602831'])
    const band = (m, d, h, k, e, u, v, c) => m.quad(point(j, d, h), point(j + 1, d, k),
      point(j + 1, e, v), point(j, e, u), c)
    band(base, 1.33, 0, 0, 1, 0.43, 0.43, tone)
    band(panel, 1, 0.43, 0.43, 1.07, left, right, tone)
    band(panel, 1.07, left, right, 0.96, left + 0.065, right + 0.065, '#ce7731')
    band(panel, 0.96, left + 0.065, right + 0.065, 0.67, left, right, '#ffcf70')
    band(panel, 0.67, left, right, 0.61, 0.43, 0.43, '#461d2e')
    panel.triangle(point(j, 1.01, 0.43), point(j, 1.08, left), point(j + 0.24, 1.075, left * 0.76), '#552530')
    if (j % 3 === 0) {
      base.beam(point(j, 0.79, 0.57), point(j, 1.89, 0.056), 0.33, tone, 6, 0.066)
      base.tube(1.13 * Math.sin(a), 0.29, 1.13 * Math.cos(a), 0.28, 0.27, '#7f9429', 6, 0.19)
    }
    shards.push(panel.mesh(root))
  }
  base.tube(0, 0, 0, 1.01, 0.43, '#48212a', n)
  for (const [x, z, h] of [[0.78, 1.1, 0.51], [1.26, 0.76, 0.36], [-0.62, 1.15, 0.31]]) {
    base.tube(x, 0, z, 0.093, h, cream, 6)
    base.rings(x, h, z, [[0, 0.29], [0.065, 0.31], [0.26, 0.116]], 8, [cream, '#ec3c1b'])
  }
  base.mesh(root)
  const glint = group(root, 0, 1.66, 0)
  const star = new Cut()
  for (const w of [-1, 1]) for (const h of [-1, 1])
    star.quad([0, 0, 0], [w * 0.24, 0, 0], [w * 0.061, h * 0.07, 0], [0, h * 0.36, 0], cream)
  star.mesh(glint, 0, 0, 0, 'light')
  glow(glint, 0, 0, 0, 2.7)
  glint.rotation.x = -0.72
  const coins = Array.from({ length: treasure }, () => {
    const m = new Cut()
    m.tube(0, -0.044, 0, 0.24, 0.088, gold, 8)
    m.tube(0, 0.044, 0, 0.18, 0.01, '#d57614', 8)
    m.box(0, 0.061, 0, 0.16, 0.02, 0.16, cream, 0, 0, Math.PI / 4)
    return m.mesh(root)
  })
  return ({ impact, p }, t, reduce) => {
    const age = impact?.broken && !reduce ? impact.age : 2
    glint.visible = !p.gold
    glint.scale.setScalar(1 + Math.sin(t * 4) * 0.28)
    shards.forEach((piece, j) => {
      const q = p.gold && (j < 2 || j >= 8) ? Math.min(1, age * 3) : 0
      const a = (j + 0.5) * TAU / n
      piece.position.set(Math.sin(a) * q * 0.71, Math.sin(q * Math.PI) * 0.62, Math.cos(a) * q * 0.71)
      piece.scale.y = 1 - q * 0.9
    })
    coins.forEach((coin, j) => {
      const q = Math.min(1, Math.max(0, age - j * 0.044))
      coin.visible = !!p.gold && q < 1
      if (!coin.visible) return
      const a = j * TAU / treasure, travel = q ** 3
      coin.position.set(1.3 * q * Math.sin(a) + (p.x - stump.x) * travel,
        1 + 3 * Math.sin(Math.PI * q), 1.3 * q * Math.cos(a) + (stump.s - p.s) * travel)
      coin.rotation.x = q * TAU * 2 + 0.55
      coin.scale.setScalar(1 - travel)
    })
  }
}

// The land, the stump and the splinters from a charge, without the boar.
export function boarLand(parent) {
  const r = random(121), landscape = ridge(parent), crack = hollowStump(parent, r)
  hurdle(parent, { x: log.east + 1.9, s: log.s, dx: 1 }, r)
  const chips = Array.from({ length: 24 }, () => {
    const m = new Cut()
    m.box(0, 0, 0, 0.092, 0.19, 0.045, choose(r, ['#984429', '#ffc853', '#b97429', '#ed8a25']))
    return m.mesh(parent)
  })
  let time = 0
  return (run, dt, reduce) => {
    const { impact } = run
    if (!reduce) time += dt
    landscape(run.p, time, dt, reduce)
    crack(run, time, reduce)
    chips.forEach((chip, j) => {
      chip.visible = !reduce && !!impact && impact.age < 0.61
      if (!chip.visible) return
      const q = impact.age / 0.61, d = q * (1.1 + (j % 4) * 0.47)
      chip.position.set(impact.x + d * Math.cos(j * 2.4), (1 - q) * (0.38 + q * (3 + j % 6)),
        -impact.s + d * Math.sin(j * 2.4))
      chip.rotation.set(j + q * 8, j, q * 11)
    })
  }
}

// The whole preview. In the game, view.js draws the boar like any other enemy.
export function boarRun(parent) {
  const land = boarLand(parent), { root, walk, ring, look } = makeEnemy(parent, 'boar')
  let time = 0
  return (run, dt, reduce) => {
    const { f } = run
    if (!reduce) time += dt
    land(run, dt, reduce)
    root.position.set(f.x, 0.04, -f.s)
    root.rotation.y = f.angle
    walk(f, dt, time, reduce)
    ring.position.set(f.x, 0.092, -f.s)
    ring.visible = look.placeWarning({ ...f, root }, ring)
  }
}
