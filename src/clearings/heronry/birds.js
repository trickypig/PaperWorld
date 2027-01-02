import { Cut, TAU, choose, cream, group } from '../../paper.js'
import { heron, husk, inkwell, pulp } from '../reeds/plants.js'

// The family. Folded like the king, and he would rather you didn't mention it.
const slate = '#5f7683', pale = '#a9bac0', shin = '#b58845'
export const sitting = ['tucked', 'stir', 'watch', 'flap', 'calm']

// A length of neck, hinged at its foot, that can stretch.
function length(parent, y, from, to, tall, color) {
  const joint = group(parent, 0, y, 0), m = new Cut()
  m.tube(0, -0.05, 0, from, tall + 0.1, color, 8, to)
  for (const s of [-1, 1]) m.blade([s * to * 0.7, tall, from * 0.5], [s * from * 0.9, 0, from * 1.1], 0.05, s > 0 ? inkwell : slate, [0, 0, 0.02])
  joint.userData.skin = m.mesh(joint)
  return joint
}

function wing(parent, side, r) {
  const g = group(parent, side * 0.2, 0.26, 0.1), m = new Cut()
  for (let j = 0; j < 9; j++) {
    const a = -0.5 + j * 0.2, long = 1.75 - Math.abs(j - 3) * 0.1
    m.blade([side * 0.1, 0, 0.05 - j * 0.03], [side * long * Math.cos(a), long * Math.sin(a) * 0.9, -0.2 - j * 0.05], 0.2, j > 5 ? pale : choose(r, [slate, '#4d626e', heron]), [0, 0, 0.1])
  }
  for (let j = 0; j < 6; j++) m.blade([side * 0.05, 0.05, 0.1], [side * (0.95 - j * 0.08), -0.35 + j * 0.24, 0.02], 0.15, j % 2 ? heron : pale, [0, 0, 0.1])
  m.mesh(g)
  return g
}

// How she holds herself: how low, her lean, two joints of neck, her head, how far the neck stretches, and her crest.
const poses = {
  tucked: [0, 0.12, -0.75, 2.1, -1.2, 0.72, 0],
  stir: [0, 0.05, -0.55, 1.15, -0.5, 0.9, 0.55],
  watch: [0.02, -0.05, 0.02, 0.14, -0.02, 1.2, 1],
  flap: [0.06, 0.26, 0.3, 0.4, -0.5, 1.15, 1],
  calm: [-0.92, 0.02, -0.7, 1.9, -1.1, 0.75, 0.1],
}

