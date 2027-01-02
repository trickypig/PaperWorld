import { Cut, choose, clamp, gold, group, lightPool, random, TAU } from '../../../paper.js'
import { cottage, star } from '../../../clearings/highland/houses.js'
import { cairn, drift, fir, prints, snow, snowfall, waylamp } from '../../../clearings/snowbell/craft.js'
import { wayOut } from '../../../wayOut.js'
import { crackedIce } from '../snowbell/scenery.js'

const dark = ['#29345b', '#384571', '#36446a', '#214670'], ice = ['#479cca', '#77c4e7', '#3786b4', '#8cdeed']
const white = '#e4faff', bark = '#562339'

// Vertical folds taper off into the crevasse. A white lip is always solid,
// even where the blue ice breaks away on either side of it.
function ledge(m, r, { x, y, width }, cache) {
  m.box(x, y - 0.16, 0, width, 0.32, 2.58, white)
  m.box(x, y - 0.49, -0.14, width, 0.47, 2.42, '#74bbde')
  if (!cache) m.box(x, y - 6.4, -0.36, width, 11.65, 2.45, '#283861')
  const steps = Math.ceil(width * 1.24)
  for (let i = 0; i < steps; i++) {
    const a = x + width * ((i + 0.5) / steps - 0.5), w = width / steps
    const h = 0.54 + r() * (cache ? 0.5 : 1.15)
    if (!cache) {
      m.rings(a, y, 0.68, [[-12, w], [-3.8, w * 0.67], [-1.2, w * 0.82], [-0.38, w * 0.69]], 6,
        [choose(r, dark), choose(r, dark), choose(r, ice)], r())
      drift(m, r, a, y - 0.21, -1.25, 0.57, 0.28 + r() * 0.35)
    }
    m.rings(a, y, 1.1, [[-h - 0.49, 0.017], [-0.5, w * 0.26], [-0.24, w * 0.4]], 5,
      [choose(r, ice), '#a5e6fa'], r())
    drift(m, r, a, y - 0.21, 0.97, w * 0.65, 0.163 + r() * 0.05)
  }
}

// The deep blue at the bottom shows through the long translucent-looking
// tongues of ice. Narrow folds catch moonlight in front of the wider fall.
function falls(m, r) {
  for (const [x, z, w, top] of [[57, -14, 36, 12.4], [59, -10, 25, 9.2], [57, -7.3, 13, 6.7], [40, -8, 5, 5.2], [74, -7, 7, 6.3]]) {
    for (let i = 0; i < w * 1.5; i++) {
      const a = x - w / 2 + i / 1.5, b = z + r() * 0.83
      const y = top - 0.67 * Math.cos(i * 0.31) + r() * 0.54, d = 5.8 + r() * 9
      m.rings(a, 0, b, [[-18, 1.5], [y - d, 0.58], [y - 1.3, 0.44], [y, 0.58]], 6,
        [choose(r, dark), choose(r, ice), '#a8f6ff'], r())
      m.tube(a, y - d, b + 0.43, 0.018, d, i % 2 ? '#aceffc' : '#5ac5ed', 5, 0.31)
      drift(m, r, a, y - 0.14, b, 0.77, 0.42)
      if (i % 3 === 1) m.beam([a, y - 0.18, b + 0.79], [a, y - d * 0.75, b + 0.6], 0.045, white, 4, 0.012)
    }
  }
}

function cliffs(parent, m, r) {
  const smoke = []
  for (let i = -6; i <= 39; i++) {
    const x = i * 4.3, z = -9 - r() * 6, near = Math.abs(x - 58) < 24
    const y = x * 0.044 + (near ? -6.8 : -4.1) + r() * 6
    if (x > 132 && x < 152) continue
    m.rings(x, 0, z, [[-20, 6.8], [y - 4, 4.88], [y, 3.13]], 7, choose(r, dark), r())
    drift(m, r, x, y - 0.8, z, 4.08, 1.26)
    if (x < 9 && i % 2) smoke.push(cottage(parent, x, y + 0.4, z, -0.4, 0.82, 1, true))
    else if (x < 40 || x > 87) for (let j = 0; j < 3; j++)
      fir(m, x + (r() - 0.5) * 4, y, z + (r() - 0.5) * 4, 2 + r() * 4.3, 1)
  }
  falls(m, r)
  return smoke
}

