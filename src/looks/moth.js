import { Cut, cream, gold, red } from '../paper.js'

export const moth = {
  warning: 'none',
  build(root, shape, m) {
    m.rings(0, 0, 0, [[0.61, 0.03], [1, 0.19], [1.2, 0.07]], 6, '#4b212f')
    const wings = [-1, 1].map((s) => {
      const b = new Cut()
      b.blade([0, 0, 0], [s * 0.99, 0.59, -0.24], 0.32, '#5b2459')
      b.blade([0, 0, 0.02], [s * 0.74, -0.53, 0], 0.23, red)
      b.blade([s * 0.37, 0.15, 0.13], [s * 0.77, 0.43, 0], 0.099, cream)
      m.tube(0.086 * s, 1.02, 0.154, 0.036, 0.11, gold)
      return b.mesh(shape, 0, 1, 0)
    })
    return (f, dt, t) => {
      shape.rotation.x = f.wind > 0 ? -0.25 : Math.sin(t * 4) * 0.025
      shape.rotation.z = f.flash > 0 ? 0.31 : 0
      shape.position.y = 0.34 + Math.sin(t * 4 + f.x) * 0.069
      wings.forEach((w, n) => (w.rotation.z = (n ? 1 : -1) * Math.sin(t * 13) * 0.77))
    }
  },
}
