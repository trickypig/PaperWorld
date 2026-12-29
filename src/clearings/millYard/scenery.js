import { Cut, TAU, choose, random } from '../../paper.js'
import { house } from '../../village.js'
import { pond, race } from '../west/layout.js'
import { bird, oak, sack, wood } from '../west/farm.js'
import { mill } from '../west/mill.js'
import { landscape } from '../west/scenery.js'

export function yardScenery(parent) {
  const r = random(927), m = new Cut()
  landscape(parent, race, r)
  const roof = parent.getObjectByName('bridgeRoof')
  const spray = mill(parent, r)
  const cottage = house(parent, 12, -14, r)
  cottage.scale.setScalar(0.82)
  cottage.rotation.y = -0.14
  const smoke = Array.from({ length: 5 }, () => {
    const puff = new Cut()
    puff.rings(0, 0, 0, [[0, 0.15], [0.3, 0.46], [0.62, 0.24]], 6, '#ffefca')
    return puff.mesh(cottage)
  })
  for (const x of [-10.2, -7.8]) m.box(x, 1.87, -5, 0.29, 3.74, 0.32, wood)
  m.box(-9, 3.75, -5, 3.7, 0.33, 0.44, oak)
  m.tube(-9, 3.26, -5, 0.13, 0.5, wood)
  for (const side of [-1, 1]) m.box(-9 + side * 0.79, 4.12, -5, 1.97, 0.17, 1.2, '#397263', -side * 0.35)
  for (const x of [10, 11, 11.8]) sack(m, x, 0, -2)
  const { x, s, width, depth } = pond
  m.rings(x, 0, -s, [[0.01, width, depth], [0.04, width, depth]], 36, '#259eae')
  for (let j = 0; j < 48; j++) {
    const a = TAU * j / 48, u = width * Math.sin(a), v = depth * Math.cos(a)
    m.rings(x + u, 0, -s + v, [[0, 0.41], [0.2, 0.29], [0.26, 0.15]], 6,
      choose(r, ['#767767', '#938a62', '#849038']))
    if (j % 5 === 0) m.sprig(x + u, 0.15, -s + v, 0.74, '#668136')
    const d = r() * 0.9
    m.box(x + d * u, 0.05, -s + d * v, r() * 0.42 + 0.15, 0.01, 0.057, '#89dbd5')
  }
  m.mesh(parent)
  const ducks = [0, 1, 2].map(() => bird(parent, true))
  let t = 0
  return (s, dt, x, reduce) => {
    if (!reduce) t += dt
    const near = Math.abs(x - 6) < 2.4 && s > 6 && s < 15
    roof.scale.x += ((near ? 0.013 : 1) - roof.scale.x) * (reduce ? 1 : 1 - Math.exp(-dt * 16))
    roof.visible = roof.scale.x > 0.05
    spray.scale.y = 0.88 + Math.sin(14 * t) * 0.24
    smoke.forEach((puff, j) => {
      const u = (t * 0.22 + j / smoke.length) % 1
      puff.position.set(1.58 + 2 * u * u, cottage.userData.gable.y + u * 3.4, -3.1)
      puff.scale.setScalar(Math.sin(Math.PI * u))
    })
    ducks.forEach((duck, j) => {
      const u = t * 0.31 - j * 0.38
      duck.position.set(pond.x + 3 * Math.sin(u), 0.07 + Math.sin(5 * u) * 0.03, -pond.s + 1.1 * Math.cos(u))
      duck.rotation.y = -u
    })
  }
}
