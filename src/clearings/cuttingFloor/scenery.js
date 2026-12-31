import { Cut, TAU, choose, gold, group, random } from '../../paper.js'
import { mauve, parchment, rose, rubble, star, starlight } from '../oldQuarry/stone.js'
import { bell, clamp, foot, guard, height, lane } from './layout.js'
import { chargeWidth, sweep } from './shift.js'
import { foreman } from './foreman.js'
import { quarry, seed } from './quarry.js'

const danger = '#e62d19', light = '#ffeb78', clear = '#32e6af'

function circle(parent, color, dashed) {
  const m = new Cut()
  for (let j = 0; j < 64; j++) {
    if (dashed && j % 2) continue
    const pt = (i, d, h) => [Math.sin(i * TAU / 64) * d, h, Math.cos(i * TAU / 64) * d]
    m.quad(pt(j, 0.94, 0), pt(j + 1, 0.94, 0), pt(j + 1, 1, 0), pt(j, 1, 0), color)
    if (!dashed) m.triangle(pt(j, 0.96, 0), pt(j + 1, 0.96, 0), pt(j + 0.5, 0.97, j % 3 ? 0.19 : 0.31), light)
  }
  return m.mesh(parent, 0, 0.105, 0, 'light')
}

function signals(parent) {
  const warning = circle(parent, danger, true), wave = circle(parent, danger, false)
  const line = new Cut()
  for (const k of [-1, 1]) {
    line.box(k * chargeWidth, 0, 0.5, 0.14, 0.02, 1, danger)
    for (let j = 0; j < 7; j++) {
      const z = j / 7
      line.quad([0, 0, z + 0.082], [k * 0.8, 0, z + 0.04], [k * 0.8, 0, z + 0.016], [0, 0, z + 0.058], light)
    }
  }
  const path = line.mesh(parent, guard.x, 0.135, -guard.s, 'light')
  const stripes = new Cut()
  for (let i = -4; i <= 9; i++) for (const k of [-1, 1])
    stripes.box(i, 0.087, -lane + k * 0.44, 0.22, 0.025, 1.14, danger, 0, 0, k * 0.62)
  const track = stripes.mesh(parent, 0, 0, 0, 'light')
  const lock = new Cut()
  lock.box(0, 0, 0, 3.52, 0.29, 0.23, '#41304c')
  for (let i = -3; i <= 3; i++) lock.box(i * 0.48, 0, 0, 0.23, 0.31, 0.25, gold, 0.41)
  const block = lock.mesh(parent, bell.x, 0.73, -foot)
  const markers = new Cut()
  for (let j = 0; j < 5; j++) for (const k of [-1, 1])
    markers.box(k * 0.34, j * height / 5, -j * 0.84, 0.86, 0.09, 0.22, clear, k * -0.38, 0, -k * 0.51)
  const stairs = markers.mesh(parent, bell.x, 0.44, -foot, 'light')
  const chime = [0, 1, 2].map(() => circle(parent, light, true))
  const dizzy = group(parent)
  const glints = Array.from({ length: 5 }, () => {
    const m = new Cut()
    star(m, 0, 0, 0, 0.32, light, { up: true })
    const o = m.mesh(dizzy, 0, 0, 0, 'light')
    o.rotation.x = -0.65
    return o
  })
  return (f, reduce) => {
    const { phase, x, s, time, u } = f
    warning.visible = phase === 'lift' || phase === 'wind' || phase === 'sweep'
    warning.position.set(x, 0.11, -s)
    const size = phase === 'lift' ? 2 + 1.5 * (1 - u) : sweep
    warning.scale.set(size, 1, size)
    wave.visible = phase === 'wave'
    wave.position.set(x, 0.11, -s)
    wave.scale.set(f.radius || 1, 1, f.radius || 1)
    track.visible = phase === 'pull' || phase === 'roll'
    path.visible = !!f.goal && ['aim', 'brace', 'charge'].includes(phase)
    if (path.visible) {
      path.rotation.y = f.angle
      path.scale.z = f.goal.length
    }
    block.visible = f.cleared === 3 && !['stuck', 'ending', 'rest'].includes(phase)
    stairs.visible = dizzy.visible = phase === 'stuck'
    dizzy.position.set(x + 1.6 * Math.sin(f.angle), 4.92, -s + 1.6 * Math.cos(f.angle))
    glints.forEach((o, j) => {
      const a = j * TAU / 5 + (reduce ? 0 : time * 3)
      o.position.set(1.38 * Math.sin(a), 0, 1.38 * Math.cos(a))
    })
    for (const [i, o] of chime.entries()) {
      const wave = ((4 - f.ring) * 1.4 - i * 0.23) % 1
      o.visible = f.ring > 0 && wave > 0 && wave < 0.86
      o.position.set(bell.x, height + 1.6 + wave * 1.5, -bell.s)
      o.rotation.x = 0.48
      const r = 1.2 + wave * (reduce ? 0.9 : 2.7)
      o.scale.set(r, 1, r)
    }
  }
}

function fragments(parent, r) {
  const pieces = Array.from({ length: 42 }, (_, i) => {
    const m = new Cut()
    const a = TAU * r(), d = 1.3 + r() * 3.3
    if (i % 3) rubble(m, r, 0, 0, 0, 0.07 + r() * 0.27, [rose, mauve, parchment])
    else m.box(0, 0, 0, 0.21, 0.32, 0.05, choose(r, [gold, starlight]))
    return { object: m.mesh(parent), x: Math.cos(a) * d, z: Math.sin(a) * d, up: r() * 4 + 2.5 }
  })
  return (f, reduce) => {
    const pile = f.phase === 'break', t = 1 - f.dust
    for (const { object, x, z, up } of pieces) {
      object.visible = !reduce && f.dust > 0
      if (!object.visible) continue
      object.position.set((pile ? bell.x : f.x) + x * t, Math.max(0.14, (pile ? 1.5 : 0) + up * t - 9 * t ** 2), -(pile ? lane : f.s) + z * t)
      object.rotation.set(t * up, 0, t * 8)
      object.scale.setScalar(clamp(f.dust * 3))
    }
  }
}

export function floorScenery(parent) {
  const r = random(seed)
  const { draw: yard } = quarry(parent, r), pose = foreman(parent), warn = signals(parent), scatter = fragments(parent, r)
  return (_, dt, x, reduce, hero, p) => {
    const f = hero.shift
    yard(f, reduce)
    pose(f, dt, reduce, p)
    warn(f, reduce)
    scatter(f, reduce)
  }
}
