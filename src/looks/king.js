import { quartzCrab } from './crab.js'
import { rockfallView } from './rockfall.js'

export const king = {
  scale: 1.65,
  shadow: 2.5,
  // The falling rocks draw their own warnings.
  warning: 'none',
  build: (root, shape, m) => quartzCrab(shape, m, true),
  effects(parent) {
    const draw = rockfallView(parent)
    return (f, { camera, reduce }) => draw(f.rockfall, camera, reduce)
  },
}
