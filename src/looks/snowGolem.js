import { Vector3 } from 'three'
import { Cut, TAU, clamp, gold, random } from '../paper.js'
import { tuning } from '../tuning.js'

const stone = '#344060', slate = '#536a8f', snow = '#edfbff', frost = '#abcbe9'
const blue = '#22dbff', deep = '#1467b8', red = '#df3532'
const stats = tuning.enemies.snowGolem

function ball(parent) {
  const m = new Cut()
  m.rings(0, 0, 0, [[-0.52, 0.14], [-0.28, 0.47], [0.11, 0.54], [0.4, 0.36], [0.51, 0.18]], 8,
    ['#74a1d7', frost, snow, '#ffffff'])
  for (const s of [-1, 1]) m.box(s * 0.23, s * 0.17, 0.43, 0.17, 0.18, 0.12, snow, 0.45)
  return m.mesh(parent, 0, 0, 0, 'light')
}

// A stone forearm reaches from each shoulder to its moving fist.
function arm(parent, d) {
  const m = new Cut(), hand = new Cut(), up = new Vector3(0, 1, 0)
  m.rings(0, 0, 0, [[0, 0.33], [0.38, 0.36], [0.51, 0.24], [0.68, 0.39], [1, 0.39]], 7,
    [slate, deep, stone, frost])
  m.tube(0, 0.7, 0, 0.405, 0.11, red, 8)
  m.tube(0, 0.79, 0, 0.41, 0.035, gold, 8)
  hand.rings(0, 0, 0, [[-0.5, 0.41], [-0.31, 0.58], [0.27, 0.61], [0.55, 0.36]], 7, [stone, slate, snow])
  for (let j = -1; j <= 1; j++)
    hand.box(d * 0.46, -0.08, j * 0.29, 0.34, 0.62, 0.26, j ? '#819bc1' : frost, d * 0.17)
  hand.box(-d * 0.21, 0.08, 0.42, 0.45, 0.4, 0.38, frost, 0.2)
  const shaft = m.mesh(parent), fist = hand.mesh(parent), axis = new Vector3()
  return (lift, drop, crush, toss, standing) => {
    // The arms unfold out of the mound rather than through the face of the cliff.
    shaft.visible = fist.visible = standing > 0.38
    if (!shaft.visible) return
    shaft.position.set(d * 0.98, 2.03 - 0.48 * drop, 0.04 + 0.31 * drop)
    const spread = 1.27 - 0.58 * toss - 0.58 * drop
    fist.position.set(d * spread, 0.9 + lift * 2.96 - 0.65 * drop, 0.52 + 0.55 * lift + drop * 1.05 + crush * 0.27)
    axis.subVectors(fist.position, shaft.position)
    shaft.scale.y = axis.length()
    shaft.quaternion.setFromUnitVectors(up, axis.normalize())
    fist.rotation.x = 0.44 - 2.2 * lift
  }
}

