import { Cut, cream, gold, ink, shadow, TAU } from '../paper.js'
import { tuning } from '../tuning.js'
import { facePath } from './shared.js'

const slate = '#41445f', clay = '#c99577', mauve = '#83677b'
function pebble(m, x, y, z, r) {
  m.rings(x, y, z, [[-r, r * 0.5], [0, r], [r * 0.7, r * 0.6], [r, r * 0.25]], 6, [slate, mauve, '#dbc2ad'])
}

export const pebblePelt = {
  build(root, body, m) {
    const ears = new Cut()
    m.rings(0, 0, 0, [[0, 0.37], [0.46, 0.5], [0.8, 0.32], [1.04, 0.48], [1.3, 0.28]], 8, [clay, cream, clay, '#b46746'])
    for (const a of [-1, 1]) {
      ears.blade([a * 0.16, 0, 0], [a * 0.47, 1.04, -0.18], 0.19, cream)
      ears.blade([a * 0.16, 0, 0.04], [a * 0.44, 0.89, -0.1], 0.09, '#d96763')
      m.box(a * 0.2, 1.05, 0.42, 0.09, 0.16, 0.09, ink)
      m.box(a * 0.24, 0.12, 0.25, 0.26, 0.21, 0.43, cream)
      m.beam([a * 0.34, 0.68, 0], [a * 0.46, 0.58, 0.38], 0.12, clay)
      pebble(m, a * 0.31, 0.23, 0.66, 0.41)
    }
    m.box(0, 0.91, 0.48, 0.14, 0.09, 0.12, ink)
    m.tube(0, 0.19, -0.53, 0.34, 0.66, '#96512e', 9, 0.53)
    for (const y of [0.48, 0.78]) m.tube(0, y, -0.53, y < 0.6 ? 0.46 : 0.55, 0.08, gold)
    for (let i = -1; i <= 1; i++) pebble(m, i * 0.28, 0.88, -0.53, 0.2)
    const pair = ears.mesh(body, 0, 1.22, 0)
    return f => {
      pair.rotation.x = f.wind > 0 ? 0 : -1.28
      body.rotation.x = f.wind > 0 ? -0.24 : f.cd > 0 ? 0.36 : 0
    }
  },
  barHeight: () => 2.6,
  lingers: f => !!f.lob,
  placeWarning(f, ring) {
    if (!f.lob) return false
    ring.position.set(f.lob.x, f.lob.y + 0.1, -f.lob.s)
    return true
  },
  effects(parent) {
    const m = new Cut()
    pebble(m, 0, 0, 0, 0.28)
    const rock = m.mesh(parent), patch = shadow(parent, 0, 0, 1)
    return (f, { active }) => {
      const a = f.lob
      rock.visible = patch.visible = active && !!a
      if (!rock.visible) return
      const t = a.age / tuning.enemies.pebblePelt.flight
      rock.position.set(f.x + (a.x - f.x) * t, (f.root.position.y + 1.5) * (1 - t) + a.y * t + 15 * t * (1 - t), -f.s + (f.s - a.s) * t)
      rock.rotation.x = t * TAU
      patch.position.set(a.x, a.y + 0.09, -a.s)
      patch.scale.setScalar(0.6 + t)
    }
  },
}

export const rumbleRoll = {
  warning: 'lane',
  lingers: f => !!f.charge,
  face: (f, p) => facePath(f.charge, f, p),
  placeWarning(f, lane) {
    if (!f.charge || f.wind <= 0) return false
    lane.rotation.y = f.root.rotation.y
    lane.scale.z = f.charge.length
    return true
  },
  build(root, body, m) {
    const feet = new Cut(), stars = new Cut()
    m.rings(0, 0, 0, [[-0.8, 0.28], [-0.52, 0.68], [0, 0.85], [0.48, 0.7], [0.8, 0.32]], 10, [slate, mauve, '#b98276', clay])
    for (let j = 0; j < 10; j++) {
      const a = j * TAU / 10
      m.beam([0.31 * Math.sin(a), 0.8, 0.31 * Math.cos(a)], [0.86 * Math.sin(a), 0, 0.86 * Math.cos(a)], 0.036, gold)
    }
    m.box(0, 0, 0.7, 0.86, 0.49, 0.39, slate)
    for (const a of [-1, 1]) {
      m.box(a * 0.2, 0.04, 0.91, 0.13, 0.17, 0.05, '#ffe39a')
      for (const z of [-0.35, 0.35]) feet.box(a * 0.4, -0.74, z, 0.28, 0.32, 0.37, '#663d36')
      for (let j = 0; j < 5; j++) {
        const b = j * TAU / 5
        stars.blade([a * 0.57, 0, 0], [a * 0.57 + 0.23 * Math.sin(b), 0.23 * Math.cos(b), 0], 0.08, gold)
      }
    }
    const paws = feet.mesh(root), dizzy = stars.mesh(root, 0, 2, 0)
    return (f, dt, t, reduce) => {
      dizzy.visible = !!f.charge?.rest
      dizzy.rotation.y = reduce ? 0 : t * 4
      const curled = f.charge && !dizzy.visible
      paws.visible = !curled
      body.position.y = curled ? 0.81 : 0.91
      body.rotation.z = dizzy.visible ? 0.43 : 0
      paws.position.y = body.position.y
      body.rotation.x = !reduce && curled && f.wind <= 0 ? f.spin ?? 0 : 0
    }
  },
}
