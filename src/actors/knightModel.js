import { Cut, group, gold, red, ink, shadow, TAU } from '../paper.js'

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

// One tail of the scarf, as a chain of short pieces that each bend from the last.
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

function coat(body) {
  const coat = new Cut()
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
}

function makeLegs(tumble) {
  const legs = []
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
  return legs
}

function makeArms(body) {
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
  return arms
}

// The knight's folded parts and the joints that move them. knight.js poses them.
export function knightModel(parent) {
  const root = group(parent),
    pivot = group(root),
    // Dodges flip and lean the whole knight without disturbing the direction they face.
    tumble = group(pivot),
    body = group(tumble)
  const shadePatch = shadow(root, 0, 0, 1.69, 1.18)
  const head = hood(body)
  coat(body)
  const legs = makeLegs(tumble)
  const arms = makeArms(body)
  const sword = group(arms[0].elbow, -0.1, -0.233, 0.185)
  const tails = [ribbon(body, 1, false), ribbon(body, 1, true)]
  return { root, pivot, tumble, body, head, legs, arms, sword, tails, shadePatch }
}
