import { Cut, TAU, cream, gold } from '../paper.js'
import { silk } from './spider.js'

const model = (parent, m) => m.mesh(parent, 0, 0, 0, 'light', false)

// Models for the kinds of projectile that behaviors pass to fire().
export const shots = {
  bolt(parent) {
    const m = new Cut()
    m.rings(0, 0, 0, [[-0.26, 0.01], [0, 0.186], [0.26, 0.01]], 5, ['#fc3729', gold])
    return model(parent, m)
  },
  web(parent) {
    const net = silk(parent)
    net.rotation.x = -0.6
    return net
  },
  spore(parent) {
    const m = new Cut()
    m.rings(0, 0, 0, [[-0.23, 0.07], [0, 0.24], [0.23, 0.07]], 7, ['#ff4c27', gold])
    for (let j = 0; j < 6; j++)
      m.blade([0, 0, 0], [0.37 * Math.sin(j * TAU / 6), 0.37 * Math.cos(j * TAU / 6), 0], 0.07, cream)
    return model(parent, m)
  },
  shard(parent) {
    const m = new Cut()
    m.rings(0, 0, 0, [[-0.43, 0.01], [0, 0.18], [0.43, 0.01]], 5, ['#ed59e2', '#fff3ff'])
    return model(parent, m)
  },
  feather(parent) {
    const m = new Cut()
    m.blade([0, -0.43, 0], [0, 0.46, 0], 0.19, '#632bcf')
    m.beam([0, -0.45, 0.04], [0, 0.37, 0.04], 0.045, gold)
    return model(parent, m)
  },
}
