import { DoubleSide, MeshBasicMaterial } from 'three'
import { Cut, group, gold, red, cream, ink, shade, shadow, TAU, dispose } from './paper.js'
import { equipSword } from './sword.js'
import { spider } from './spider.js'
import { bat } from './bat.js'
import { chargeWindup } from './battle.js'
import { dodgePose } from './dodge.js'
import { stride, boneLength, pawStep, legAngles, pawSwipe, jog } from './gait.js'

function hood(parent) {
  const hood = group(parent, 0, 1.16, 0),
    h = new Cut(),
    eyes = new Cut()
  const rim = [],
    inside = [],
    fold = []
  for (let i = 0; i < 10; i++) {
    const a = (i * TAU) / 10,
      x = Math.sin(a),
      y = Math.cos(a)
    rim.push([x * 0.46, 0.39 + y * 0.46, 0.398 + y * 0.13])
    inside.push([x * 0.414, 0.385 + y * 0.406, 0.394 + y * 0.126])
    fold.push([x * 0.525, 0.405 + y * 0.51, -0.098 + y * 0.02])
  }
  const tip = [0, 1.03, -0.87]
  for (let i = 0; i < 10; i++) {
    const j = (i + 1) % 10
    h.quad(rim[i], rim[j], fold[j], fold[i], i < 3 || i >= 7 ? '#e22533' : '#ae102a')
    h.triangle(fold[i], fold[j], tip, i < 2 || i >= 8 ? '#d11a31' : '#97122b')
    h.quad(inside[i], inside[j], rim[j], rim[i], '#ff5031')
    h.triangle(inside[i], inside[j], [0, 0.4, 0.27], '#160e1c')
  }
  for (const s of [-1, 1]) {
    eyes.rings(
      0.16 * s,
      0.25,
      0.394,
      [
        [0, 0.012],
        [0.044, 0.034, 0.019],
        [0.16, 0.032, 0.016],
        [0.209, 0.004],
      ],
      6,
      '#fff19c',
    )
    const badge = new Cut()
    badge.sprig(0, 0, 0, 0.33)
    const emblem = badge.mesh(hood, 0.494 * s, 0.32, -0.01)
    emblem.rotation.set(0, s * 1.49, 0.13 * s)
  }
  h.mesh(hood)
  eyes.mesh(hood, 0, 0, 0, 'light')
  return hood
}
function ribbon(parent, s, lower) {
  let base = group(parent, 0, 1.22, -0.24)
  base.rotation.y = s * 1.1
  const pieces = []
  for (let i = 0; i < 8; i++) {
    const r = new Cut(),
      w = 0.092 + i * 0.006,
      length = lower ? 0.218 : 0.26
    const v = i === 7 ? 0.095 : 0
    const a = [0, w, 0],
      b = [0, w, -length],
      c = [0, -w, -length],
      d = [0, -w, 0],
      e = [0.03, 0, -length + v],
      f = [0.03, 0, 0]
    r.quad(a, b, e, f, '#e32234')
    r.quad(f, e, c, d, red)
    r.quad(a, [0, w - 0.013, 0], [0, w - 0.013, -length], b, '#ff6844')
    if (i === 5 || i === 6)
      for (const j of [-1, 1]) {
        r.blade([-0.012, 0, -0.01], [-0.012, 0.093 * j, -length + 0.01], 0.026, gold, [0, 0, 0], [-1, 0, 0])
        r.blade([0.043, 0, -0.01], [0.043, 0.093 * j, -length + 0.01], 0.026, gold, [0, 0, 0], [1, 0, 0])
      }
    const piece = r.mesh(base)
    pieces.push(piece)
    base = group(piece, 0, 0, -length)
  }
  return pieces
}
export function knight(parent) {
  const root = group(parent),
    pivot = group(root),
    // Dodges flip and lean the whole knight without disturbing the direction they face.
    tumble = group(pivot),
    body = group(tumble),
    coat = new Cut(),
    legs = []
  shadow(root, 0, 0, 1.69, 1.18)
  const head = hood(body)
  coat.rings(
    0,
    0,
    0,
    [
      [0.46, 0.55, 0.4, 0, -0.07],
      [0.51, 0.542, 0.397, 0, -0.065],
      [0.8, 0.31, 0.28],
      [1.13, 0.385, 0.289],
      [1.3, 0.265, 0.265],
    ],
    10,
    ['#df9436', '#323041', '#252534', '#343344'],
  )
  // A dark lining shows under the gold hem when the knight rolls.
  coat.rings(0, 0, 0, [[0.45, 0.46, 0.32, 0, -0.07], [0.47, 0.46, 0.32, 0, -0.07]], 10, '#252534')
  for (let i = 0; i < 10; i++) {
    const a = (i * TAU) / 10
    const part = new Cut()
    part.blade([0, 0.54, 0.402], [0, 0.64, 0.339], 0.035, gold)
    part.mesh(body, 0, 0, -0.064).rotation.y = a + 0.29
  }
  coat.rings(
    0,
    0,
    0,
    [
      [0.761, 0.37, 0.33],
      [0.865, 0.34, 0.317],
    ],
    10,
    '#803c29',
  )
  coat.box(0, 0.814, 0.328, 0.165, 0.138, 0.055, gold)
  coat.box(0, 0.814, 0.36, 0.11, 0.073, 0.02, '#462020')
  coat.rings(
    0,
    0,
    0,
    [
      [1.09, 0.36, 0.351],
      [1.16, 0.46, 0.4],
      [1.235, 0.392, 0.388],
      [1.29, 0.439, 0.38],
      [1.345, 0.351, 0.34],
    ],
    10,
    ['#a50e25', '#ce1327', '#f32a2d', '#bc1426'],
  )
  coat.blade([0, 0.943, 0.34], [0, 1.18, 0.412], 0.088, gold)
  coat.mesh(body)
  for (const side of [-1, 1]) {
    const thigh = new Cut(),
      boot = new Cut(),
      leg = group(tumble, side * 0.203, 0.61, 0),
      knee = group(leg, 0, -0.24, 0)
    thigh.tube(0, -0.29, 0, 0.138, 0.28, ink, 7, 0.152)
    thigh.mesh(leg)
    boot.tube(0, -0.55, 0, 0.114, 0.33, ink, 7, 0.134)
    boot.rings(
      0,
      0,
      0,
      [
        [-0.61, 0.155, 0.238, 0, 0.056],
        [-0.566, 0.157, 0.235, 0, 0.06],
        [-0.465, 0.146, 0.2, 0, 0.045],
        [-0.41, 0.129, 0.135],
        [-0.297, 0.154, 0.149],
        [-0.265, 0.17, 0.15],
      ],
      8,
      ['#2d1720', '#663324', '#7f4125', '#763223', '#aa562f'],
    )
    boot.tube(0, -0.39, 0, 0.145, 0.034, '#ed953a', 8)
    boot.mesh(knee, 0, 0.24, 0)
    legs.push({ leg, knee })
  }
  const arms = []
  for (const s of [-1, 1]) {
    const arm = group(body, s * 0.32, 1.11, 0),
      elbow = group(arm, s * 0.08, -0.167, 0.075),
      upper = new Cut(),
      m = new Cut()
    upper.beam([0, 0, 0], [s * 0.092, -0.193, 0.087], 0.134, '#353143', 7, 0.124)
    upper.mesh(arm)
    m.beam([s * 0.068, -0.142, 0.064], [s * 0.15, -0.314, 0.142], 0.128, '#353143', 7, 0.118)
    m.beam([s * 0.12, -0.27, 0.12], [s * 0.156, -0.32, 0.16], 0.143, gold)
    m.beam([s * 0.156, -0.32, 0.16], [s * 0.19, -0.394, 0.259], 0.105, '#61302a')
    m.tube(s * 0.19, -0.513, 0.259, 0.115, 0.165, '#743728', 7, 0.109)
    m.mesh(elbow, s * -0.08, 0.167, -0.075)
    arms.push({ arm, elbow })
  }
  const [swordArm, offArm] = arms
  const sword = group(swordArm.elbow, -0.1, -0.233, 0.185)
  let blade,
    upgraded,
    carry = 0,
    lastTime = 0
  const tails = [ribbon(body, 1, false), ribbon(body, 1, true)]
  const waist = 0.6,
    middle = 0.8
  function applyDodge(pose, attack) {
    const w = pose.weight
    const mix = (vector, axis, value) => (vector[axis] += (value - vector[axis]) * w)
    mix(body.rotation, 'x', pose.bend)
    if (!attack) mix(body.rotation, 'y', 0)
    // Fold at the waist rather than at the boots.
    body.position.y += (waist * (1 - Math.cos(pose.bend)) - pose.drop) * w
    body.position.z = -waist * Math.sin(pose.bend) * w
    mix(head.rotation, 'x', pose.head)
    // Fold the hood's long point down so the knight turns over as a compact bundle.
    head.scale.set(1, 1 - 0.3 * pose.tuck, 1 - 0.4 * pose.tuck)
    legs.forEach(({ leg, knee }, i) => {
      mix(leg.rotation, 'x', pose.hips[i])
      mix(leg.rotation, 'z', pose.splay[i])
      mix(leg.position, 'y', 0.61 - pose.drop)
      mix(knee.rotation, 'x', pose.knees[i])
    })
    if (!attack) {
      arms.forEach(({ arm, elbow }, i) => {
        mix(arm.rotation, 'x', pose.arm)
        mix(arm.rotation, 'z', (i ? 1 : -1) * pose.spread)
        mix(elbow.rotation, 'x', pose.elbow)
      })
      // Lift the point clear of the ground in a crouch.
      mix(sword.rotation, 'x', 1.4 - pose.elbow)
      // Hold the blade out to the side so it clears the ground as the knight turns over.
      sword.rotation.z += (1.45 - sword.rotation.z) * pose.tuck
    }
    tumble.rotation.set(pose.spin, 0, pose.lean * w)
    tumble.position.y = middle * (1 - Math.cos(pose.spin)) + pose.lift
    tumble.position.z = -middle * Math.sin(pose.spin)
    // Let the scarf stream behind instead of whipping around with the body.
    for (const tail of tails) tail[0].parent.rotation.x = -pose.spin
  }
  return {
    root,
    pivot,
    equip(damage) {
      if (blade) dispose(blade)
      blade = equipSword(sword, damage)
      upgraded = damage > 1
    },
    animate(t, pace, running, attack, dodge, move, side, reduce) {
      for (let i = 0; i < 2; i++) {
        const { leg, knee } = legs[i]
        const step = jog(pace + i * Math.PI)
        leg.rotation.x = step.hip * running
        leg.position.y = 0.61 + step.lift * running
        knee.rotation.x = step.knee * running
        tails[i].forEach((piece, j) => {
          piece.rotation.x =
            (j === 0 ? (i ? -0.44 : 0.08) : 0) +
            0.15 * Math.sin(t * 4 - j * 0.87 + i * 0.75) +
            0.023 * running
          piece.rotation.y = (j === 0 ? -0.51 * running : 0.055 * Math.sin(t * 2 + j)) + (i ? 0.04 : 0)
        })
      }
      body.position.y = Math.sin(t * 3) * 0.018 + Math.abs(Math.sin(pace)) * 0.064 * running
      const right = jog(pace),
        left = jog(pace + Math.PI)
      const twist = 0.1 * Math.sin(pace) * running
      const idle = 0.03 * Math.sin(t * 2) * (1 - running)
      // Keep the hood facing the road while the shoulders turn with the arms.
      head.rotation.y = attack ? 0 : -twist
      head.rotation.x = Math.cos(t * 2) * 0.038 - 0.04 * running
      body.rotation.x = running * 0.13
      body.rotation.y = attack ? Math.sin(attack * Math.PI * 1.4) * 0.8 : twist
      offArm.arm.rotation.x = left.shoulder * 0.62 * running + idle
      offArm.elbow.rotation.x = -0.25 * (1 - running) + (left.elbow - 0.15) * running - idle
      // Attacks straighten the elbow so the blade keeps its full sweep.
      const bend = attack ? 0 : -0.2 * (1 - running) + right.elbow * 0.7 * running
      swordArm.arm.rotation.x = attack
        ? -1.16 * Math.sin(attack * Math.PI)
        : right.shoulder * (upgraded ? 0.22 : 0.39) * running - idle
      swordArm.arm.rotation.y = attack ? (attack - 0.53) * 4.3 : 0
      swordArm.elbow.rotation.x = bend
      // Hold the blade up while running. Drop it at once to strike, then ease it back up.
      const dt = Math.max(0, Math.min(0.05, t - lastTime))
      lastTime = t
      carry = attack ? 0 : carry + (running - carry) * (1 - Math.exp(-dt * 12))
      const rest = upgraded ? 1.79 : 2.02
      // Cancel the elbow's pitch so the blade stays steady.
      sword.rotation.x = (attack ? 2.16 : rest + (0.85 - rest) * carry) - bend
      // Turn the tip in across the body while running.
      const tilt = upgraded ? 0.68 : 0.32
      sword.rotation.z = attack ? 0 : tilt + (-0.3 - tilt) * carry
      tumble.rotation.set(0, 0, 0)
      tumble.position.set(0, 0, 0)
      body.position.z = 0
      head.scale.setScalar(1)
      for (const { leg } of legs) leg.rotation.z = 0
      for (const { arm } of arms) arm.rotation.z = 0
      for (const tail of tails) tail[0].parent.rotation.x = 0
      if (dodge) applyDodge(dodgePose(move, side, dodge, reduce), attack)
    },
  }
}

