import { Cut, TAU, choose, cream, glow, gold, group, ink, random, red } from '../../paper.js'
import { lantern } from '../../village.js'
import { oak, wood } from '../west/farm.js'
import { repaired } from '../../millRepair.js'
import { supports } from './area.js'

const slate = ['#485060', '#506475', '#53696d', '#424559']
const moss = ['#759c48', '#54824b', '#88ae45']
const wet = ['#825041', '#965c43', '#7d4740', '#935944']

function greatWheel(parent, still) {
  const m = new Cut(), silk = new Cut()
  const at = (a, d, z) => [Math.sin(a) * d, Math.cos(a) * d, z]
  for (let j = 0; j < 28; j++) {
    const a = TAU * j / 28
    for (const z of [-16.5, -14.6]) {
      m.box(...at(a, 4.63, z), 1.12, 0.36, 0.27, wood, -a)
      m.box(...at(a, 4.63, z + 0.14), 0.15, 0.15, 0.08, gold, -a)
      if (j % 2 === 0) m.beam(at(0, 0, z), at(a, 4.5, z), 0.21, oak, 4)
    }
    m.box(...at(a, 4.86, -15.54), 0.24, 0.84, 2.45, oak, -a)
  }
  m.beam([0, 0, -18], [0, 0, -14.16], 0.89, wood, 14)
  m.beam([0, 0, -14.2], [0, 0, -14], 0.56, gold, 12)
  const wheel = m.mesh(parent, 0, 6.48)
  wheel.name = 'wheel'
  silk.box(0, 3.41, -13.72, 0.52, 6.44, 0.1, red, 0.07)
  silk.box(0, 6.52, -13.81, 1.92, 0.47, 0.12, red, -0.17)
  const sash = silk.mesh(parent)
  sash.name = 'sash'
  // Water thrown off the paddles once they turn.
  const foam = new Cut(), r = random(3637)
  for (let j = 0; j < 34; j++) foam.tube(r() * 5 - 2.5, r() ** 2 * 1.7, r() * 0.3, 0.04 + r() * 0.12, 0.14, j % 3 ? '#a2f4ef' : cream, 5)
  const spray = foam.mesh(parent, 0, 2.2, -13.9)
  spray.name = 'spray'
  still.box(0, 0.94, -13.94, 5.1, 2.54, 0.5, ink)
  for (const y of [0.11, 2.11]) still.box(0, y, -13.47, 5.38, 0.17, 0.21, '#986142')
  for (let j = -4; j <= 4; j++) still.box(j * 0.59, 1.1, -13.47, 0.12, 2.1, 0.15, '#525264')
  return (done, t, dt, reduce) => {
    sash.visible = !done
    spray.visible = done
    spray.scale.y = 1 + Math.sin(t * 13) * 0.25
    if (done && !reduce) wheel.rotation.z += dt * 0.5
  }
}

// Boards run through the west wall toward Gearworks, under a timber frame and a brass gear.
function tunnel(m) {
  const x = -15.8, z = -3
  for (let j = 0; j < 9; j++) m.box(-15.3 - j * 0.5, -0.16, z, 0.48, 0.32, 3.5, j % 2 ? wet[0] : wet[1])
  m.box(-19.6, 1.4, z, 0.2, 3.2, 4.4, ink)
  for (const side of [-1, 1]) {
    m.box(-17.5, 1.3, z + side * 1.95, 4, 3, 0.2, '#323145')
    m.box(x, 1.4, z + side * 1.75, 0.34, 2.8, 0.34, wood)
  }
  m.box(x, 2.86, z, 0.44, 0.34, 4.1, wood)
  const at = (a, d) => [x + 0.3, 3.75 + Math.cos(a) * d, z + Math.sin(a) * d]
  for (let i = 0; i < 10; i++) {
    const a = TAU * i / 10
    m.beam(at(a, 0.5), at(a + TAU / 10, 0.5), 0.1, gold, 4)
    m.beam(at(a, 0.5), at(a, 0.76), 0.09, gold, 4)
    if (i % 2) m.beam(at(a, 0), at(a, 0.5), 0.05, oak, 4)
  }
}

function mushrooms(parent, m, r, x, s) {
  const caps = new Cut()
  for (let j = 0; j < 6; j++) {
    const h = 0.28 + r() * 0.77, a = j * 2.4, dx = 0.68 * Math.sin(a), dz = 0.66 * Math.cos(a)
    m.tube(x + dx, 0, -s + dz, h * 0.12, h, '#b5dac5', 7)
    caps.rings(dx, h, dz, [[-0.17, h * 0.22], [0, h * 0.51], [h * 0.39, h * 0.14]], 8, ['#f6ffdb', '#53f2cb'])
  }
  caps.mesh(parent, x, 0, -s, 'light')
  glow(parent, x, 0.72, -s, 2.24)
}

