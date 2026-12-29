import * as T from 'three'
import { Cut } from '../paper.js'
import { tuning } from '../tuning.js'

const warning = new T.MeshBasicMaterial({
  color: 0xfc4924,
  opacity: 0.65,
  transparent: true,
  side: T.DoubleSide,
  depthWrite: false,
})
export const swoosh = new T.MeshBasicMaterial({
  color: 0xffdd84,
  opacity: 0.79,
  transparent: true,
  side: T.DoubleSide,
  depthWrite: false,
})
const chargePaint = new T.MeshBasicMaterial({
  vertexColors: true,
  transparent: true,
  opacity: 0.72,
  side: T.DoubleSide,
  depthWrite: false,
})

// A red lane, one unit long, that starts at the enemy.
function lane(parent) {
  const strip = new Cut()
  const r = tuning.hazards.chargeRadius
  // Cut in short lengths so that it can bend over a hill.
  const lengths = Array.from({ length: 12 }, (_, i) => [i / 12, (i + 1) / 12])
  for (const [a, b] of lengths) strip.quad([-r, 0, a], [r, 0, a], [r, 0, b], [-r, 0, b], '#cc1424')
  for (const side of [-1, 1]) {
    const x = side * r, edge = side * (r - 0.06)
    for (const [a, b] of lengths) strip.quad([x, 0, a], [edge, 0, a], [edge, 0, b], [x, 0, b], '#ff8642')
    for (const z of [0.27, 0.51, 0.75]) {
      const tip = side * 0.46
      strip.quad([tip, 0, z], [0, 0, z + 0.06], [0, 0, z + 0.09], [tip, 0, z + 0.03], '#ffdd87')
    }
  }
  const m = strip.mesh(parent, 0, 0.09, 0, chargePaint, false)
  m.visible = false
  return m
}
// A red circle as wide as the enemy's reach.
function circle(parent, r) {
  const m = new T.Mesh(new T.RingGeometry(r - 0.095, r, 42), warning)
  parent.add(m)
  m.rotation.x = -Math.PI / 2
  m.position.y = 0.081
  m.visible = false
  return m
}
export const warnings = { circle, lane, none: () => null }

export const faceKnight = (f, p) => Math.atan2(p.x - f.x, f.s - p.s)
// Hold the line of a charge or gust, which is a unit vector, once it has been chosen.
export const facePath = (path, f, p) => (path ? Math.atan2(path.x, -path.s) : faceKnight(f, p))

function layLane(f, lane, path, length) {
  if (!path || f.wind <= 0) return false
  lane.rotation.y = f.root.rotation.y
  lane.scale.z = length
  return true
}
export const chargeLane = (f, lane) => layLane(f, lane, f.charge, f.charge?.length + 1.2)
export const gustLane = (f, lane) => layLane(f, lane, f.gust, f.range)