function needle(parent, b, i) {
  const { x, y, drop } = b.icicle, cap = new Cut(), shard = new Cut(), dust = new Cut(), target = new Cut()
  cap.rings(0, 0, 0, [[0, 1.13], [1.2, 3.3], [8, 4.1]], 8, ['#4f719b', dark[2]])
  for (const d of [-1, 1]) for (let j = 0; j < 4; j++)
    cap.tube(d * (j * 0.42 + 0.94), j * 0.29 - 0.81, 0, 0.01, 1.23, '#93d6e7', 5, 0.24)
  cap.mesh(parent, x, y + drop + 1.84, 0)
  shard.rings(0, 0, 0, [[-0.66, 0.014], [0.37, 0.51], [1.42, 0.35]], 5, ['#b1fbff', '#37bdeb'])
  shard.tube(0, 0.43, 0, 0.55, 0.13, '#ff6539', 5, 0.55)
  const tip = shard.mesh(parent, x, y, 0, 'light')
  for (let j = 0; j < 11; j++) {
    const a = j * TAU / 11
    dust.blade([Math.sin(a) * 0.46, j * 0.22, 0.23], [Math.sin(a) * 0.5, j * 0.22 + 0.21, 0.28], 0.068, white)
    target.beam([Math.sin(a) * 0.73, 0, Math.cos(a) * 0.73],
      [Math.sin(a + 0.48) * 0.73, 0, Math.cos(a + 0.48) * 0.73], 0.066, '#fc6234', 4)
  }
  const chips = dust.mesh(parent, x, y, 0, 'light'), mark = target.mesh(parent, x, y + 0.083, 0, 'light')
  let burst = 0
  return (t, dt, reduce, won) => {
    if (b.struck(t, dt) && tip.visible) burst = 0.39
    else burst = Math.max(0, burst - dt)
    const warning = !!b.pebbles
    mark.visible = warning || b.out
    chips.visible = warning || burst > 0 && !reduce
    chips.position.y = y + (burst ? 0.15 : reduce ? 1 : 4 - (t * 8 + i) % 4)
    chips.scale.set(burst ? 1 + 3 * (1 - burst / 0.39) : 1, burst ? burst : 1, 1)
    tip.visible = b.out || !won && !burst
    tip.position.y = b.out ? b.y : y + drop + 0.6
    tip.rotation.z = warning && !reduce ? 0.07 * Math.sin(t * 49) : 0
  }
}

// Old pennants, with a star at either end like the ones in Oona's square.
function bunting(m, lit, x, y, span) {
  const at = u => [x + u * span, y + 3.4 - Math.sin(u * Math.PI) * 0.94, -2.12]
  for (const u of [0, 1]) {
    m.tube(x + u * span, y - 3, -2.12, 0.094, 6.6, bark, 6)
    m.tube(x + u * span, y + 2.83, -2.12, 0.12, 0.27, '#d43237', 6)
    star(lit, ...at(u), 0.39, true)
  }
  for (let j = 0; j < 12; j++) {
    const a = at(j / 12), b = at((j + 1) / 12)
    m.beam(a, b, 0.024, gold, 4)
    if (j && j < 11) m.triangle(a, b, [a[0] + 0.14, a[1] - 0.42, -1.89], ['#e84032', '#f6ae33', '#197f9c'][j % 3])
  }
}

export function glacierScenery(parent, run) {
  const m = new Cut(), lit = new Cut(), r = random(7501)
  const smoke = cliffs(parent, m, r)
  for (const l of run.level.ledges) ledge(m, r, l, l.y === run.level.chest.y)
  const { x, y } = run.level.chest
  for (const d of [-1, 1]) m.beam([x + d, y - 0.41, -0.83], [x + d, y - 1.25, -9.6], 0.43, '#6fcbef', 6, 0.91)
  for (let j = 0; j < 21; j++) prints(m, j * 0.45 - 2, 0.012, 0.55 + 0.22 * (j % 2), Math.PI / 2)
  for (const [x, y, d] of [[-2.5, 0, 1], [19, 0, -1], [35, 1.3, -1], [87, 4.8, 1], [135, 6.8, 1], [141, 6.8, -1]]) {
    waylamp(parent, m, x, y, -1.31, d, 0.86)
    lightPool(group(parent, x + d, y, 0), 5, 3)
  }
  for (const [x, y] of [[20.5, 0], [29.7, 1.3], [44.5, 1.3], [69, 4], [98.6, 4.8], [122, 6.8]])
    cairn(m, x, y, -0.84, 0.81)
  bunting(m, lit, -4, 0, 8.3)
  bunting(m, lit, 133, 6.8, 9.6)
  for (const [x, y, h] of [[-5, 0, 10], [5.9, 0, 5.6], [21, 0, 8.2], [31, 1.3, 5.1], [83, 4.8, 6], [144, 6.8, 9]]) {
    fir(m, x, y - 1.3, -3.6, h, 1)
    drift(m, r, x, y - 0.21, -3.7, 2.5, 0.64)
  }
  m.mesh(parent)
  lit.mesh(parent, 0, 0, 0, 'light')
  const glints = Array.from({ length: 4 }, () => {
    const shine = new Cut()
    for (let i = 0; i < 8; i++) {
      const x = 41 + r() * 33, y = 1 + r() * 9, z = -6.1
      shine.blade([x, y - 0.29, z], [x, y + 0.29, z], 0.044, white)
      shine.blade([x - 0.14, y, z], [x + 0.14, y, z], 0.032, white)
    }
    return shine.mesh(parent, 0, 0, 0, 'light')
  })
  const sheets = run.movers.map(o => crackedIce(parent, o))
  const hazards = run.boulders.map((b, i) => needle(parent, b, i))
  const flakes = snowfall(parent, r, 48, 12, 86)
  const way = { x: -2, s: 0, dx: -1, ds: 0, quiet: true }
  wayOut(group(parent, -2, 0, 0), null, way, snow)
  return (dt, reduce, camera) => {
    const { time, won } = run.player, t = reduce ? 0 : time
    way.drift(t)
    for (const [i, glint] of glints.entries()) {
      const phase = (0.4 * t + i / 4) % 1
      glint.visible = phase < 0.23
      glint.position.y = -phase * 0.87
    }
    flakes(t, camera.position.x, clamp(camera.position.x * 0.05, 0, 7), -2)
    for (const chimney of smoke) chimney(t)
    for (const move of sheets) move(t, reduce)
    for (const fall of hazards) fall(time, dt, reduce, won)
  }
}