export function underwheelScenery(parent) {
  const m = new Cut(), r = random(3636)
  m.box(0, -0.68, -10, 76, 0.22, 56, '#1b5365')
  for (let j = 0; j < 640; j++) m.box(r() * 46 - 23, -0.535, 9 - r() * 28, 0.25 + r(), 0.02, 0.08, choose(r, ['#397485', '#7cb7b3']))
  for (let row = 0; row < 20; row++) {
    const s = 1.51 + row * 0.63
    for (let i = -3; i <= 3; i++) {
      const x = i * 5 + (row % 2) * 1.23
      m.box(x, -0.18, -s, 4.97, 0.36, 0.61, choose(r, wet))
      for (const k of [-1, 1]) m.tube(x + k * 2.33, 0, -s, 0.049, 0.019, ink, 5)
      m.box(x + r(), 0.012, -s + r() * 0.22, r() * 2, 0.015, 0.04, '#b9764d')
    }
  }
  for (const x of [-10, 10]) {
    for (let j = 0; j < 17; j++) m.box(x, -0.15, -14 - j * 0.48, 4.22, 0.3, 0.45, choose(r, wet))
    for (const k of [-1, 1]) {
      m.box(x + k * 2.1, 0.73, -17, 0.16, 0.13, 7, oak)
      for (const s of [14, 17, 20]) m.box(x + k * 2.1, 0.4, -s, 0.2, 1, 0.2, wood)
    }
  }
  for (let row = 0; row < 12; row++) {
    for (let j = -15; j <= 15; j++) {
      const x = j * 2 + (row % 2)
      m.box(x, 0.62 * row, -21, 1.97, 0.6, 1.12, choose(r, slate))
      if (Math.abs(x) < 3 || Math.abs(Math.abs(x) - 10) < 3) continue
      m.box(x, 0.62 * row, -15.32, 1.95, 0.6, 1.65, choose(r, slate))
    }
    // The lower courses leave room for the maintenance tunnel.
    for (let j = 0; j < 9; j++)
      if (row > 4 || (j !== 1 && j !== 2)) m.box(-16.6, row * 0.62, -2 * j, 1.47, 0.6, 1.97, choose(r, slate))
  }
  const turn = greatWheel(parent, m)
  tunnel(m)
  for (const [x, s] of supports) {
    const h = s < 10 ? 2.14 : 5.21
    m.box(x, h / 2, -s, 1.21, h, 1.18, wood)
    for (const y of [0.39, h - 0.32]) m.box(x, y, -s, 1.44, 0.36, 1.41, '#323145')
    m.box(x, h, -s, 1.61, 0.2, 1.61, oak)
    for (let i = 0; i < 18; i++) {
      const u = x + r() * 1.55 - 0.77
      m.blade([u, h + 0.1, -s + 0.78], [u + 0.13, h - r() * 1.28, -s + 0.89], 0.17, choose(r, moss))
    }
    if (s > 10) m.beam([x, h * 0.57, -s], [x + Math.sign(x) * 2, h + 0.5, -s - 2], 0.23, oak, 4)
    mushrooms(parent, m, r, x - 0.55, s - 0.84)
  }
  for (const x of [-14, -11, -4, 3, 9, 14]) mushrooms(parent, m, r, x, 1.35)
  for (const [x, s] of [[8, 15], [12, 15], [15, 5], [15, 9], [-3, 13.4], [3, 13.4], [-14.9, 5.4]]) lantern(parent, x, 2.23, -s, 0.96, true)
  // The lit tablet is just visible through gaps in the falling water.
  m.box(-10, 1.25, -17.34, 2.38, 2.5, 0.38, ink)
  m.beam([-10, 1.54, -17.18], [-10, 1.54, -17.02], 0.49, gold, 10)
  for (let j = 0; j < 10; j++) m.box(-10 + 0.72 * Math.sin(j * TAU / 10), 1.54 + 0.72 * Math.cos(j * TAU / 10), -17, 0.1, 0.29, 0.08, cream, -j * TAU / 10)
  m.mesh(parent)
  const light = group(parent, -10, 1.4, -16.78)
  glow(light, 0, 0, 0, 3.1)
  const falls = group(parent, -10, 0, -13.52)
  const strips = new Cut(), froth = new Cut()
  for (let j = 0; j < 18; j++) {
    const x = j * 0.24 - 2
    strips.box(x, 3.4, r() * 0.38, 0.19 + r() * 0.09, 6.8, 0.17, choose(r, ['#43acbf', '#72d6da', '#96eee1']), 0, r() * 0.06)
    froth.tube(x, 0, 0.32, 0.41, 0.12 + r() * 0.4, '#d6fff2', 6, 0.11)
  }
  const veil = strips.mesh(falls), spray = froth.mesh(falls)
  const drop = new Cut()
  drop.tube(0, 0, 0, 0.053, 0.28, '#a2f4ef', 5, 0.016)
  const drips = Array.from({ length: 28 }, () => drop.mesh(parent, r() * 14 - 7, 0, -12.7 + r() * 5, 'light'))
  let t = 0
  return (s, dt, x, reduce, hero, p) => {
    if (!reduce) t += dt
    turn(!!p && repaired(p), t, dt, reduce)
    veil.visible = !(Math.abs(x + 10) < 2.8 && s > 11.7)
    spray.scale.y = 1 + Math.sin(t * 14) * 0.32
    light.visible = !p?.flags['36starfall']
    drips.forEach((d, j) => {
      const phase = (t * 0.72 + j * 0.37) % 1
      d.position.y = 4.5 - phase ** 2 * 9
      d.visible = !reduce && d.position.y > 0
    })
  }
}
