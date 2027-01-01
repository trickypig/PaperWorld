import { Cut, cream, glow, gold, group, ink, lightPool, shadow } from '../../paper.js'
import { maple } from '../../village.js'
import { fox, leaf, stairs } from './area.js'
import { lacquer, wine } from './pavilion.js'

const white = '#fff8df', fold = '#edd8bd', blush = '#ff9960'

function mask(parent) {
  const m = new Cut(), head = group(parent, 0, 1.57, 0.32)
  // Fold each half of the face from muzzle to brow, then back behind the ear.
  const nose = [0, -0.3, 0.86], chin = [0, -0.48, 0.52], crown = [0, 0.68, 0], brow = [0, 0.39, 0.59]
  for (const d of [-1, 1]) {
    const cheek = [d * 0.98, -0.14, 0.24], temple = [d * 0.71, 0.44, 0.16], back = [0, -0.17, -0.59]
    m.triangle(nose, brow, cheek, white)
    m.triangle(cheek, brow, temple, fold)
    m.triangle(temple, brow, crown, white)
    m.triangle(temple, crown, back, fold)
    m.triangle(back, temple, cheek, cream)
    m.triangle(back, cheek, chin, fold)
    m.triangle(chin, cheek, nose, white)
    const tip = [d * 0.93, 1.29, -0.09], base = [d * 0.18, 0.37, 0.11], outer = [d * 0.88, 0.1, 0.01]
    m.triangle(tip, base, outer, white)
    m.triangle(tip, outer, back, fold)
    m.triangle([d * 0.837, 1.05, 0.014], [d * 0.4, 0.44, 0.18], [d * 0.785, 0.28, 0.12], lacquer)
    m.blade([d * 0.225, -0.058, 0.705], [d * 0.57, 0.065, 0.515], 0.047, ink, [0, -0.068, 0.025])
    m.blade([d * 0.34, 0.13, 0.578], [d * 0.54, 0.22, 0.46], 0.053, lacquer)
    for (const j of [0, 1]) m.blade([d * (0.39 + j * 0.11), -0.2, 0.65 - j * 0.06],
      [d * (0.65 + j * 0.12), -0.08, 0.49 - j * 0.07], 0.031, lacquer)
  }
  m.triangle([-0.104, -0.233, 0.878], [0.104, -0.233, 0.878], [0, -0.36, 0.891], ink)
  m.blade([0, 0.01, 0.762], [0, 0.43, 0.594], 0.119, lacquer)
  m.blade([0, 0.12, 0.755], [0, 0.32, 0.68], 0.044, gold)
  m.mesh(head)
  return head
}

export function guardian(parent) {
  const g = group(parent, fox.x, stairs.rise, -fox.s), body = new Cut()
  g.name = 'foldedFox'
  g.rotation.y = 0.17
  body.rings(0, 0, 0, [[0, 0.75, 0.7], [0.5, 0.65, 0.61], [1.25, 0.4, 0.37, 0, 0.22]], 8, [fold, white])
  for (const d of [-1, 1]) {
    body.rings(d * 0.253, 0, 0.48, [[0, 0.192, 0.31], [0.18, 0.159, 0.24], [0.94, 0.17, 0.15, 0, -0.07]], 6, [white, fold])
    body.blade([d * 0.22, 1.11, 0.55], [d * 0.81, 0.65, 0.55], 0.14, wine)
  }
  body.rings(0, 0.91, 0.25, [[0, 0.47], [0.23, 0.59], [0.39, 0.45]], 9, [wine, lacquer])
  body.rings(0, 0.7, 0.78, [[0, 0.13], [0.16, 0.17], [0.28, 0.07]], 8, [gold, cream])
  body.mesh(g)
  shadow(g, 0, 0.1, 3.4, 2.3)
  lightPool(g, 5, 4)
  const tail = group(g, -0.37, 0.12, -0.3), plume = new Cut()
  plume.rings(0, 0, 0, [[0, 0.25], [0.22, 0.71, 0.45, 0.62], [0.75, 0.68, 0.53, 1],
    [1.23, 0.46, 0.4, 1.26], [1.52, 0.32, 0.31, 1.24], [1.68, 0.24, 0.19, 1.16], [2.16, 0, 0, 1.26]],
  6, [wine, lacquer, blush, white, fold, white])
  plume.mesh(tail)
  tail.scale.x = -1
  const head = mask(g)
  const token = group(parent, leaf.x, 0.76, -leaf.s), cut = new Cut()
  maple(cut, 0, -0.25, 0, 0.83, '#ffda55', -0.32)
  cut.mesh(token, 0, 0, 0, 'light')
  glow(token, 0, 0, 0, 3.8)
  lightPool(group(parent, leaf.x, 0, -leaf.s), 3.6, 3.6)
  return (t, x, s, flags) => {
    head.rotation.y = Math.atan2(x - fox.x, Math.max(2, fox.s - s)) * 0.42
    head.rotation.x = 0.17 + 0.045 * Math.sin(2 * t)
    head.rotation.z = (flags.foxMemory ? 0.09 : -0.07) + Math.sin(t) * 0.024
    tail.rotation.z = 0.12 * Math.sin(t * 1.6)
    token.visible = !flags.sunLeaf
    token.position.y = 0.73 + Math.sin(t * 2.3) * 0.12
    token.rotation.set(-0.53, 0.5 * Math.sin(t), Math.sin(t * 1.5) * 0.29)
  }
}
