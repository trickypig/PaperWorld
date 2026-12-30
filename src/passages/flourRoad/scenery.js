import { Cut, choose, group, random } from '../../paper.js'
import { passageCenter } from '../../passages.js'
import { cart, grain, sack, windmill } from '../../clearings/west/farm.js'
import { repaired } from '../../millRepair.js'
import { mill } from '../../clearings/west/mill.js'

export const flour = {
  land: () => 0,
  turf: (off, s) => s < 45 ? '#aa9e3d' : '#879739',
  bare: (off, s) => Math.abs(off) > 5 && s < 46,
  stretch({ parent, start, step, r, details, mid }) {
    for (let s = start; s < start + step; s += 0.5) {
      for (const side of [-1, 1]) {
        if (s < 46) {
          for (let i = 0; i < 14; i++) grain(details, r, mid(s) + side * (5.1 + i * 0.47), -s - r() * 0.4)
        } else if (s % 1 === 0 && s % 15 > 2) {
          for (let row = 0; row < 3; row++) {
            const t = s + (row % 2) * 0.5
            details.box(mid(t) + side * 5, 0.16 + row * 0.32, -t, 0.57, 0.31, 0.99,
              choose(r, ['#8e7471', '#ad8f7a', '#b59c87', '#97756c']))
          }
        }
      }
      if (s === 30 || s === 61) {
        const side = s === 30 ? -1 : 1
        cart(parent, mid(s) + side * 5.1, -s).rotation.y = side * 1.35
        sack(details, mid(s) + side * 4.33, 0, -s - 1.67)
        for (let j = 0; j < 36; j++)
          details.tube(mid(s) + side * (2.4 + r() * 2), 0.06, -s - 1.6 + r() * 1.45, r() * 0.38, 0.06, '#fff3d5', 6)
      }
    }
  },
  ends(parent, area) {
    const sails = windmill(parent, 9, 11)
    const distant = new Cut()
    distant.box(0, -0.13, -area.length - 16, 45, 0.22, 20, '#899642')
    distant.mesh(parent)
    const buildings = group(parent, 0, 0, -area.length)
    const { work } = mill(buildings, random(927))
    // Deliveries start again: a full cart waits on the verge near the mill.
    const s = 76, load = new Cut(), delivery = cart(parent, passageCenter(area.length, s, area.waves) - 5.3, -s)
    delivery.name = 'delivery'
    delivery.rotation.set(0, -1.35, 0)
    for (const x of [-0.72, 0.72]) sack(load, x, 0.6, 0)
    sack(load, 0, 1.3, 0)
    load.mesh(delivery)
    const dust = Array.from({ length: 2 }, () => {
      const cloud = new Cut(), r = random(832)
      for (let i = 0; i < 52; i++)
        cloud.tube(r() * 3 - 1.5, r() ** 2 * 1.56, r() * 1.7, 0.012 + 0.044 * r(), 0.05, '#fff4d8', 4)
      return cloud.mesh(parent)
    })
    let time = 0
    return (s, dt, reduce, p) => {
      if (!reduce) time += dt
      sails.rotation.z = 0.56 - time * 0.24
      work(repaired(p), dt, reduce)
      delivery.visible = repaired(p)
      dust.forEach((mesh, i) => {
        const phase = (time * 0.33 + i * 0.5) % 1
        mesh.position.set((i ? 1 : -1) * (2.2 - phase * 5), phase, i ? -63 : -32)
        mesh.scale.setScalar(Math.sin(phase * Math.PI))
      })
    }
  },
}