function build(root, shape, m) {
  const r = random(752), chest = new Cut(), face = new Cut(), light = new Cut(), mound = new Cut()
  // At rest only a few rocks and the dark slit under the snow are visible.
  mound.rings(0, 0, 0, [[-0.2, 1.64, 1.39], [0.32, 1.43, 1.17], [0.76, 0.88, 0.79], [0.89, 0.44]], 9, [frost, snow, snow])
  for (let i = 0; i < 7; i++) {
    const a = TAU * i / 7
    mound.rings(1.29 * Math.sin(a), 0, 1.09 * Math.cos(a), [[0, 0.42], [0.21, 0.34], [0.24 + r() * 0.24, 0.19]], 5, [slate, i % 2 ? snow : stone])
  }
  const cap = mound.mesh(shape)
  for (const d of [-1, 1]) {
    m.rings(0.56 * d, 0, 0, [[0, 0.54, 0.66], [0.39, 0.55, 0.6], [0.55, 0.39], [1.13, 0.46]], 7, [stone, frost, slate])
    chest.rings(d * 1.03, 2.01, 0, [[-0.4, 0.46], [0.04, 0.64], [0.26, 0.61], [0.45, 0.37]], 7, [stone, frost, snow])
    chest.beam([d * 1.25, 2.31, 0], [d * 1.68, 2.92, -0.08], 0.22, '#79cfee', 5, 0.01)
    chest.tube(d * 1.31, 1.54, 0.37, 0.01, 0.64, '#92dfff', 5, 0.105)
    // Inset cobalt eyes with a line of white reflected light.
    face.box(d * 0.285, 0, 0.6, 0.44, 0.36, 0.13, '#101e3b', d * 0.22)
    light.box(d * 0.285, 0, 0.687, 0.31, 0.215, 0.08, blue, d * 0.26)
    light.box(d * 0.285, 0, 0.74, 0.176, 0.124, 0.05, '#ddffff', d * 0.26)
    face.box(d * 0.32, 0.21, 0.61, 0.61, 0.15, 0.26, snow, d * 0.28)
  }
  chest.rings(0, 0, 0, [[0.68, 0.7], [1.22, 1.03, 0.75], [1.87, 1.21, 0.85], [2.34, 0.87, 0.73]], 9, [stone, frost, snow])
  // A faded red mountain cord, still knotted around its neck.
  chest.rings(0, 0, 0.12, [[2.08, 0.9], [2.19, 1.04], [2.44, 0.91]], 10, ['#ac1934', red])
  chest.box(0, 1.98, 1.04, 0.36, 0.36, 0.14, gold, Math.PI / 4)
  chest.box(0, 1.98, 1.13, 0.2, 0.2, 0.045, deep, Math.PI / 4)
  face.rings(0, 0, 0, [[-0.46, 0.41], [-0.2, 0.66], [0.32, 0.72], [0.45, 0.79], [0.65, 0.48]], 8, [stone, '#223353', frost, snow], 0.393)
  face.tube(-0.18, 0.6, 0, 0.31, 0.17, slate, 6, 0.21)
  const body = chest.mesh(shape), head = face.mesh(shape), eyes = light.mesh(head, 0, 0, 0, 'light')
  const arms = [-1, 1].map(d => arm(shape, d)), packed = ball(shape)
  const powder = Array.from({ length: 14 }, (_, i) => {
    const flake = new Cut(), w = r() * 0.16 + 0.08
    flake.box(0, 0, 0, w, w, w, snow, r() * 3)
    return { mesh: flake.mesh(shape, 0, 0, 0, 'light'), angle: i * 2.4, height: 1.2 + 2.1 * r() }
  })
  return (f, dt, t, reduce) => {
    const rise = f.rise ?? 0, u = clamp((rise - 0.28) / 0.72, 0, 1), standing = u * u * (3 - 2 * u)
    const wind = f.wind ? 1 - f.wind / stats.windup : 0
    const smash = f.move === 'smash', toss = f.move === 'throw'
    const drop = !f.wind && f.cd && f.move && !toss ? Math.min(1, f.cd * 4) : 0
    const lift = f.wind ? Math.min(1, wind * 4) * (toss ? 1 : Math.min(1, f.wind * 9)) : 0
    const shake = reduce ? 0 : Math.sin(t * 59) * (rise && rise < 0.7 ? 0.046 : f.flash ? 0.081 : 0)
    shape.rotation.y = -(f.facing || 1) * (0.55 + (1 - standing) * 0.26 - drop * 0.42)
    shape.position.set(shake, (standing - 1) * 2.36, 0)
    body.visible = standing > 0.19
    cap.position.y = -shape.position.y
    cap.scale.y = Math.max(0.01, 1 - standing)
    cap.visible = standing < 1
    body.position.y = -0.44 * drop + (reduce ? 0 : 0.035 * Math.sin(3 * t))
    body.position.z = drop * 0.33
    head.position.set(0, 2.79 + body.position.y, 0.54 + 0.47 * drop - 0.15 * lift)
    head.rotation.x = drop * 0.39 - lift * 0.16
    eyes.visible = rise > 0
    eyes.scale.y = clamp(rise * 6, 0.05, 1)
    for (const [i, move] of arms.entries()) {
      const active = f.move !== 'slam' || i === (f.facing > 0 ? 0 : 1)
      move(active ? lift : 0, active ? drop : 0, smash ? drop : 0, toss ? lift : 0, standing)
    }
    packed.visible = toss && !!f.wind
    packed.position.set(0, 1.08 + lift * 2.52, 1.49)
    packed.scale.setScalar(Math.max(0.01, Math.min(1, wind * 2.2)))
    for (const { mesh, angle, height } of powder) {
      mesh.visible = !reduce && u > 0 && u < 1
      if (!mesh.visible) continue
      const d = 0.54 + 2.3 * u
      mesh.position.set(d * Math.sin(angle), (0.48 + height * 4 * u) * (1 - u) - shape.position.y, d * Math.cos(angle))
      mesh.rotation.z = angle + u * 6
    }
  }
}

