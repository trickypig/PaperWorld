import { gold } from '../paper.js'
import { maskedBeast } from './fox.js'

export const stone = {
  scale: 1.22,
  build(root, shape, m) {
    const walk = maskedBeast(root, shape, m, '#655d67', gold)
    // Branching golden antlers.
    for (const s of [-1, 1]) {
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
    return walk
  },
}