// A grown heron, 2.5 m tall when she's looking. Returns (mood, dt, t, reduce, face) => {}, where `face` is the way
// she looks, in the same terms as an enemy's angle.
export function greyHeron(parent, x, y, z, r, size = 1) {
  const g = group(parent, x, y, z), trunk = group(g, 0, 1.12, 0), m = new Cut()
  g.name = 'greyHeron'
  g.scale.setScalar(size)
  m.rings(0, 0, 0, [[-0.3, 0.1, 0.22, 0, -0.06], [-0.12, 0.27, 0.46], [0.16, 0.29, 0.5], [0.4, 0.14, 0.24, 0, 0.1]], 10, [pulp, pale, heron])
  for (let j = 0; j < 7; j++) m.blade([(j - 3) * 0.05, 0.16, -0.3], [(j - 3) * 0.1, -0.24 - (j % 2) * 0.06, -0.95], 0.1, j % 2 ? slate : heron, [0, 0.05, 0], [0, 1, 0])
  // Her wings when they're folded.
  for (const s of [-1, 1]) for (let j = 0; j < 6; j++)
    m.blade([s * (0.24 - j * 0.02), 0.3 - j * 0.03, 0.26 - j * 0.06], [s * (0.26 - j * 0.03), -0.1 - j * 0.035, -0.5 - j * 0.07], 0.14, [pale, heron, slate][j % 3], [s * 0.1, 0.03, 0], [s, 0.2, 0])
  for (const k of [-1, 0, 1]) m.blade([k * 0.05, 0.3, 0.36], [k * 0.13, -0.2, 0.5], 0.06, k ? cream : pulp, [0, 0, 0.05])
  const folded = m.mesh(trunk), wings = [-1, 1].map(s => wing(trunk, s, r))
  folded.name = 'body'
  const low = length(trunk, 0.26, 0.13, 0.09, 0.5, pale), high = length(low, 0.5, 0.09, 0.07, 0.48, pulp)
  low.position.z = 0.22
  const head = group(high, 0, 0.48, 0), h = new Cut()
  head.name = 'beak'
  h.rings(0, 0, 0.04, [[-0.08, 0.06, 0.1], [0.01, 0.1, 0.17], [0.09, 0.07, 0.13], [0.12, 0.02, 0.05]], 8, [pulp, '#fff8e4', pulp])
  for (const s of [-1, 1]) {
    h.triangle([0, 0.045, 0.16], [s * 0.05, -0.01, 0.16], [0, -0.01, 0.78], s > 0 ? '#e7b94c' : '#c8953a')
    h.triangle([0, -0.05, 0.16], [s * 0.05, -0.01, 0.16], [0, -0.01, 0.78], '#a87a30')
    h.blade([s * 0.07, 0.07, 0.14], [s * 0.05, 0.1, -0.2], 0.045, inkwell, [s * 0.02, 0.02, 0], [0, 1, 0])
  }
  h.mesh(head)
  const crest = group(head, 0, 0.09, -0.08), c = new Cut()
  for (const k of [-1, 0, 1]) c.blade([k * 0.03, 0, 0], [k * 0.07, 0.03 + (k ? 0 : 0.05), -0.46], 0.035, inkwell, [0, 0.03, 0], [0, 1, 0])
  c.mesh(crest)
  const eyes = new Cut()
  for (const s of [-1, 1]) { eyes.beam([s * 0.07, 0.025, 0.12], [s * 0.108, 0.025, 0.13], 0.036, '#ffd34d', 8); eyes.beam([s * 0.1, 0.025, 0.13], [s * 0.114, 0.025, 0.132], 0.018, inkwell, 6) }
  const open = eyes.mesh(head, 0, 0, 0, 'light', false)
  const legs = [-1, 1].map(s => {
    const leg = group(g, s * 0.12, 1, 0), b = new Cut()
    b.beam([0, 0, 0], [0, -0.48, 0.05], 0.035, shin, 5)
    b.beam([0, -0.48, 0.05], [0, -0.98, 0], 0.028, shin, 5)
    for (const k of [-1, 0, 1]) b.beam([0, -0.98, 0], [k * 0.12, -0.99, 0.24 - Math.abs(k) * 0.05], 0.02, shin, 4, 0.006)
    b.mesh(leg)
    return leg
  })
  const pose = [...poses.tucked]
  let facing
  return (mood, dt, t, reduce, face) => {
    const goal = poses[mood], rate = reduce ? 1 : 1 - Math.exp(-dt * (mood === 'flap' ? 24 : mood === 'watch' ? 13 : mood === 'stir' ? 6 : 5))
    for (let i = 0; i < pose.length; i++) pose[i] += (goal[i] - pose[i]) * rate
    const [drop, lean, a, b, c, stretch, up] = pose
    facing ??= face
    facing += Math.atan2(Math.sin(face - facing), Math.cos(face - facing)) * (reduce ? 1 : 1 - Math.exp(-dt * 5))
    g.rotation.y = facing
    const breath = reduce ? 0 : 0.02 * Math.sin(t * 1.7 + x)
    trunk.position.y = 1.12 + drop + breath
    trunk.rotation.x = lean
    low.rotation.x = a - lean
    high.rotation.x = b
    low.userData.skin.scale.y = high.userData.skin.scale.y = stretch
    high.position.y = 0.5 * stretch
    head.position.y = 0.48 * stretch
    head.rotation.x = c
    crest.rotation.x = 1 * up
    open.visible = mood === 'watch' || mood === 'flap' || mood === 'stir' && (reduce || t % 0.5 > 0.12)
    const beat = mood === 'flap' ? 1 : 0
    folded.scale.x = 1 - 0.1 * beat
    for (const [n, w] of wings.entries()) {
      w.visible = mood === 'flap'
      w.rotation.z = (n ? 1 : -1) * (reduce ? 0.3 : 0.35 + 0.75 * Math.sin(t * 21))
    }
    // She folds her legs under her, and one of them while she's asleep.
    const sat = Math.min(1, -Math.min(0, drop) / 0.92)
    legs.forEach((leg, n) => {
      leg.scale.y = Math.max(0.06, 1 - sat * 0.94)
      leg.position.y = 1 * leg.scale.y + breath
      leg.visible = !(n && mood === 'tucked')
    })
  }
}

