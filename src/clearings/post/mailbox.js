import { Cut, choose, cream, gold, group, red, shadow } from '../../paper.js'

const brass = ['#c98b35', '#d99b3e', '#b97a30'], dark = '#5b312d'

// A little brass mailbox on a leaning post, facing south. `door` drops forward to open it.
// `sealed` puts a letter inside, with its wax showing in the slot.
export function mailbox(parent, x, y, z, r, sealed = false) {
  const root = group(parent, x, y, z), m = new Cut(), flap = new Cut(), tone = choose(r, brass)
  root.rotation.set(0, (r() - 0.5) * 0.3, (r() - 0.5) * 0.16)
  m.box(0, 0.5, 0, 0.17, 1.05, 0.17, '#6b3b31')
  m.box(0, 1.02, 0, 0.62, 0.09, 0.8, dark)
  // An open box, with its back wall, sides and rounded lid.
  m.box(0, 1.1, 0, 0.8, 0.07, 1, tone)
  m.box(0, 1.4, -0.47, 0.8, 0.6, 0.06, tone)
  for (const side of [-1, 1]) m.box(side * 0.38, 1.4, 0, 0.06, 0.6, 1, tone)
  const arc = Array.from({ length: 6 }, (_, i) => [Math.cos((i * Math.PI) / 5) * 0.42, 1.68 + Math.sin((i * Math.PI) / 5) * 0.25])
  for (let i = 0; i < 5; i++) {
    const [a, b] = arc[i], [c, d] = arc[i + 1]
    m.quad([a, b, 0.54], [c, d, 0.54], [c, d, -0.52], [a, b, -0.52], i === 2 ? '#f0bd5c' : tone)
    for (const back of [0.5, -0.5]) m.triangle([a, b, back], [c, d, back], [0, 1.68, back], '#a86d2c')
  }
  m.box(0, 1.41, 0.24, 0.7, 0.58, 0.03, '#2b1726')
  // A little flag, and moss where the damp gets in.
  m.box(0.45, 1.5, -0.1, 0.03, 0.5, 0.05, dark)
  m.box(0.46, 1.68, 0.03, 0.03, 0.17, 0.26, red)
  for (let i = 0; i < 5; i++) m.tube((r() - 0.5) * 0.7, 1.86 - r() * 0.1, (r() - 0.5) * 0.8, 0.08 + r() * 0.1, 0.04, choose(r, ['#71872d', '#5d7a38']), 6)
  for (let i = 0; i < 9; i++) {
    const a = r() * 6.3, h = 0.2 + r() * 0.35
    m.blade([Math.sin(a) * 0.2, 0, Math.cos(a) * 0.2], [Math.sin(a) * 0.45, h, Math.cos(a) * 0.45], 0.07, choose(r, ['#517534', '#718b34', '#b9a53a']))
  }
  m.mesh(root)
  // The door is hinged along its lower edge, so the dark inside shows when it falls open.
  const door = group(root, 0, 1.12, 0.5)
  flap.box(0, 0.29, 0, 0.74, 0.56, 0.05, '#e2a94a')
  flap.box(0, 0.29, 0.02, 0.62, 0.44, 0.04, tone)
  flap.box(0, 0.34, 0.045, 0.5, 0.11, 0.02, '#3a2029')
  flap.tube(0, 0.1, 0.05, 0.05, 0.05, gold, 7)
  flap.mesh(door)
  let letter, wax
  if (sealed) {
    letter = group(root, 0.02, 1.38, 0.36)
    letter.rotation.x = 1.15
    const sheet = new Cut()
    sheet.box(0, 0, 0, 0.56, 0.05, 0.6, cream)
    sheet.box(0, 0.03, 0.02, 0.5, 0.02, 0.04, '#df9b41')
    sheet.tube(0, 0.03, 0.12, 0.12, 0.05, red, 9)
    // An anvil pressed into the wax.
    sheet.box(0, 0.09, 0.09, 0.13, 0.02, 0.03, '#7c1a30')
    sheet.box(0, 0.09, 0.13, 0.05, 0.02, 0.06, '#7c1a30')
    sheet.mesh(letter)
    wax = group(door, 0.06, 0.35, 0.07)
    const peek = new Cut()
    peek.box(-0.03, -0.01, -0.015, 0.36, 0.06, 0.03, cream)
    peek.beam([0.02, -0.02, -0.02], [0.02, -0.02, 0.045], 0.085, red, 9)
    peek.mesh(wax)
  }
  shadow(parent, x, z, 1.5).position.y += y
  return { root, door, letter, wax }
}