export function badger(parent, color) {
  const root = group(parent),
    b = new Cut(),
    stripe = '#332531',
    white = '#ffebc5'
  for (const s of [-1, 1]) {
    b.tube(0.2 * s, 0, 0, 0.159, 0.35, stripe, 7)
    b.beam([0.33 * s, 0.88, 0], [0.53 * s, 0.51, 0.13], 0.155, color, 7, 0.118)
    b.beam([0.53 * s, 0.51, 0.13], [0.53 * s, 0.41, 0.18], 0.111, stripe)
    b.beam([0.32 * s, 1.4, -0.08], [0.32 * s, 1.4, 0.014], 0.15, white, 8)
    b.beam([0.32 * s, 1.4, 0.012], [0.32 * s, 1.4, 0.034], 0.103, stripe, 8)
  }
  b.rings(
    0,
    0,
    0,
    [
      [0.18, 0.48, 0.35],
      [0.41, 0.51, 0.36],
      [0.87, 0.418, 0.324],
      [1.07, 0.21, 0.22],
    ],
    10,
    color,
  )
  b.rings(
    0,
    0,
    0,
    [
      [0.26, 0.35, 0.366],
      [0.84, 0.26, 0.349],
      [1, 0.222, 0.3],
    ],
    10,
    '#783724',
  )
  b.sprig(0, 0.46, 0.382, 0.28)
  b.rings(
    0,
    0,
    0,
    [
      [0.88, 0.19, 0.2],
      [1.1, 0.495, 0.395],
      [1.41, 0.35, 0.268],
      [1.5, 0.25, 0.168],
    ],
    10,
    stripe,
  )
  for (const s of [-1, 1]) {
    b.blade([0, 1, 0.555], [s * 0.487, 1.22, 0.115], 0.164, white, [0, -0.07, 0.06])
    b.blade([s * 0.062, 1.04, 0.53], [s * 0.36, 1.418, 0.145], 0.102, '#130f1b', [0, 0, 0.059])
    b.beam([s * 0.224, 1.228, 0.36], [s * 0.224, 1.228, 0.429], 0.031, cream, 6)
  }
  b.blade([0, 1, 0.56], [0, 1.495, 0.148], 0.135, white, [0, 0.025, 0.095])
  b.tube(0, 0.973, 0.536, 0.079, 0.092, ink, 6, 0.098)
  b.mesh(root)
  shadow(root, 0, 0, 1.7, 1.3)
  return root
}
function heron(root, m) {
  const dark = '#211d36'
  for (const s of [-1, 1]) {
    m.beam([s * 0.29, 1.63, 0], [s * 0.324, 0.75, -0.29], 0.079, gold, 6, 0.055)
    m.beam([s * 0.324, 0.75, -0.29], [s * 0.44, 0.09, 0.18], 0.061, gold, 6, 0.042)
    for (const j of [-1, 0, 1])
      m.beam([s * 0.44, 0.09, 0.18], [s * 0.44 + j * 0.21, 0.04, 0.65], 0.062, gold, 5, 0.008)
    const wing = new Cut()
    for (let j = 0; j < 10; j++) {
      const a = [s * 0.1 * j, 0.06 * j, 0],
        b = [s * (1.08 + j * 0.206), -0.84 + 0.3 * j, -0.83]
      wing.blade(a, b, 0.32, j === 3 ? red : j % 2 ? dark : '#39354f', [0.35 * s, 0.38, 0])
      wing.blade([b[0] - 0.49 * s, b[1] + 0.04, b[2] + 0.22], b, 0.081, j % 3 ? cream : gold)
    }
    for (let j = 0; j < 5; j++)
      wing.blade([0, 0, 0.1], [s * (1.4 + j * 0.28), 0.14 + j * 0.39, -0.36], 0.26, '#161529', [
        0.14 * s,
        0.36,
        0.12,
      ])
    const w = wing.mesh(root, s * 0.45, 1.85, 0)
    w.name = 'wing' + s
  }
  m.rings(
    0,
    0,
    0,
    [
      [1.22, 0.25, 0.45],
      [1.91, 0.8, 0.86],
      [2.29, 0.38, 0.55],
      [2.92, 0.21, 0.24, 0, -0.32],
      [3.49, 0.27, 0.31],
      [3.59, 0.32, 0.37, 0, 0.6],
      [3.27, 0.28, 0.36, 0, 1.17],
    ],
    9,
    dark,
  )
  m.beam([0, 3.27, 1.1], [0, 2.27, 2.69], 0.235, gold, 5, 0.005)
  m.tube(0, 3.53, 1.08, 0.345, 0.13, gold, 8)
  for (let j = 0; j < 8; j++) {
    const a = (TAU * j) / 8
    m.tube(0.33 * Math.sin(a), 3.6, 1.08 + 0.33 * Math.cos(a), 0.112, j % 2 ? 0.32 : 0.499, gold, 4, 0.001)
  }
  for (const s of [-1, 1]) {
    m.blade([0.12 * s, 3.19, 1.45], [s * 0.47, 3.37, 1.05], 0.069, cream)
    for (let j = 0; j < 4; j++)
      m.blade(
        [s * 0.17, 3.07, 1.2],
        [s * (0.55 + j * 0.17), 3.37 + 0.14 * j, 0.51],
        0.115,
        j % 2 ? cream : dark,
      )
  }
}
// Keep the brief slash marks readable when the hero overlaps the attacking paw.
const slashMaterial = new MeshBasicMaterial({
  vertexColors: true,
  side: DoubleSide,
  transparent: true,
  depthWrite: false,
  depthTest: false,
})
function swipeClaws(parent) {
  const claws = new Cut(),
    streaks = new Cut()
  for (const n of [-1, 0, 1]) {
    const x = n * 0.067,
      tip = 0.36 - Math.abs(n) * 0.055
    claws.beam([x, 0, 0.09], [x * 1.6, -0.04, tip], 0.042, cream, 4, 0.002)
    const edge = (t, side) => {
      const width = side * 0.03 * Math.sin(t * Math.PI)
      return [
        t * (1.04 - Math.abs(n) * 0.12),
        0.63 * t + n * 0.12 + width,
        0.29 - 0.52 * t * t + n * 0.095 + width,
      ]
    }
    for (let j = 0; j < 8; j++) {
      const a = j / 8,
        b = (j + 1) / 8
      streaks.quad(edge(a, -1), edge(a, 1), edge(b, 1), edge(b, -1), n ? gold : cream)
    }
  }
  return {
    claws: claws.mesh(parent, 0, 0, 0, 'light'),
    streaks: streaks.mesh(parent, 0, 0, 0, slashMaterial, false),
  }
}

