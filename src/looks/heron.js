import { CatmullRomCurve3, Vector3 } from 'three'
import { Cut, shade, TAU, clamp } from '../paper.js'
import { heronStride, heronStrike, pawStep, legAngles } from '../gait.js'

const black = '#171526', slate = '#39364c', ivory = '#ffebc4', gilt = '#ffc353'
const sides = [-1, 1]

// Fold a flight feather along its shaft. The narrow strip follows the cut edge,
// and the gold leaves sit on the two sloping faces of the same fold.
function feather(paper, base, tip, width, color, trim, leaves = false) {
  const start = new Vector3(...base)
  const shaft = new Vector3(...tip).sub(start)
  const cross = new Vector3(-shaft.y, shaft.x, 0).normalize().multiplyScalar(width)
  function point(t, across, rise = 0) {
    const span = Math.min(t / 0.32, (1 - t) / 0.68)
    const p = start.clone().addScaledVector(shaft, t).addScaledVector(cross, (across + 0.36) * span)
    p.z += width * 0.32 * span * (1 - Math.abs(across)) + rise
    return p.toArray()
  }
  for (const side of sides) {
    const rim = trim && side === 1 ? 0.8 : 1
    const edge = point(0.32, side * rim)
    const ridge = point(0.32, 0)
    paper.quad(edge, tip, ridge, base, side === 1 ? color : shade(color, 0.6))
    if (rim < 1) paper.quad(point(0.32, 1), tip, edge, base, trim)
  }
  if (!leaves) return
  const foil = '#ffd065'
  paper.beam(point(0.19, 0, 0.01), point(0.32, 0, 0.01), 0.017, foil, 4)
  paper.beam(point(0.32, 0, 0.01), point(0.78, 0, 0.01), 0.017, foil, 4, 0.006)
  for (const side of sides) {
    for (const t of [0.32, 0.44, 0.56]) {
      paper.quad(point(t, 0, 0.015), point(t + 0.045, side * 0.5, 0.015),
        point(t + 0.11, side * 0.69, 0.015), point(t + 0.068, side * 0.21, 0.015), foil)
    }
  }
  paper.blade(point(0.68, 0, 0.02), point(0.83, 0, 0.02), 0.053, foil)
}

function wing(body, side) {
  const arm = new Cut(), fan = new Cut()
  arm.blade([0, -0.28, 0], [1.32, 1.54, 0], 0.53, black, [0.18, 0, 0])
  for (let i = 0; i < 4; i++) {
    const x = i * 0.26
    feather(arm, [x, x * 1.29, 0.1], [1.18 + x, -0.66 + x * 0.75, -0.5], 0.33,
      i === 2 ? '#cb1635' : slate, i % 2 ? ivory : null)
  }
  // Long primaries under a second, shorter row of pointed coverts.
  const tips = [
    [0.62, -2.78], [1.14, -2.93], [1.68, -2.97], [2.18, -2.83],
    [2.58, -2.48], [2.88, -2.01], [3.08, -1.53], [3.25, -0.98],
  ]
  for (const [i, [x, y]] of tips.entries()) {
    const leaf = i === 2 || i === 6
    const color = [slate, '#f32545', '#302c42', slate, '#ff2747', black, '#322f47', slate][i]
    const layer = leaf ? 0.18 : 0
    feather(fan, [-0.36 + i * 0.065, -0.36 + i * 0.065, i * 0.035 + layer],
      [x, y, -1.09 - x * 0.16 + i * 0.07 + layer], leaf ? 0.49 : 0.43, color,
      [0, 3, 7].includes(i) ? ivory : null, leaf)
  }
  for (let i = 0; i < 6; i++) {
    feather(fan, [-0.21, -0.08, 0.32 + 0.03 * i], [0.19 + i * 0.39, -1.81 + i * 0.34, 0.02],
      0.26, i % 2 ? slate : '#262336', i === 0 || i === 5 ? ivory : null)
  }
  for (let i = 0; i < 4; i++) {
    arm.blade([0.12, -0.06, 0.18], [1.18 + i * 0.11, 1.79 - i * 0.31, 0.48], 0.19,
      i ? slate : ivory, [-0.16, 0.12, 0.16])
  }
  const shoulder = arm.mesh(body, side * 0.45, 0.16, -0.14)
  shoulder.scale.x = side
  const wrist = fan.mesh(shoulder, 1.17, 1.36, 0)
  return { side, shoulder, wrist }
}

