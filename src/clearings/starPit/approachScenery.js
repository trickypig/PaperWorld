import { Vector3 } from 'three'
import { shelf, landing } from './thread.js'
import { Cut, glow, random } from '../../paper.js'
import { cliffStone } from '../cliffStone.js'
import { skies } from '../../skies.js'
import { brass, parchment, receding, rubble, sheet, starlight, sunlit, torn, turquoise } from '../oldQuarry/stone.js'
import { cable } from '../west/oreCable.js'
import { machinery } from './scenery.js'
import { caps } from './grotto.js'
import { twinkles } from './twinkles.js'

const wood = '#673e3e', dark = ['#28253d', '#453755', '#373049']

function walls(parent, r, area, upper) {
  const m = new Cut()
  for (const sign of [-1, 1]) for (let s = -6; s < area.length + 14; s += 7) {
    const x = sign * (20 + r() * 3)
    let high = area.elevation(0, s) + (upper ? -3 : 4) + r() * 7
    for (let k = 0; k < 6; k++) {
      const rim = torn(r, { x, s, width: 3 + k * 0.85, depth: 4 + k * 0.45 }, 18)
      const low = k === 5 ? -34 : high - 2 - r() * 2
      sheet(m, r, rim, low, high, upper ? (k < 3 ? sunlit : receding) : k < 2 ? receding : dark)
      high = low
    }
  }
  for (let j = -3; j <= 3; j++) {
    const rim = torn(r, { x: j * 7, s: area.length + 9, width: 6, depth: 7 }, 16)
    sheet(m, r, rim, -34, -5 + r() * 5, upper ? receding : dark)
  }
  m.box(0, -33, -30, 90, 1, 125, upper ? '#94596a' : '#15132b')
  m.mesh(parent, 0, 0, 0, undefined, false)
}

function treasure(parent, m, lit, r, area) {
  const { x, s, width: w, depth: d, y } = shelf
  for (let i = 5; i >= 1; i--) {
    const rim = torn(r, { x, s, width: w + i * 0.3, depth: d + i * 0.25 }, 15)
    sheet(m, r, rim, y - 1 - i * 4, y + 3 - i * 4, i > 1 ? dark : receding)
  }
  sheet(m, r, [[x - w, s - d], [x + w, s - d], [x + w, s + d], [x - w, s + d]], y - 1, y, receding, { top: '#ab8492' })
  for (const k of [-1, 1]) rubble(m, r, x - 1.9, y, -s + k * 1.6, 0.38, receding)

  // Suspended hoist and a smaller matching cleat for the return trip.
  const hook = [x, y + 3.4, -s]
  m.beam([x, y + 5, -s], [x, y + 23, -s], 0.065, wood)
  m.box(x, y + 4.95, -s, 0.8, 0.6, 0.6, turquoise)
  lit.box(x, y + 4.95, -s, 0.32, 0.65, 0.64, brass)
  const curve = [[0,1.35],[0,0.98],[-0.44,0.55],[-0.48,0.08],[-0.24,-0.24],[0.24,-0.24],[0.51,0.04],[0.51,0.48]]
    .map(([dx, dy]) => [x + dx, hook[1] + dy, -s])
  curve.slice(1).forEach((end, i) => lit.beam(curve[i], end, 0.14, starlight, 7, i === 6 ? 0.02 : 0.14))
  glow(parent, ...hook, 2.1)
  const post = [area.edge(s, -1), y + 1.1, -s]
  m.box(post[0], y + 0.54, -s, 0.29, 1.1, 0.29, wood)
  lit.box(...post, 0.55, 0.22, 0.4, brass)
  const strand = new Cut(), up = new Vector3(0, 1, 0), dir = new Vector3()
  strand.beam([0, 0, 0], [0, 1, 0], 0.045, starlight)
  const line = strand.mesh(parent, 0, 0, 0, 'light')
  return (x, s, hero) => {
    line.visible = !!hero.anchor
    if (!line.visible) return
    line.position.set(x, area.elevation(x, s) + hero.height + 1, -s)
    dir.set(...(hero.anchor === landing ? post : hook)).sub(line.position)
    line.scale.y = dir.length()
    line.quaternion.setFromUnitVectors(up, dir.normalize())
  }
}

