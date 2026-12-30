import { Cut, cream, gold, group, random, red } from '../../paper.js'
import { house } from '../../village.js'
import { repaired } from '../../millRepair.js'
import { ditch } from '../west/layout.js'
import { afloat } from './letters.js'
import { bird, cart, oak, straw, windmill, wood } from '../west/farm.js'
import { landscape } from '../west/scenery.js'

function hay(m, x, z) {
  m.rings(x, 0, z, [[0, 1.27, 0.8], [1, 1.09, 0.84], [1.66, 0.74, 0.58], [2, 0.22]], 10, ['#d78626', straw, gold])
  for (const y of [0.54, 1.16]) m.rings(x, y, z, [[0, 1.25 - y * 0.13, 0.88], [0.09, 1.25 - y * 0.13, 0.88]], 10, oak)
}

export function fieldsScenery(parent) {
  const r = random(429), m = new Cut()
  landscape(parent, ditch, r)
  const tower = group(parent, -2, 0, -19.5)
  tower.scale.setScalar(0.72)
  const sails = windmill(tower, 0, 0)
  const farm = house(parent, 6, -14.5, r)
  farm.rotation.y = -0.08
  farm.scale.setScalar(0.91)
  hay(m, -10, -6)
  hay(m, -8, -15)
  cart(parent, 9, -6.7)
  // Scarecrow with a floppy hat and two tails of a scarf.
  m.box(-5, 1.3, -12, 0.13, 2.6, 0.13, wood)
  m.box(-5, 1.68, -12, 2, 0.17, 0.13, wood, 0.15)
  m.tube(-5, 0.91, -12, 0.52, 0.94, '#356574', 7, 0.29)
  m.tube(-5, 1.84, -12, 0.38, 0.57, cream, 8)
  for (const x of [-5.13, -4.87]) m.box(x, 2.16, -11.65, 0.058, 0.086, 0.069, wood)
  m.tube(-5, 2.4, -12, 0.68, 0.09, straw)
  m.tube(-5, 2.46, -12, 0.39, 0.3, gold, 8, 0.23)
  m.tube(-5, 1.79, -12, 0.4, 0.17, red)
  m.blade([-5, 1.86, -11.6], [-6.21, 1.35, -11.41], 0.16, red)
  for (let i = 0; i < 12; i++) {
    const x = 9.9 + (i % 3) * 0.58, z = -13 - Math.floor(i / 3) * 0.74
    m.tube(x, 0, z, 0.24, 0.17, '#ed7722', 7)
    m.sprig(x, 0.1, z, 0.43, '#4a773b')
  }
  m.mesh(parent)
  const fleet = group(parent)
  fleet.name = 'boats'
  const boats = [0, 1, 2].map(() => {
    const hull = new Cut()
    hull.rings(0, 0, 0, [[0, 0.31, 0.16], [0.23, 0.58, 0.23]], 4, '#fff8d6')
    hull.triangle([-0.24, 0.23, 0], [0.23, 0.23, 0], [0, 0.58, 0], '#ffeab8')
    return hull.mesh(fleet)
  })
  const hens = [0, 1, 2].map(() => bird(parent, false))
  let t = 0
  return (s, dt, x, reduce, hero, p) => {
    if (!reduce) t += dt
    // The miller stops apologizing once the wheel turns.
    fleet.visible = !repaired(p)
    sails.rotation.z = 0.42 - t * 0.24
    const passing = fleet.visible ? afloat(t) : []
    for (const boat of boats) boat.visible = false
    for (const { n, x, s } of passing) {
      boats[n].visible = true
      boats[n].position.set(x, -0.24, -s)
    }
    // The knight can look at one from the bank.
    if (hero) hero.boats = passing
    hens.forEach((hen, j) => {
      const u = t * 0.74 + j * 1.75
      hen.position.set(5 + j + Math.sin(u), 0.18, -12 - Math.cos(u) * 0.63)
      hen.rotation.y = u
      hen.rotation.z = -Math.max(0, Math.sin(u * 6)) * 0.51
    })
  }
}
