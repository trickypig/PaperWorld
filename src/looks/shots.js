import * as T from 'three'
import { Cut, TAU, cream, gold } from '../paper.js'
import { iceShot } from './ice.js'
import { quill } from './snowquill.js'
import { silk } from './spider.js'

const model = (parent, m) => m.mesh(parent, 0, 0, 0, 'light', false)

const film = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.5, depthWrite: false })

// Models for the kinds of projectile that behaviors pass to fire().
export const shots = {
  ice: iceShot,
  quill,
  bolt(parent) {
    const m = new Cut()
    m.rings(0, 0, 0, [[-0.26, 0.01], [0, 0.186], [0.26, 0.01]], 5, ['#fc3729', gold])
    return model(parent, m)
  },
  // A Drip Newt's bubble. The rim and the glint keep it clear against dark boards.
  bubble(parent) {
    const skin = new Cut(), shine = new Cut()
    const sphere = Array.from({ length: 7 }, (_, j) => {
      const a = (Math.PI * (j + 0.35)) / 6.7
      return [-0.46 * Math.cos(a), 0.46 * Math.sin(a)]
    })
    skin.rings(0, 0, 0, sphere, 12, ['#4fc9dd', '#7fe6ea', '#a6f5ee', '#c3f7f0', '#e4d7ff', '#f3e6ff'])
    const at = (a, r) => [Math.sin(a) * r, Math.cos(a) * r, 0]
    for (let j = 0; j < 18; j++) shine.beam(at((j * TAU) / 18, 0.46), at(((j + 1) * TAU) / 18, 0.46), 0.021, '#dffffa', 4)
    shine.blade([-0.3, 0.06, 0.29], [-0.1, 0.31, 0.29], 0.07, '#ffffff')
    shine.blade([0.17, -0.25, 0.3], [0.26, -0.15, 0.3], 0.035, '#ffffff')
    const bubble = skin.mesh(parent, 0, 0, 0, film, false)
    model(bubble, shine)
    return bubble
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
