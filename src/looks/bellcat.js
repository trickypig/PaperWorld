import { MathUtils, Vector3 } from 'three'
import { Cut, cream, glow, gold, group, ink } from '../paper.js'
import { boneLength, legAngles, pawStep, stride } from '../gait.js'
import { tuning } from '../tuning.js'
import { facePath, swoosh } from './shared.js'

const fur = '#393058', fold = '#605080', white = '#fff1cd', cord = '#ed3040'
const arc = f => f.pounce ? 4 * f.pounce.t * (1 - f.pounce.t) : 0
const height = f => 1.7 * arc(f)

function mask(parent) {
  const head = group(parent, 0, 0.4, 0.48), m = new Cut(), eyes = new Cut()
  m.rings(0, 0, 0, [
    [-0.34, 0.3, 0.31], [-0.1, 0.61, 0.47], [0.23, 0.55, 0.42], [0.41, 0.31, 0.28],
  ], 8, [cream, fur, fold], Math.PI / 8)
  for (const side of [-1, 1]) {
    const p = (x, y, z) => [x * side, y, z]
    const tip = p(0.57, 0.84, -0.09), base = p(0.13, 0.31, 0.23)
    const outer = p(0.59, 0.04, 0.07), back = p(0.37, 0.19, -0.32)
    m.triangle(tip, outer, base, fur)
    m.triangle(tip, outer, back, ink)
    m.triangle(tip, back, base, fold)
    m.triangle(p(0.52, 0.66, 0.026), p(0.51, 0.21, 0.14), p(0.27, 0.31, 0.226), cord)
    // Narrow pupils and the curled-up corners of the eyes catch the lantern light.
    eyes.blade(p(0.072, 0.021, 0.46), p(0.445, 0.17, 0.32), 0.11, '#ffda59', p(0, -0.032, 0.038))
    eyes.blade(p(0.238, -0.027, 0.493), p(0.238, 0.168, 0.46), 0.027, ink)
    m.blade(p(0.16, -0.21, 0.41), p(0.68, -0.015, 0.14), 0.115, white)
    for (const y of [-0.18, -0.09])
      m.beam(p(0.31, -0.13, 0.41), p(0.8, y, 0.34), 0.014, cream, 4, 0.004)
    m.blade(p(0.06, -0.15, 0.455), p(0.23, -0.19, 0.41), 0.08, white)
  }
  m.triangle([-0.085, -0.085, 0.475], [0.085, -0.085, 0.475], [0, -0.164, 0.48], '#ff8078')
  m.blade([0, 0.096, 0.447], [0, 0.45, 0.25], 0.112, cord, [0, 0, 0.07])
  eyes.blade([0, 0.17, 0.49], [0, 0.36, 0.38], 0.049, gold)
  m.mesh(head)
  eyes.mesh(head, 0, 0, 0, 'light')
  return head
}

// Each fold has three positions, at rest, spread wide and striking in front.
const folds = [
  [[0.37, 0.12, -0.44], [0.54, 0.12, -0.21], [0.61, 0.08, 0.44]],
  [[0.74, 0.54, -0.58], [1.12, 0.32, -0.17], [0.86, 0.14, 1.12]],
  [[0.89, 1.03, -0.46], [1.64, 0.52, 0.05], [0.72, 0.2, 1.78]],
  [[1.08, 1.19, -0.23], [2, 0.65, 0.31], [0.32, 0.29, 2.25]],
]
const up = new Vector3(0, 1, 0), base = new Vector3()

function lanternTail(parent, side) {
  const tail = group(parent, 0, 0.12, -0.39)
  const segments = folds.map((poses, i) => {
    const m = new Cut(), radius = 0.132 - i * 0.014
    m.tube(0, -0.035, 0, radius, 1.07, i % 2 ? fold : fur, 6, radius - 0.014)
    if (i === 2) m.tube(0, 0.54, 0, 0.12, 0.13, gold, 7)
    const [rest, spread, hit] = poses.map(([x, y, z]) => new Vector3(side * x, y, z))
    const tip = new Vector3(), mesh = m.mesh(tail)
    function bend(open, close) {
      tip.lerpVectors(rest, spread, open).lerp(hit, close)
      // Bow the tip out around the cat's head as the two lanterns meet.
      tip.x += side * (i + 1) * 0.71 * close * (1 - close)
      return tip
    }
    return { bend, mesh }
  })
  const lamp = group(tail), ribs = new Cut(), paper = new Cut()
  paper.rings(0, 0, 0, [[-0.23, 0.12], [-0.12, 0.2], [0.12, 0.2], [0.23, 0.12]], 8,
    ['#ff872e', '#ffdd65', '#ffae43'])
  for (const y of [-0.256, 0.205]) ribs.tube(0, y, 0, 0.15, 0.052, ink, 8)
  for (const y of [-0.1, 0.08]) ribs.tube(0, y, 0, 0.204, 0.018, '#c75225', 8)
  ribs.tube(0, -0.46, 0, 0.08, 0.21, cord, 7, 0.024)
  ribs.mesh(lamp)
  paper.mesh(lamp, 0, 0, 0, 'light')
  glow(lamp, 0, 0, 0, 1.8)
  // Trace the exact path of the last fold with a short gold streak.
  const ribbon = new Cut(), steps = 20, end = segments.at(-1)
  let previous
  for (let i = 0; i <= steps; i++) {
    const { x, y, z } = end.bend(1, i / steps)
    const w = 0.12 * i / steps
    const edge = [[x, y - w, z], [x, y + w, z]]
    if (previous) ribbon.quad(previous[0], previous[1], edge[1], edge[0], gold)
    previous = edge
  }
  const trail = ribbon.mesh(tail, 0, 0, 0, swoosh, false)
  const direction = new Vector3()
  function swing(open, close, streak) {
    let from = base
    for (const { bend, mesh } of segments) {
      const to = bend(open, close)
      mesh.position.copy(from)
      mesh.scale.y = direction.subVectors(to, from).length()
      mesh.quaternion.setFromUnitVectors(up, direction.normalize())
      from = to
    }
    lamp.position.copy(from)
    trail.visible = streak && close > 0
    if (trail.visible) trail.geometry.setDrawRange(0, Math.round(steps * close) * 6)
  }
  return { side, tail, lamp, swing }
}