function brambleBoar(m) {
  const wine = '#72152f', dark = '#3c1730'
  m.rings(0, 0, -0.09, [
    [0.35, 0.32, 0.54], [0.66, 0.55, 0.8], [1.04, 0.5, 0.72], [1.25, 0.24, 0.44, 0, 0.14],
  ], 8, [dark, wine, '#962039'])
  // A ridge of overlapping folded thorns rises toward the shoulders.
  for (let i = 0; i < 6; i++) {
    const z = 0.51 - i * 0.2, y = 1.62 - i * 0.085
    for (const side of [-1, 1]) {
      m.blade([0, 0.82, z], [side * 0.23, y, z - 0.42], 0.23, i % 2 ? '#ad2034' : dark,
        [side * 0.09, 0, 0], [side, 0, 0])
    }
  }
  m.rings(0, 0, 0.51, [
    [0.4, 0.24, 0.28], [0.72, 0.5, 0.47], [1, 0.42, 0.33], [1.22, 0.24, 0.22, 0, -0.1],
  ], 8, [dark, wine, '#ae2838'])
  m.beam([0, 0.78, 0.72], [0, 0.62, 1.14], 0.32, dark, 8, 0.2)
  m.beam([0, 0.62, 1.1], [0, 0.62, 1.23], 0.2, '#da5860', 8, 0.21)
  for (const s of [-1, 1]) {
    m.beam([s * 0.082, 0.62, 1.23], [s * 0.082, 0.62, 1.25], 0.049, ink, 5)
    m.blade([s * 0.28, 0.86, 0.49], [s * 0.66, 1.36, 0.26], 0.19, dark)
    m.blade([s * 0.16, 0.85, 0.96], [s * 0.41, 0.97, 0.74], 0.054, cream)
    m.blade([s * 0.09, 0.91, 0.97], [s * 0.52, 1.16, 0.46], 0.097, dark)
    m.beam([s * 0.21, 0.51, 0.91], [s * 0.51, 0.59, 1.13], 0.125, gold, 6, 0.107)
    m.beam([s * 0.51, 0.59, 1.13], [s * 0.63, 0.78, 1.16], 0.11, gold, 6, 0.074)
    m.beam([s * 0.63, 0.78, 1.16], [s * 0.61, 1.04, 1.12], 0.075, cream, 6, 0.003)
  }
}