function trail(m, lit, r, area, upper) {
  const at = cliffStone(m, r, area, upper ? {} : {
    colors: () => skies.shadedCut.paving, top: j => skies.shadedCut.paving[Math.floor(j / 16)], lip: '#897998', beam: parchment,
  })
  if (upper) for (let j = 0; j < 18; j++) {
    const [x, y, z] = at(j, 0)
    m.box(x, y + 0.02, z, 2.45, 0.08, 0.24, wood)
    for (const k of [-1, 1]) m.beam(at(j, k * 0.22, 0.1), at(j + 1, k * 0.22, 0.1), 0.068, '#634c47', 5)
  }
  for (const s of upper ? [49, 56] : [11, 27, 39, 60]) {
    let d = 0.8
    for (let j = 0; j < 6; j++) {
      const next = d - 0.12, t = s + (j % 2) * 0.25 + j * 0.12
      const u = s + ((j + 1) % 2) * 0.25 + (j + 1) * 0.12
      lit.quad(at(t, d, 0.04), at(t + 0.09, d, 0.04), at(u + 0.05, next, 0.04), at(u, next, 0.04), j % 2 ? brass : starlight)
      d = next
    }
  }
}

// A timbered adit frames the way down, with a pair of short posts at the way back.
function tunnel(m, r, area, upper) {
  const z = -area.length, y = area.elevation(0, area.length)
  m.box(0, y + 2, z - 0.24, 5, 4.1, 0.3, '#110e22')
  for (const k of [-1, 1]) {
    m.box(k * 2.32, y + 2, z, 0.48, 4.2, 0.65, wood)
    m.beam([k * 2.3, y + 2, z + 0.34], [k * 0.8, y + 4, z + 0.34], 0.18, turquoise, 4)
    if (!upper) m.box(k * 2.2, 0.55, 0, 0.42, 1.24, 0.42, turquoise)
    for (let j = 0; j < 6; j++) {
      const outline = torn(r, { x: k * (5.1 + r() * 0.8), s: area.length + 1, width: 2.6, depth: 2.3 }, 12)
      sheet(m, r, outline, y + j - 0.5, y + j + 0.55, upper ? sunlit : receding)
    }
  }
  cable(m, [[-2.2, 1, 0], [2.2, 1, 0]], 0.22)
  m.box(0, y + 4, z, 6.8, 0.61, 0.93, wood)
  m.box(0, y + 5.3, z - 1, 8, 2, 3, upper ? '#935e55' : '#514765')
}

export function approachScenery(parent, area) {
  const upper = area.sky === 'sunset', r = random(area.id * 19)
  walls(parent, r, area, upper)
  const m = new Cut(), lit = new Cut()
  trail(m, lit, r, area, upper)
  tunnel(m, r, area, upper)
  if (!upper) {
    for (const s of [20, 47, 57]) {
      const x = area.edge(s, s === 47 ? -1 : 1), y = area.elevation(x, s)
      for (const k of [-1, 0, 1]) {
        const h = (k ? 0.8 : 1.4)
        m.rings(x + k * 0.25, y, -s, [[0, 0.18], [h * 0.7, 0.16, 0.16, k * 0.18], [h, 0.01, 0.01, k * 0.29]], 5, [brass, starlight])
      }
      glow(parent, x, y + 0.6, -s, 2.4)
    }
    for (const s of [32, 53, 61]) {
      const x = area.edge(s, s === 53 ? 1 : -1)
      caps(m, lit, r, x - Math.sign(x - area.section(s)[1]) * 0.5, area.elevation(x, s), -s, 0.94)
    }
  }
  const thread = !upper && treasure(parent, m, lit, r, area)
  m.mesh(parent)
  lit.mesh(parent, 0, 0, 0, 'light')
  const lift = upper && machinery(parent, r), stars = !upper && twinkles(parent, r, true)
  let time = 0
  return (s, dt, x, reduce, hero) => {
    if (thread) thread(x, s, hero)
    if (!reduce) time += dt
    if (upper) lift(time)
    else stars(dt, 0, reduce)
  }
}
