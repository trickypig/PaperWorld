import { Cut, TAU, cream, gold, ink } from '../paper.js'
import { tuning } from '../tuning.js'

const slates = ['#5d6888', '#717c9c', '#4f5a7a', '#8490ac'], edge = '#c3cbdc'
const flesh = '#ee9c98', blush = '#f6b9ad', soft = '#fbd3c2', joint = '#c9716f'

// Everything behind the slates is as soft as a pin cushion.
function body(m) {
  m.rings(0, 0, -0.12, [[0.2, 0.44, 0.52], [0.42, 0.62, 0.72], [0.74, 0.6, 0.66], [0.98, 0.36, 0.4], [1.04, 0.1, 0.12]], 11, [joint, flesh, blush, soft])
  // A round tail end, creased like a pillow, with a curl on top.
  m.rings(0, 0, -0.72, [[0.2, 0.26, 0.2], [0.42, 0.46, 0.36], [0.7, 0.4, 0.32], [0.86, 0.16, 0.14]], 10, [joint, blush, soft])
  for (const y of [0.4, 0.56, 0.71]) m.box(0, y, -1.02 + Math.abs(y - 0.56) * 0.5, 0.52, 0.025, 0.06, joint)
  for (let j = 0; j < 7; j++) {
    const at = i => [0, 0.92 + 0.1 * Math.sin(i * 0.8), -0.86 - 0.1 * Math.cos(i * 0.8) - i * 0.008]
    m.beam(at(j), at(j + 1), 0.045, flesh, 5)
  }
}

// Roof slates laid from its brow to the ground, each row over the one below.
function shield(parent) {
  const m = new Cut(), rows = 5
  for (let k = rows - 1; k >= 0; k--) {
    const a = 1.42 - k / (rows - 1) * 1.3, y = 0.1 + 1.03 * Math.sin(a), z = 0.16 + 0.78 * Math.cos(a)
    const n = k % 2 ? 4 : 3, wide = 1.5 / n
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * wide, lift = 0.012 * ((i * 7 + k * 3) % 4)
      m.box(x, y + lift, z + lift, wide - 0.03, 0.42, 0.07, slates[(i * 5 + k * 3) % 4], 0, -a + 0.2)
      // The torn lower edge catches the light.
      m.box(x, y - 0.2 * Math.cos(a - 0.2) + lift, z + 0.2 * Math.sin(a - 0.2) + lift + 0.02, wide - 0.03, 0.05, 0.08, edge, 0, -a + 0.2)
    }
  }
  const mesh = m.mesh(parent)
  mesh.name = 'shield'
  return mesh
}

function claw(parent, side) {
  const m = new Cut()
  m.beam([0, 0, 0], [side * 0.1, -0.06, 0.42], 0.1, joint, 6, 0.13)
  m.rings(side * 0.12, -0.05, 0.62, [[-0.2, 0.13, 0.18], [0.02, 0.24, 0.32], [0.24, 0.15, 0.2]], 7, [slates[2], slates[1], edge])
  // Two blunt fingers, warm on the inside so that they show when they open.
  for (const jaw of [-1, 1]) {
    m.beam([side * 0.12, jaw * 0.13 - 0.03, 0.8], [side * 0.12, jaw * 0.21 - 0.03, 1.12], 0.12, slates[1], 5, 0.07)
    m.beam([side * 0.12, jaw * 0.07 - 0.03, 0.82], [side * 0.12, jaw * 0.13 - 0.03, 1.1], 0.07, '#e5533d', 4, 0.03)
  }
  const mesh = m.mesh(parent, side * 0.66, 0.62, 0.3)
  mesh.name = 'claw'
  return mesh
}

function build(root, shape, m) {
  body(m)
  const front = shield(shape), claws = [-1, 1].map(side => claw(shape, side))
  // Eyes on stalks, looking over the top.
  const peep = new Cut()
  for (const side of [-1, 1]) {
    peep.beam([side * 0.2, 0, 0], [side * 0.24, 0.3, 0.06], 0.05, blush, 5)
    peep.rings(side * 0.24, 0.36, 0.08, [[-0.1, 0.06], [0, 0.12], [0.1, 0.06]], 7, cream)
    peep.box(side * 0.24, 0.36, 0.19, 0.08, 0.11, 0.04, ink)
    peep.box(side * 0.33, 0.36, 0.1, 0.04, 0.11, 0.08, ink)
  }
  const eyes = peep.mesh(shape, 0, 1, 0.12)
  const legs = []
  for (const side of [-1, 1]) for (let j = 0; j < 3; j++) {
    const limb = new Cut(), z = (j - 1) * 0.3
    limb.beam([0, 0, 0], [side * 0.3, 0.12, z * 0.5], 0.08, flesh, 5)
    limb.beam([side * 0.3, 0.12, z * 0.5], [side * 0.42, -0.36, z], 0.08, slates[2], 5, 0.02)
    legs.push(limb.mesh(shape, side * 0.42, 0.36, z - 0.12))
  }
  const ring = new Cut()
  for (let j = 0; j < 5; j++) {
    const a = j * TAU / 5
    ring.blade([0.6 * Math.sin(a), 0, 0.6 * Math.cos(a)], [0.6 * Math.sin(a), 0.3, 0.6 * Math.cos(a)], 0.12, gold)
  }
  const stars = ring.mesh(root, 0, 0.45, 0, 'light')
  let raised = 0
  return (f, dt, t, reduce) => {
    const flat = f.flat > 0, turning = f.turn > 0, warning = f.wind > 0
    const ready = warning ? 1 - f.wind / tuning.enemies.slateCrab.windup : 0
    const shoving = Math.max(0, 1 - (f.swipeAge ?? 1) / 0.3), goal = warning ? 1 : turning ? 0.55 : 0
    // The claws are up at once in a warning, whatever the motion setting.
    raised = reduce ? goal : raised + (goal - raised) * (1 - Math.exp(-dt * (warning ? 22 : 12)))
    for (const [i, mesh] of claws.entries()) {
      mesh.rotation.x = -1.75 * raised * (1 - shoving) + 0.1 * shoving
      mesh.rotation.y = (i ? 1 : -1) * 0.3 * raised
      mesh.position.z = 0.3 + 0.42 * shoving
      mesh.position.y = 0.62 + 0.2 * raised
    }
    const phase = (f.walked ?? 0) * 5.5
    legs.forEach((leg, j) => {
      const a = phase + (j % 2) * Math.PI
      leg.rotation.y = reduce ? 0 : Math.sin(a) * 0.35
      leg.position.y = 0.36 + (reduce ? 0 : Math.max(0, Math.cos(a)) * 0.08 * Math.min(1, phase))
    })
    // A sword only makes the slates rattle.
    const rattle = f.parry !== undefined && t - f.parry < 0.22 && !reduce ? Math.sin(t * 90) * 0.045 : 0
    front.position.set(rattle, 0, 0)
    eyes.position.y = 1 + (f.awake || warning || turning ? 0 : -0.16)
    const breath = reduce ? 0 : Math.sin(t * 2.2) * 0.018
    shape.scale.set(1 + (flat ? 0.35 : 0), flat ? 0.13 : 1 + breath, 1 + (flat ? 0.35 : 0))
    shape.position.y = 0.1 * raised + (reduce ? 0 : ready * 0.03 * Math.sin(t * 40))
    shape.rotation.x = f.flash > 0 ? 0.24 : -0.1 * raised + 0.16 * shoving
    stars.visible = flat
    stars.rotation.y = reduce ? 0 : t * 4
  }
}

export const slateCrab = { shadow: 2.1, warning: 'none', barHeight: () => 1.95, build }
