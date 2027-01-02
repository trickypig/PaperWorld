import { Cut, TAU, cream, glow, gold, group, ink } from '../paper.js'
import { badger } from './villagers.js'

const coat = '#3f6a78', trim = '#284c5a', leather = '#8a5b34'

// A peaked cap, with a brass horn on the front of it.
function cap(parent) {
  const g = group(parent, 0, 1.43, 0), m = new Cut()
  m.rings(0, 0, -0.02, [[-0.04, 0.34, 0.29], [0.08, 0.35, 0.3], [0.1, 0.42, 0.37], [0.2, 0.4, 0.34], [0.23, 0.2, 0.18]], 12, [trim, coat, coat, coat])
  m.blade([0, 0.01, 0.22], [0, -0.07, 0.56], 0.27, ink, [0, 0.03, 0], [0, 1, 0])
  m.beam([-0.05, 0.1, 0.31], [0.07, 0.13, 0.31], 0.03, gold, 6, 0.05)
  m.mesh(g)
  return g
}

// Everything he's carrying, and everybody's.
function satchel(parent) {
  const m = new Cut()
  m.box(-0.5, 0.52, -0.06, 0.22, 0.46, 0.56, leather, 0.06)
  m.box(-0.62, 0.62, -0.06, 0.05, 0.3, 0.6, '#a3713f', 0.08)
  m.beam([-0.46, 0.74, 0.08], [0.24, 1.08, 0.3], 0.035, leather, 4)
  m.beam([-0.46, 0.74, -0.2], [0.24, 1.08, -0.24], 0.035, leather, 4)
  for (let j = 0; j < 3; j++) m.box(-0.5 + j * 0.03, 0.79, -0.2 + j * 0.14, 0.15, 0.17, 0.02, j === 1 ? '#efe0b8' : cream, (j - 1) * 0.12, 0, 0.2)
  m.mesh(parent)
}

// Mr. Dace. Returns (state, t, reduce, light) => {}, where the state is what his round keeps: `mood`, `walked`
// and `angle`. `light` is whether he has taken to carrying one.
export function postman(parent) {
  const body = badger(parent, coat), hat = cap(body)
  body.scale.setScalar(1.1)
  satchel(body)
  // The arm he knocks with, and the one with the watch on it.
  const arm = group(body, 0.34, 0.9, 0.06), sleeve = new Cut()
  sleeve.beam([0, 0, 0], [0.02, 0.22, 0.34], 0.125, coat, 7, 0.1)
  sleeve.beam([0.02, 0.22, 0.34], [0.02, 0.27, 0.46], 0.1, '#332531', 7)
  sleeve.mesh(arm)
  const watch = group(body, 0.34, 0.9, 0.06), face = new Cut()
  face.beam([0, 0, 0], [-0.16, 0.08, 0.36], 0.12, coat, 7, 0.095)
  face.beam([-0.16, 0.08, 0.36], [-0.2, 0.11, 0.45], 0.09, '#332531', 7)
  face.beam([-0.2, 0.2, 0.42], [-0.2, 0.235, 0.45], 0.1, gold, 10)
  face.beam([-0.2, 0.236, 0.45], [-0.2, 0.243, 0.456], 0.075, cream, 10)
  face.mesh(watch)
  // A rush of his own, in the strap of the bag.
  const rush = group(body, -0.42, 0.7, 0.16), stalk = new Cut(), fire = new Cut()
  stalk.beam([0, 0, 0], [-0.06, 1.1, 0.14], 0.024, '#d9cf9a', 5)
  stalk.mesh(rush)
  for (const [d, h, c] of [[0.09, 0.36, '#ffb84d'], [0.055, 0.24, '#fff1b8']]) for (const a of [[1, 0, 0], [0, 0, 1]])
    fire.blade([-0.06, 1.06, 0.14], [-0.06, 1.06 + h, 0.14], d, c, [0, 0, 0], a)
  fire.mesh(rush, 0, 0, 0, 'light', false)
  glow(rush, -0.06, 1.2, 0.2, 1.9)
  return ({ mood, walked, angle, knocked = 0 }, t, reduce, light) => {
    body.rotation.y = angle
    const stride = mood === 'walk' ? walked * 3.4 : 0
    body.rotation.z = mood === 'walk' ? 0.075 * Math.sin(stride) : reduce ? 0 : 0.014 * Math.sin(t * 1.7)
    body.position.y = mood === 'walk' ? 0.05 * Math.abs(Math.sin(stride)) : 0
    arm.visible = mood === 'knock'
    arm.rotation.x = knocked < 1.5 ? -0.35 * Math.max(0, Math.sin((knocked - 0.1) * TAU / 0.45)) : 0.1
    watch.visible = mood === 'watch'
    hat.visible = mood !== 'look'
    rush.visible = !!light
  }
}
