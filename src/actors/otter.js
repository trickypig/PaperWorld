import { Cut, cream, gold, group, ink, shadow } from '../paper.js'

const fur = '#7b5238', dark = '#553626', throat = '#f0d9ae'

// The marsh folk. Longer than a badger, lower at the shoulder, with a tail to lean on.
export function otter(parent, color, size = 1) {
  const root = group(parent), m = new Cut()
  root.scale.setScalar(size)
  for (const s of [-1, 1]) {
    m.tube(0.17 * s, 0, 0.02, 0.13, 0.3, dark, 7)
    // Broad feet, turned out.
    m.blade([0.15 * s, 0.05, 0], [0.27 * s, 0.05, 0.38], 0.12, dark, [0, 0.03, 0], [0, 1, 0])
    m.beam([0.28 * s, 0.94, 0.02], [0.46 * s, 0.6, 0.2], 0.115, fur, 7, 0.085)
    m.beam([0.46 * s, 0.6, 0.2], [0.4 * s, 0.52, 0.34], 0.085, dark)
    m.beam([0.21 * s, 1.5, -0.05], [0.23 * s, 1.53, 0], 0.08, dark, 7)
  }
  m.rings(0, 0, 0, [[0.16, 0.38, 0.3], [0.42, 0.42, 0.33], [0.82, 0.34, 0.27], [1.06, 0.2, 0.19]], 10, [fur, color, color])
  // An apron, the color of whatever was last in the vat.
  m.rings(0, 0, 0.03, [[0.2, 0.3, 0.325], [0.6, 0.27, 0.325], [0.86, 0.17, 0.27]], 10, '#efe0b8')
  m.box(0, 0.66, 0, 0.82, 0.07, 0.64, '#a7843f')
  m.beam([0, 0.34, -0.2], [0.1, 0.1, -0.56], 0.17, fur, 7, 0.12)
  m.beam([0.1, 0.1, -0.56], [0.36, 0.06, -0.98], 0.12, dark, 7, 0.03)
  // A flat head, wide across the whiskers.
  m.rings(0, 1.26, 0.04, [[-0.24, 0.16, 0.16], [-0.1, 0.33, 0.3], [0.1, 0.34, 0.3], [0.25, 0.24, 0.21], [0.31, 0.1, 0.1]], 11, [throat, fur, fur, dark])
  m.rings(0, 1.18, 0.3, [[-0.1, 0.12, 0.1], [0, 0.22, 0.15], [0.1, 0.13, 0.1]], 9, [throat, throat])
  m.rings(0, 1.27, 0.43, [[-0.035, 0.05, 0.04], [0.02, 0.08, 0.05], [0.05, 0.05, 0.03]], 7, ink)
  for (const s of [-1, 1]) {
    m.beam([s * 0.155, 1.36, 0.29], [s * 0.165, 1.365, 0.345], 0.043, ink, 8)
    m.beam([s * 0.15, 1.378, 0.34], [s * 0.15, 1.378, 0.352], 0.013, cream, 5)
    for (const k of [-1, 0, 1]) m.beam([s * 0.16, 1.17 + k * 0.03, 0.41], [s * 0.44, 1.17 + k * 0.1, 0.36], 0.008, cream, 3)
  }
  m.mesh(root)
  shadow(root, 0, 0, 1.4, 1.2)
  return root
}

// A papermaker's mold, with a wet sheet still in it.
export function deckle(m) {
  for (const s of [-1, 1]) {
    m.box(s * 0.44, 0.68, 0.44, 0.06, 0.07, 0.56, '#8a5b34', 0, 0.35)
    m.box(0, 0.68 - s * 0.095, 0.44 + s * 0.26, 0.9, 0.07, 0.06, '#8a5b34', 0, 0.35)
  }
  m.box(0, 0.68, 0.44, 0.84, 0.025, 0.5, '#fbf3da', 0, 0.35)
  // A rush behind her ear.
  m.beam([0.26, 1.46, 0.12], [0.36, 1.66, -0.16], 0.016, '#b5a04a', 4)
  m.beam([0.36, 1.66, -0.16], [0.4, 1.74, -0.27], 0.034, '#7a5230', 6)
}

// A boathook, and a coil of rope over the other arm.
export function hook(m) {
  m.beam([-0.5, 0, 0.3], [-0.42, 2.15, 0.12], 0.032, '#8a5b34', 5)
  m.beam([-0.42, 2.1, 0.12], [-0.4, 2.42, 0.11], 0.03, '#7c93a0', 5, 0.008)
  m.beam([-0.42, 2.16, 0.12], [-0.27, 2.2, 0.18], 0.026, '#7c93a0', 5)
  m.beam([-0.27, 2.2, 0.18], [-0.25, 2.08, 0.19], 0.026, '#7c93a0', 5, 0.008)
  for (const k of [0, 1, 2]) for (let j = 0; j < 12; j++) {
    const at = i => { const a = i * Math.PI / 6; return [0.4 + k * 0.035 + 0.05 * Math.cos(a), 0.62 - k * 0.03 + 0.22 * Math.cos(a), 0.16 + 0.17 * Math.sin(a)] }
    m.beam(at(j), at(j + 1), 0.026, k % 2 ? '#d8c27a' : '#c9b366', 4)
  }
}

// A landing net with a boat in it.
export function net(m) {
  m.beam([0.46, 0.5, 0.3], [0.86, 1.5, 0.5], 0.03, '#8a5b34', 5)
  const at = a => [0.95 + 0.26 * Math.cos(a), 1.72 + 0.26 * Math.sin(a), 0.54]
  for (let j = 0; j < 10; j++) {
    const a = j * Math.PI / 5, b = (j + 1) * Math.PI / 5
    m.beam(at(a), at(b), 0.022, '#a7843f', 4)
    m.beam(at(a), [0.95, 1.5, 0.74], 0.008, cream, 3)
  }
  m.triangle([0.72, 1.66, 0.58], [1.16, 1.66, 0.58], [0.95, 1.98, 0.58], '#fbf3da')
  m.blade([0.66, 1.64, 0.6], [1.24, 1.64, 0.6], 0.08, '#f7ebcb', [0, -0.05, 0.02])
  m.box(0, 1.62, 0.02, 0.3, 0.02, 0.28, gold, 0.06)
}