function walkingBeast(root, body, main, trim, boar = false) {
  const legs = []
  for (const side of [-1, 1]) {
    for (const front of [true, false]) {
      const direction = front ? 1 : -1
      const x = side * (front ? 0.31 : 0.28)
      const thigh = new Cut(),
        shin = new Cut(),
        foot = new Cut()
      thigh.tube(0, -boneLength - 0.03, 0, 0.094, boneLength + 0.125, main, 5, 0.15)
      shin.tube(0, -boneLength, 0, 0.067, boneLength + 0.048, shade(main, 0.77), 5, 0.097)
      shin.tube(0, -boneLength + 0.052, 0, 0.081, 0.032, trim, 5, 0.084)
      foot.rings(
        0,
        0,
        0,
        [
          [-0.085, 0.103, 0.144, 0, 0.043],
          [-0.024, 0.113, 0.152, 0, 0.041],
          [0.05, 0.076, 0.09],
        ],
        6,
        [shade(main, 0.55), main],
      )
      const upper = thigh.mesh(root, x, 0, direction * 0.39)
      upper.rotation.order = 'YXZ'
      const lower = shin.mesh(upper, 0, -boneLength, 0)
      const paw = foot.mesh(root, x)
      legs.push({ upper, lower, paw, front, direction, side, offset: side === direction ? 0 : 0.5 })
    }
  }
  const plume = new Cut()
  plume.blade([0, 0, 0], [0, 0.753, -0.85], 0.226, trim, [0, 0.02, 0], [1, 0, 0])
  const tail = plume.mesh(body, 0, 0.47, -0.42)
  if (boar) tail.scale.setScalar(0.56)
  const { claws, streaks } = swipeClaws(root)
  let lastDistance = 0,
    weight = 0
  return (enemy, dt, t, reducedMotion) => {
    const { walked: distance, swipeSide = 0, wind, swipeAge } = enemy
    const swipe = pawSwipe(!boar && wind > 0 ? -wind : (swipeAge ?? Infinity))
    const charge = enemy.charge
    const ready = charge && wind > 0 ? 1 - wind / chargeWindup : 0
    const scrape = reducedMotion ? 0 : ready * TAU * 2
    const thrust = swipe.amount * swipe.sweep
    claws.visible = swipe.amount > 0
    streaks.visible = !reducedMotion && swipe.trail > 0
    const phase = (distance / (stride * root.scale.x)) % 1
    const angle = phase * TAU
    // Blend into pursuit and settle onto all four paws during windups and stuns.
    weight = distance > lastDistance ? Math.min(1, weight + dt * 12) : Math.max(0, weight - dt * 8)
    lastDistance = distance
    const sway = reducedMotion ? 0 : weight
    const idle = reducedMotion ? 0 : Math.sin(t * 3) * (1 - weight)
    const bob = -0.038 * Math.cos(2 * angle) * sway + 0.014 * idle
    body.rotation.x = 0.038 * Math.sin(2 * angle) * sway + 0.018 * idle - 0.25 * swipe.amount + 0.34 * thrust
    body.rotation.y = swipeSide * (0.22 * swipe.amount - 0.52 * thrust)
    body.rotation.z =
      enemy.flash > 0 ? 0.31 : 0.065 * Math.sin(angle) * sway + swipeSide * 0.12 * swipe.amount
    if (charge) {
      body.rotation.x += charge.rest ? 0.12 : wind > 0 ? ready * 0.28 : 0.22
      if (charge.rest && !reducedMotion) body.rotation.z += Math.sin(charge.rest * 8) * 0.1
    }
    // Pivot around the chest so leaning into an attack doesn't pull the body off the legs.
    body.position.set(0, -0.65, 0).applyEuler(body.rotation)
    body.position.y += 0.65 + bob
    body.position.z += 0.15 * thrust
    tail.rotation.y = 0.32 * Math.cos(angle) * sway + 0.11 * idle
    tail.rotation.x = 0.12 * Math.sin(2 * angle) * sway
    for (const { upper, lower, paw, front, direction, side, offset } of legs) {
      const step = pawStep((phase + offset) % 1)
      const hip = upper.position
      hip.y = 0.61 + bob + 0.018 * side * Math.sin(angle) * sway
      const striking = front && side === swipeSide
      const blend = striking ? swipe.amount : 0
      const yaw = side * swipe.yaw * blend
      const pawing = front && side === 1 && ready > 0
      const reach = pawing ? 0.08 - 0.26 * Math.sin(scrape)
        : (direction * 0.1 + step.reach * weight) * (1 - blend) + swipe.radius * blend
      hip.z = direction * 0.39 + (striking ? 0.21 * thrust : 0)
      paw.position.set(
        hip.x + Math.sin(yaw) * reach,
        0.12 + (pawing ? 0.13 * (1 - Math.cos(scrape)) : step.lift * weight * (1 - blend) + swipe.lift * blend),
        hip.z + Math.cos(yaw) * reach,
      )
      paw.rotation.y = yaw * 0.5
      paw.scale.setScalar(1 + 0.32 * blend)
      // Turn the joint plane with the paw so the elbow stays attached through the arc.
      const pose = legAngles(hip.y - paw.position.y, reach, front)
      upper.rotation.y = yaw
      upper.rotation.x = pose.shoulder
      lower.rotation.x = pose.knee
      if (striking && blend > 0) {
        claws.position.copy(paw.position)
        claws.rotation.y = paw.rotation.y
        claws.scale.setScalar(blend)
        streaks.position.copy(paw.position)
        streaks.scale.set(side * swipe.trail, swipe.trail, 1)
      }
    }
  }
}