function effects(parent) {
  const shot = ball(parent), shards = new Cut(), mark = new Cut(), line = new Cut()
  for (let i = -2; i <= 2; i++) {
    const a = [i * 0.28, -0.26, 0]
    shards.beam(a, [a[0] + 0.22, 0.55 - Math.abs(i) * 0.17, 0], 0.23, i % 2 ? blue : snow, 5, 0.01)
  }
  for (let i = 0; i < 12; i++) {
    const at = a => [Math.sin(a) * 0.82, 0, Math.cos(a) * 0.82]
    mark.beam(at(i * TAU / 12), at((i + 1) * TAU / 12), 0.07, '#fa5235', 4)
  }
  for (const d of [-1, 1]) line.box(0.5, 0, 0.77 * d, 1, 0.048, 0.12, '#fc5727')
  for (let i = 1; i < 5; i++) line.triangle([i * 0.2, 0, 0], [i * 0.2 - 0.08, 0, 0.41], [i * 0.2 - 0.08, 0, -0.41], gold)
  const ring = mark.mesh(parent, 0, 0, 0, 'light'), lane = line.mesh(parent, 0, 0, 0, 'light')
  const wave = shards.mesh(parent, 0, 0, 0, 'light')
  // The ice buckles around both knuckles and holds until they pull free.
  const impact = new Cut()
  for (let i = 0; i < 13; i++) {
    const a = i * TAU / 13, x = Math.sin(a), z = Math.cos(a)
    impact.beam([x * 0.61, 0, z * 0.7], [x * 0.98, 0.23 + i % 3 * 0.14, z * 1.12], 0.19, i % 2 ? blue : snow, 4, 0.01)
    impact.beam([0, 0, 0], [x * 1.47, 0, z * 1.12], 0.061, deep, 4, 0.01)
  }
  const cracks = impact.mesh(parent, 0, 0, 0, 'light')
  return (f, { active, reduce }) => {
    const o = f.shot
    cracks.visible = !!(active && f.move === 'smash' && !f.wind && f.cd)
    if (cracks.visible) {
      cracks.position.set(f.x + f.facing * 1.71, f.y + 0.04, 0)
      cracks.scale.y = reduce ? 1 : Math.min(1, f.cd * 4) + 2 * Math.max(0, 1 - (stats.rest - f.cd) * 5)
    }
    shot.visible = !!(active && o?.ball)
    wave.visible = !!(active && o && !o.ball)
    ring.visible = !!(active && f.move === 'throw' && (f.wind || o))
    lane.visible = !!(active && f.wind && f.move !== 'throw')
    if (ring.visible) ring.position.set(f.aim, f.y + 0.1, 0)
    if (lane.visible) {
      lane.position.set(f.x, f.y + 0.1, 0)
      lane.scale.x = f.move === 'smash' ? f.facing * stats.range : f.ledge.x + f.facing * f.ledge.width / 2 - f.x
    }
    if (o) {
      const mesh = o.ball ? shot : wave
      mesh.position.set(o.x, o.y, 0)
      mesh.scale.x = f.facing
      if (!reduce && o.ball) mesh.rotation.z = -o.age * 7
    }
  }
}

export const snowGolem = { shadow: 3.7, warning: 'none', barHeight: () => 4.25, build, effects }
