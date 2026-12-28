import { windRings } from './ram.js'
import { facePath, gustLane } from './shared.js'
import { skyBird } from './swift.js'

export const roc = {
  scale: 1.83,
  warning: 'lane',
  build: (root, shape, m) => skyBird(shape, m, true),
  effects: windRings,
  face: (f, p) => (f.volley && f.wind > 0 && !f.gust ? Math.PI - f.aim : facePath(f.gust, f, p)),
  placeWarning: gustLane,
  lingers: (f) => !!f.gust,
}