export function beast(parent, type) {
  const root = group(parent),
    shape = group(root),
    m = new Cut()
  const boss = type === 'stag' || type === 'heron',
    stone = type === 'stone' || type === 'stag'
  const main = stone ? '#655d67' : '#28223a',
    trim = stone ? gold : '#e52244'
  let walk
  if (type === 'heron') heron(shape, m)
  else if (type === 'bat') walk = bat(shape, m)
  else if (type === 'spider') walk = spider(root, shape, m)
  else if (type === 'boar') {
    brambleBoar(m)
    walk = walkingBeast(root, shape, '#451228', gold, true)
  }
  else if (type === 'moth') {
    m.rings(
      0,
      0,
      0,
      [
        [0.61, 0.03],
        [1, 0.19],
        [1.2, 0.07],
      ],
      6,
      '#4b212f',
    )
    for (const s of [-1, 1]) {
      const b = new Cut()
      b.blade([0, 0, 0], [s * 0.99, 0.59, -0.24], 0.32, '#5b2459')
      b.blade([0, 0, 0.02], [s * 0.74, -0.53, 0], 0.23, red)
      b.blade([s * 0.37, 0.15, 0.13], [s * 0.77, 0.43, 0], 0.099, cream)
      b.mesh(shape, 0, 1, 0).name = 'wing' + s
      m.tube(0.086 * s, 1.02, 0.154, 0.036, 0.11, gold)
    }
  } else {
    m.rings(
      0,
      0,
      0,
      [
        [0.37, 0.256, 0.467],
        [0.725, 0.466, 0.674],
        [1, 0.23, 0.492],
      ],
      7,
      main,
    )
    walk = walkingBeast(root, shape, main, trim)
    m.beam([0, 0.76, 0.36], [0, 0.94, 0.78], 0.26, main, 6, 0.18)
    for (const s of [-1, 1]) {
      m.blade([0, 0.65, 1.07], [s * 0.48, 1.46, 0.36], 0.225, main, [0, 0.058, 0.157])
      m.blade([0.09 * s, 0.824, 1.018], [0.316 * s, 0.991, 0.873], 0.049, '#ff7735')
      m.blade([0.04 * s, 0.655, 1.066], [0.62 * s, 0.8, 0.54], 0.114, trim)
      if (stone) {
        m.beam([0.29 * s, 1, 0.549], [s * 0.736, 1.919, 0.254], 0.075, gold, 5, 0.011)
        for (let j = 0; j < 3; j++)
          m.beam(
            [(0.44 + j * 0.073) * s, 1.32 + j * 0.14, 0.408],
            [s * (0.83 + j * 0.12), 1.506 + j * 0.227, 0.4],
            0.049,
            gold,
            4,
            0.001,
          )
      }
    }
  }
  m.mesh(shape)
  root.scale.setScalar(type === 'stag' ? 2.05 : type === 'stone' ? 1.22 : type === 'boar' ? 1.12 : 1)
  shadow(root, 0, 0, type === 'heron' ? 3 : 1.6)
  return {
    root,
    shape,
    boss,
    walk,
    wings: [-1, 1].map((s) => shape.getObjectByName('wing' + s)).filter(Boolean),
  }
}