function crownedHead(body) {
  const head = new Cut(), eyes = new Cut()
  head.rings(0, 0, 0, [
    [-0.29, 0.16, 0.29], [-0.13, 0.32, 0.52], [0.12, 0.35, 0.55],
    [0.26, 0.27, 0.37], [0.34, 0.13, 0.17],
  ], 8, [ivory, black, '#292538', black])
  const tip = [0, -0.24, 1.92]
  for (const s of sides) {
    const edge = [s * 0.19, -0.105, 0.37]
    head.triangle([0, 0.12, 0.39], edge, tip, s > 0 ? gilt : '#e4952d')
    head.triangle([0, -0.23, 0.32], edge, tip, '#c57222')
    head.triangle(edge, [s * 0.18, -0.14, 0.37], tip, black)
    head.triangle([0, 0.12, 0.39], [s * 0.06, 0.054, 0.4], tip, ivory)
    const normal = [s, 0, 0.6]
    head.blade([0.14 * s, -0.19, 0.49], [0.56 * s, 0.14, -0.94], 0.145, ivory, [s * 0.042, -0.12, 0], normal)
    for (let j = 0; j < 4; j++) {
      head.blade([0.25 * s, -0.12, 0.18], [s * (0.72 - j * 0.08), 0.02 + j * 0.17, -0.91 - j * 0.14],
        0.112, j === 2 ? ivory : black, [s * 0.08, 0.03, 0], normal)
    }
    head.blade([s * 0.05, 0.04, 0.62], [s * 0.44, 0.21, -0.21], 0.15, black, [s * 0.056, 0, 0], normal)
    eyes.quad([s * 0.095, 0.11, 0.61], [s * 0.285, 0.125, 0.492],
      [s * 0.409, 0.22, 0.2], [s * 0.24, 0.214, 0.463], '#fffaac')
  }
  const crown = new Cut()
  crown.tube(0, 0, 0, 0.344, 0.12, gilt, 10, 0.38)
  crown.tube(0, 0, 0, 0.362, 0.038, ivory, 10)
  const rim = (i, r, y) => [r * Math.sin(i * TAU / 10), y, r * Math.cos(i * TAU / 10)]
  for (let i = 0; i < 10; i++) {
    const peak = rim(i, 0.49, i % 2 ? 0.36 : 0.61)
    const ridge = rim(i, 0.42, 0.1)
    for (const s of sides) {
      crown.triangle(rim(i + s * 0.55, 0.38, 0.08), ridge, peak, s > 0 ? '#ffde7a' : gilt)
    }
    if (!(i % 2)) crown.quad(rim(i, 0.43, 0.09), rim(i - 0.19, 0.44, 0.17),
      rim(i, 0.46, 0.28), rim(i + 0.19, 0.44, 0.17), black)
  }
  const skull = head.mesh(body)
  eyes.mesh(skull, 0, 0, 0, 'light')
  crown.mesh(skull, 0, 0.25, -0.04).rotation.x = -0.36
  return skull
}

// Overlapping collars follow the bend between the breast and the skull.
// Each carries its own swept feather so the hackles turn with the curve.
function neck(body) {
  const curve = new CatmullRomCurve3(Array.from({ length: 5 }, () => new Vector3()))
  const collars = []
  for (let i = 0; i < 10; i++) {
    const m = new Cut(), radius = i > 7 ? 0.155 : 0.22 + 0.124 * Math.max(0, 1 - i / 4)
    m.tube(0, -0.09, 0, radius, 0.44, i % 2 ? '#242033' : black, 8, radius * 0.94)
    if (i < 8) {
      for (const s of sides) {
        const tip = [s * (radius + 0.165), -0.28, -0.15]
        m.blade([0, 0.29, 0], tip, 0.124, slate, [s * 0.09, 0, 0.095])
        if (i % 2 === 0) m.blade([s * radius, 0.24, 0.09], tip, 0.055, ivory)
      }
    }
    collars.push(m.mesh(body))
  }
  const up = new Vector3(0, 1, 0), segment = new Vector3()
  return (head, coil, lunge) => {
    const [base, throat, bend, arch, end] = curve.points
    base.set(0, -0.05, 0.45)
    throat.set(0.36, 0.34 - 0.32 * lunge, 0.89)
    bend.set(0.61 - 0.24 * lunge, 1.02 + 0.36 * coil - 0.24 * lunge, 0.72 - 0.25 * coil)
    arch.set(-0.08, 1.23 + 0.53 * coil - 0.37 * lunge, 0.43 + head.position.z * 0.38)
    end.copy(head.position)
    end.z -= 0.19
    for (const [i, joint] of collars.entries()) {
      curve.getPoint(i / collars.length, joint.position)
      curve.getPoint((i + 1) / collars.length, segment).sub(joint.position)
      joint.scale.y = (segment.length() + 0.075) / 0.35
      joint.quaternion.setFromUnitVectors(up, segment.normalize())
    }
  }
}

