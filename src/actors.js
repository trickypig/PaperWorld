import { Cut, group, gold, red, cream, ink, shadow, TAU, dispose } from './paper.js'
import { equipSword } from './sword.js'
import { dodgePose } from './dodge.js'
import { jog } from './gait.js'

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
