import { walkingBeast } from './walking.js'

// The masked body that foxes share with stone guards and the Hart.
export function maskedBeast(root, shape, m, main, trim) {
  m.rings(0, 0, 0, [[0.37, 0.256, 0.467], [0.725, 0.466, 0.674], [1, 0.23, 0.492]], 7, main)
  const walk = walkingBeast(root, shape, main, trim)
  m.beam([0, 0.76, 0.36], [0, 0.94, 0.78], 0.26, main, 6, 0.18)
  for (const s of [-1, 1]) {
    m.blade([0, 0.65, 1.07], [s * 0.48, 1.46, 0.36], 0.225, main, [0, 0.058, 0.157])
    m.blade([0.09 * s, 0.824, 1.018], [0.316 * s, 0.991, 0.873], 0.049, '#ff7735')
    m.blade([0.04 * s, 0.655, 1.066], [0.62 * s, 0.8, 0.54], 0.114, trim)
  }
  return walk
}

export const fox = {
  build: (root, shape, m) => maskedBeast(root, shape, m, '#28223a', '#e52244'),
}
