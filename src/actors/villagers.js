import { Cut, group, cream, gold, ink, shadow } from '../paper.js'
import { helmet } from '../clearings/oldQuarry/helmet.js'
import { deckle, hook, net, otter } from './otter.js'

export function badger(parent, color) {
  const root = group(parent),
    b = new Cut(),
    stripe = '#332531',
    white = '#ffebc5'
  for (const s of [-1, 1]) {
    b.tube(0.2 * s, 0, 0, 0.159, 0.35, stripe, 7)
    b.beam([0.33 * s, 0.88, 0], [0.53 * s, 0.51, 0.13], 0.155, color, 7, 0.118)
    b.beam([0.53 * s, 0.51, 0.13], [0.53 * s, 0.41, 0.18], 0.111, stripe)
    b.beam([0.32 * s, 1.4, -0.08], [0.32 * s, 1.4, 0.014], 0.15, white, 8)
    b.beam([0.32 * s, 1.4, 0.012], [0.32 * s, 1.4, 0.034], 0.103, stripe, 8)
  }
  b.rings(
    0,
    0,
    0,
    [
      [0.18, 0.48, 0.35],
      [0.41, 0.51, 0.36],
      [0.87, 0.418, 0.324],
      [1.07, 0.21, 0.22],
    ],
    10,
    color,
  )
  b.rings(
    0,
    0,
    0,
    [
      [0.26, 0.35, 0.366],
      [0.84, 0.26, 0.349],
      [1, 0.222, 0.3],
    ],
    10,
    '#783724',
  )
  b.sprig(0, 0.46, 0.382, 0.28)
  b.rings(
    0,
    0,
    0,
    [
      [0.88, 0.19, 0.2],
      [1.1, 0.495, 0.395],
      [1.41, 0.35, 0.268],
      [1.5, 0.25, 0.168],
    ],
    10,
    stripe,
  )
  for (const s of [-1, 1]) {
    b.blade([0, 1, 0.555], [s * 0.487, 1.22, 0.115], 0.164, white, [0, -0.07, 0.06])
    b.blade([s * 0.062, 1.04, 0.53], [s * 0.36, 1.418, 0.145], 0.102, '#130f1b', [0, 0, 0.059])
    b.beam([s * 0.224, 1.228, 0.36], [s * 0.224, 1.228, 0.429], 0.031, cream, 6)
  }
  b.blade([0, 1, 0.56], [0, 1.495, 0.148], 0.135, white, [0, 0.025, 0.095])
  b.tube(0, 0.973, 0.536, 0.079, 0.092, ink, 6, 0.098)
  b.mesh(root)
  shadow(root, 0, 0, 1.7, 1.3)
  return root
}

function hammer(m) {
  m.beam([0.501, 0.326, 0.199], [0.61, 1.152, 0.17], 0.052, '#883a25')
  m.box(0.61, 1.15, 0.17, 0.51, 0.294, 0.24, '#3e3641', -0.128)
  m.box(0.61, 1.15, 0.17, 0.092, 0.308, 0.264, gold, -0.128)
}

// A miner still wearing a helmet, leaning on a pick that has nothing to do.
function pick(m) {
  helmet(m, 0, 1.38, -0.02, '#c99a45')
  m.beam([0.62, 0, 0.24], [0.54, 1.24, 0.2], 0.045, '#883a25')
  for (const side of [-1, 1]) m.beam([0.54, 1.2, 0.2], [0.54 + side * 0.46, 1.06, 0.2], 0.075, '#5b5468', 5, 0.02)
}

// Everyone the knight can meet. `holds` adds what they carry, and `body` is who they are if not a badger.
export const villagers = {
  bram: { color: '#476268', holds: hammer },
  pip: { color: '#819644' },
  miller: { color: '#b76032' },
  miner: { color: '#67958f', holds: pick },
  sedge: { color: '#5f7f6b', body: otter, holds: deckle },
  withy: { color: '#5b7f96', body: otter, holds: hook },
  teasel: { color: '#c79a45', body: (g, color) => otter(g, color, 0.72), holds: net },
}

// Stand a villager beside the road, turned toward the middle. `x` is where they stand.
export function villager(parent, name, x) {
  const { color, holds, body: build = badger } = villagers[name]
  const body = build(parent, color)
  body.rotation.y = -Math.sign(x) * 0.48
  if (!holds) return
  const m = new Cut()
  holds(m)
  m.mesh(body)
}