function leg(root, side) {
  const upper = new Cut(), lower = new Cut(), foot = new Cut()
  const length = 0.92
  upper.tube(0, -length, 0, 0.072, length, '#b77632', 6, 0.115)
  lower.tube(0, -length, 0, 0.055, length, gilt, 6, 0.084)
  lower.tube(0, -0.08, 0, 0.113, 0.14, '#e3973c', 5)
  lower.blade([0, -0.08, 0.1], [0, -0.85, 0.059], 0.056, ivory)
  for (const i of [-1, 0, 1]) {
    const knuckle = [i * 0.22, 0.025, i ? 0.35 : 0.45]
    foot.beam([0, 0, 0], knuckle, 0.069, gilt, 5, 0.05)
    foot.beam(knuckle, [i * 0.29, -0.09, knuckle[2] + 0.17], 0.06, '#a46734', 5, 0.002)
  }
  foot.beam([0, 0, 0], [0, -0.07, -0.24], 0.064, gilt, 5, 0.006)
  const hip = upper.mesh(root, 0.42 * side), hock = lower.mesh(hip, 0, -length)
  const toes = foot.mesh(hock, 0, -length)
  return (height, phase, weight) => {
    const step = pawStep((phase + (side > 0 ? 0.5 : 0)) % 1, heronStride, 0.38)
    const lift = weight * step.lift
    const reach = weight * step.reach + (1 - weight) * side * 0.26
    const { shoulder, knee } = legAngles(height - 0.1 - lift, reach, true, length)
    hip.position.y = height
    hip.rotation.x = shoulder
    hock.rotation.x = knee
    toes.rotation.x = -shoulder - knee + lift * 0.8
  }
}

function build(root, body, breast) {
  breast.rings(0, 0, 0, [
    [-0.58, 0.29, 0.42], [-0.24, 0.68, 0.82], [0.21, 0.78, 0.97],
    [0.51, 0.52, 0.65], [0.57, 0.19, 0.24],
  ], 9, [black, '#242132', slate, black])
  for (const s of sides) {
    for (let i = 0; i < 5; i++) {
      const x = i * 0.16
      breast.blade([s * x, 0.24, 0.84 - x * x], [s * (0.22 + x * 1.24), -0.87 + x * 0.53, 0.52 - x],
        0.19, i % 2 ? slate : ivory, [0, 0, 0.2])
      breast.blade([s * x, 0.39, 0.72 - x * x], [s * (0.28 + x * 1.24), -0.7 + x * 0.53, 0.65 - x],
        0.22, i % 2 ? black : '#302d42', [0, 0, 0.28])
      breast.blade([0, 0.36, 0], [s * x * 1.25, -0.72, -2.23 + x],
        0.25, i === 3 ? ivory : slate, [0, 0.29, 0], [0, 1, 0])
    }
  }
  const wings = sides.map((s) => wing(body, s))
  const legs = sides.map((s) => leg(root, s))
  const head = crownedHead(body), bendNeck = neck(body)
  let last = 0, weight = 0
  return ({ walked, wind, swipeAge, flash, strikeReach = 2 }, dt, time, reduced) => {
    const { coil, lunge } = heronStrike(wind > 0 ? -wind : swipeAge ?? 1)
    const motion = reduced ? 0 : 1
    const breath = Math.sin(time * 2.4) * motion
    const phase = walked / heronStride
    weight += ((walked > last ? 1 : 0) - weight) * (1 - Math.exp(-dt * 22))
    last = walked
    const step = weight * Math.sin(phase * TAU) * motion
    const bob = step * step * 0.11
    const flinch = clamp(flash / 0.13, 0, 1) * motion
    body.position.set(0, 1.91 + bob + breath * 0.04 - 0.19 * coil - 0.32 * lunge, 0.15 * lunge)
    body.rotation.set(0.08 * lunge - 0.04 * coil, 0.07 * step, 0.06 * step + 0.12 * flinch)
    for (const stepLeg of legs) stepLeg(body.position.y - 0.34, phase, weight)
    const reach = Math.max(1.96, strikeReach)
    head.position.set(-0.96 + 0.61 * coil + 0.29 * lunge, 0.17 + 1.24 * coil + 0.47 * lunge - bob * 0.6,
      1.77 - 1.06 * coil + (reach - 3.04) * lunge - 0.12 * flinch + step * 0.085)
    head.rotation.set(0.4 - 0.2 * coil + 0.22 * lunge + breath * 0.024,
      -0.59 + 1.11 * lunge + 0.42 * coil, 0, 'YXZ')
    bendNeck(head, coil, lunge)
    for (const { side, shoulder, wrist } of wings) {
      shoulder.rotation.z = side * (0.042 * breath + 0.21 * coil - 0.12 * lunge - 0.04 * side * step)
      shoulder.rotation.y = side * (0.1 + 0.24 * coil - 0.64 * lunge)
      wrist.rotation.x = 0.12 + 0.29 * lunge
      wrist.rotation.z = 0.05 * breath + 0.18 * coil - 0.06 * lunge - bob * 0.65
    }
  }
}

export const heron = { shadow: 3, tall: true, build }