// All fluff and elbows. Returns (x, hop, turn) => {}.
export function chick(parent, r) {
  const g = group(parent), m = new Cut()
  g.name = 'chick'
  m.rings(0, 0.24, 0, [[-0.14, 0.08], [0, 0.2, 0.22], [0.16, 0.17, 0.19], [0.24, 0.07]], 8, ['#a9bac0', '#c3cfcf', '#a9bac0'])
  for (let j = 0; j < 16; j++) {
    const a = r() * TAU, h = 0.1 + r() * 0.34
    m.blade([0.15 * Math.sin(a), h, 0.16 * Math.cos(a)], [0.27 * Math.sin(a), h + 0.02 + r() * 0.06, 0.28 * Math.cos(a)], 0.04, choose(r, ['#c3cfcf', '#8fa2aa', pulp]), [0, 0, 0], [0, 1, 0])
  }
  m.beam([0, 0.4, 0.1], [0, 0.62, 0.14], 0.05, '#c3cfcf', 6)
  m.rings(0, 0.62, 0.15, [[-0.05, 0.05], [0.03, 0.1, 0.12], [0.11, 0.04]], 8, ['#c3cfcf', '#a9bac0'])
  m.blade([0, 0.65, 0.24], [0, 0.62, 0.5], 0.045, husk, [0, 0.01, 0], [0, 1, 0])
  for (const s of [-1, 1]) {
    m.beam([s * 0.085, 0.67, 0.19], [s * 0.1, 0.67, 0.2], 0.022, inkwell, 6)
    m.blade([s * 0.02, 0.72, 0.12], [s * 0.08, 0.86, 0.02], 0.025, '#8fa2aa')
    m.beam([s * 0.07, 0.14, 0], [s * 0.08, 0, 0.02], 0.018, shin, 4)
  }
  m.mesh(g)
  return (x, hop, turn) => {
    g.position.set(x, hop, 0)
    g.rotation.y = turn
  }
}

// The young heron, the way he's seen from a long way off. He's only there for somebody who waits.
// `tones` are his feathers, their shade, and his head. Returns k => {}, where k is how much of him has come up
// out of the ink.
export function onTheInk(parent, x, y, z, size = 1.75, [grey, dim, pale] = ['#a9bcc2', '#8ea3ad', '#c3cfcf']) {
  const g = group(parent, x, y, z), m = new Cut()
  g.name = 'young'
  m.rings(0, 2, 0, [[-0.5, 0.15, 0.3], [-0.1, 0.44, 0.7], [0.4, 0.3, 0.5], [0.6, 0.12, 0.2]], 9, [grey, dim, grey])
  m.beam([0, 2.4, -0.3], [0.1, 3.1, -0.15], 0.14, grey, 7, 0.1)
  m.beam([0.1, 3.1, -0.15], [0, 3.8, -0.4], 0.1, grey, 7, 0.09)
  m.rings(0, 3.85, -0.45, [[-0.12, 0.1, 0.16], [0.02, 0.16, 0.24], [0.14, 0.05]], 8, pale)
  m.blade([0, 3.86, -0.65], [0, 3.8, -1.5], 0.08, pale, [0, 0, 0], [0, 1, 0])
  m.beam([0, 3.84, -0.6], [0, 3.79, -1.4], 0.05, pale, 4, 0.015)
  for (const k of [-1, 1]) m.beam([k * 0.16, 1.6, 0], [k * 0.18, -0.2, 0], 0.05, dim, 5)
  for (const wide of [1.3, 2.2, 3.2]) for (let j = 0; j < 20; j++) {
    const p = k => [wide * Math.sin(k * TAU / 20), 0.04, wide * 0.8 * Math.cos(k * TAU / 20)]
    m.beam(p(j), p(j + 0.8), 0.03, dim, 3)
  }
  const mesh = m.mesh(g, 0, 0, 0, 'light', false)
  g.scale.setScalar(size)
  g.visible = false
  return k => {
    g.visible = k > 0
    mesh.position.y = -4.4 * (1 - k * k * (3 - 2 * k))
  }
}