function build(root, body, m) {
  // The back drops between the paws before a leap. The lanterns stay upright.
  const head = mask(body), tails = [-1, 1].map(s => lanternTail(body, s))
  m.rings(0, 0, 0, [[-0.23, 0.28, 0.45], [0.04, 0.44, 0.64], [0.32, 0.3, 0.46]], 8, [fur, fold])
  m.tube(0, 0.03, 0.37, 0.45, 0.15, cord, 9, 0.42)
  const bell = new Cut()
  bell.rings(0, -0.038, 0.81, [[-0.155, 0.084], [-0.04, 0.16], [0.086, 0.13], [0.14, 0.05]], 8, [gold, gold, cream])
  bell.box(0, -0.116, 0.951, 0.028, 0.09, 0.025, ink)
  bell.mesh(body, 0, 0, 0, 'light')
  const legs = []
  for (const side of [-1, 1]) for (const end of [-1, 1]) {
    const upper = new Cut(), lower = new Cut(), paw = new Cut()
    upper.tube(0, -boneLength, 0, 0.095, boneLength + 0.07, fur, 6, 0.164)
    lower.tube(0, -boneLength, 0, 0.078, boneLength + 0.06, ink, 6, 0.104)
    lower.tube(0, -0.26, 0, 0.094, 0.054, cord, 6)
    paw.rings(0, 0, 0, [[-0.084, 0.12, 0.16], [0, 0.144, 0.18], [0.08, 0.1]], 6, white)
    const hip = upper.mesh(root, side * 0.29, 0, end * 0.36)
    legs.push({ hip, knee: lower.mesh(hip, 0, -boneLength), foot: paw.mesh(root, side * 0.29), side, end })
  }
  return (f, dt, t, reduce) => {
    const stats = tuning.enemies.bellcat
    const leap = arc(f), wind = f.wind > 0 && !f.sweeping ? 1 - f.wind / stats.windup : 0
    const rest = Math.max(0, (f.cd ?? 0) / stats.cooldown)
    // The tips meet on the damage frame, then recoil during the opening.
    const progress = 1 - f.wind / stats.sweep.windup, age = f.swipeAge ?? Infinity
    const open = f.sweeping ? MathUtils.smoothstep(progress, 0, 0.58) : 1 - MathUtils.smoothstep(age, 0.18, 0.5)
    const close = f.sweeping ? MathUtils.smoothstep(progress, 0.58, 1) : 1 - MathUtils.smoothstep(age, 0.08, 0.36)
    const crouch = Math.max(wind, rest ** 3)
    const sway = reduce ? 0 : Math.sin(t * 3 + f.x)
    const lift = height(f), walk = reduce || f.pounce || f.wind > 0 || rest ? 0 : 1
    body.position.y = lift + 0.69 - 0.245 * crouch + 0.016 * sway
    body.position.z = 0.23 * close
    body.rotation.z = f.flash > 0 && !reduce ? 0.22 : 0
    head.rotation.x = -0.21 + wind * 0.36 + rest * 0.35
    for (const { side, tail, lamp, swing } of tails) {
      swing(open, close, !reduce && (f.sweeping || age < 0.09))
      tail.rotation.x = -0.69 * leap + 0.09 * sway * side * (1 - open)
      tail.rotation.z = side * (0.19 * wind - 0.34 * rest) + 0.09 * sway * (1 - open)
      lamp.quaternion.copy(tail.quaternion).invert()
      lamp.scale.setScalar(1 + 0.51 * (f.pounce ? 1 - f.pounce.t : wind + open))
    }
    for (const { hip, knee, foot, side, end } of legs) {
      const phase = (f.walked / stride + (side === end ? 0.5 : 0)) % 1
      const step = pawStep(phase)
      const reach = step.reach * walk + end * leap * 0.48
      foot.position.y = lift + 0.09 + step.lift * walk + leap * 0.27
      foot.position.z = hip.position.z + reach
      hip.position.y = body.position.y
      const angles = legAngles(hip.position.y - foot.position.y, reach, end > 0)
      hip.rotation.x = angles.shoulder
      knee.rotation.x = angles.knee
    }
  }
}

export const bellcat = {
  build, shadow: 2.1,
  barHeight: f => 2.48 + height(f),
  face: (f, p) => facePath(f.pounce?.dir, f, p),
  lingers: f => !!f.pounce,
  placeWarning(f, ring) {
    if (f.sweeping) {
      const scale = tuning.enemies.bellcat.sweep.range / f.range
      ring.scale.set(scale, scale, 1)
      return true
    }
    if (!f.pounce) return false
    ring.scale.set(1, 1, 1)
    ring.position.set(f.pounce.x, f.pounce.y + 0.1, -f.pounce.s)
    return true
  },
}
