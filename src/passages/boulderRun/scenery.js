import { Plane, Vector3 } from 'three'
import { Cut, paper, choose, gold, group, random, shadow } from '../../paper.js'
import { furnish } from '../../clearings/oldQuarry/camp.js'
import { mesa, rails, trails } from '../../clearings/oldQuarry/layout.js'
import { sheet, torn, sunlit, receding, star } from '../../clearings/oldQuarry/stone.js'
import { boulderRun } from './area.js'
import { bays, broken, lanes, danger, crossing, gaps, height, pitch, inBay, pile, source, along, bed, bin } from './visit.js'

const slate = '#41445f', brass = '#c99a45', foil = '#ffe39a', teal = '#48847e'
const stone = ['#83677b', '#b98276', '#c99577', '#dba887']
const timber = '#704238'

function stripe(m, x, y, z, width) {
  m.box(x, y, z, width, 0.32, 0.15, gold)
  for (let u = 0.2; u < width; u += 0.38)
    m.box(x + u - width / 2, y, z, 0.16, 0.35, 0.16, slate, -0.4)
}

// Continue the actual camp rails through the north gate onto the trestle.
const gate = 5.5
function camp(parent, r) {
  const [[x, s]] = trails.boulderRun
  const terrace = group(parent, -x, 0, s - gate)
  const m = new Cut()
  for (let k = 0; k < 10; k++) {
    const shape = { ...mesa, width: mesa.width + k * 0.75, depth: mesa.depth + k * 0.6 }
    sheet(m, r, torn(r, shape, 60, 0.35), -2 * (k + 1), -2 * k, k > 3 ? receding : sunlit,
      { foil: 0.18, top: k ? undefined : '#d3a17f' })
  }
  // Worn ground and the two short lengths of rope around the camp overlook.
  for (let i = 0; i < 340; i++) {
    const u = x + r() * 10 - 5, v = s - r() * 5
    const d = 0.1 + r() * 0.25
    m.rings(u, 0.005, -v, [[0, d, d * 0.65], [0.01, d * 0.96, d * 0.62]], 6,
      Math.abs(u - x) < 1.5 ? '#e6bf98' : choose(r, stone.slice(1)), r())
  }
  for (const line of [[[3.6, 18.4], [5, 18.4], [6.4, 18.3]], [[11.6, 18.1], [13, 17.4], [14.4, 16.5], [15.4, 15]]]) {
    line.forEach(([u, v], i) => {
      m.box(u, 0.5, -v, 0.16, 1.05, 0.16, timber)
      m.box(u, 1.05, -v, 0.22, 0.08, 0.22, brass)
      if (!i) return
      const [a, b] = line[i - 1]
      const point = t => [a + (u - a) * t, 0.86 - 0.8 * t * (1 - t), -b - (v - b) * t]
      for (let k = 0; k < 5; k++) m.beam(point(k / 5), point((k + 1) / 5), 0.035, '#e8d2aa', 4)
    })
  }
  m.mesh(terrace)
  const props = group(terrace)
  furnish(props, r)
  for (const child of props.children)
    if (child.name === 'barrier' && child.position.x === x) child.visible = false
  // Cut away only the overhead timber once the camera looks through it.
  const ceiling = new Plane(new Vector3(0, -1, 0), 10)
  const cutaway = paper.clone()
  cutaway.clippingPlanes = [ceiling]
  props.traverse(obj => { if (obj.material === paper) obj.material = cutaway })
  return ceiling
}

// Keep the sandstone strata level. The shelves on the open side are well below the rails.
function pit(parent, r) {
  const m = new Cut()
  m.box(0, -32, -28, 120, 1, 130, slate)
  for (let s = 13; s < 80; s += 8) {
    for (const side of [-1, 1]) {
      const top = Math.round(height(s) / 2) + (side > 0 ? 3 : -2)
      for (let k = -16; k < top; k++) {
        const inset = Math.max(0, k - top + 6) * (side > 0 ? 0.95 : 0.65)
        const shape = { x: side * (12 + inset + r()), s, width: 8, depth: 5.5 }
        sheet(m, r, torn(r, shape, 18), k * 2, k * 2 + 2, k < top - 3 ? receding : sunlit, { foil: 0.33 })
      }
    }
  }
  m.mesh(parent)
}

// Bend the batched deck and gap stripes before Cut computes the face normals.
function grade(m) {
  for (let i = 0; i < m.pos.length; i += 3) m.pos[i + 1] += height(-m.pos[i + 2])
  return m
}

function quarry(parent, r) {
  const m = new Cut()
  for (let s = 7; s < 70; s += 0.5) {
    if (broken(s + 0.25)) continue
    const z = -s - 0.25, w = inBay(s + 0.25) ? 8 : 3.4
    m.box(0, -0.6, z, w, 1, 0.5, '#90615b')
    m.box(0, -0.11, z, w, 0.22, 0.49, choose(r, stone.slice(1)))
    for (const side of [-1, 1]) {
      if (w === 8) m.box(side * 2.85, -0.02, z, 2.2, 0.08, 0.47, teal)
    }
  }
  // Match the camp track in oldQuarry/camp.js, down to the sleeper spacing.
  const join = gate + rails[0][1] - trails.boulderRun[0][1]
  for (const [from, to] of [[join, gaps[0] - 1], [gaps[0] + 1, gaps[1] - 1], [gaps[1] + 1, 70]]) {
    for (let s = from + 0.62; s < to - 0.12; s += 0.62)
      m.box(0, 0.035, -s, 1.5, 0.05, 0.24, choose(r, ['#7a4a3a', '#8b5540', '#6d4038']), 0, 0, (r() - 0.5) * 0.1)
    for (const x of [-0.48, 0.48])
      for (let s = from; s < to; s += 0.5)
        m.beam([x, 0.11, -s], [x, 0.11, -Math.min(to, s + 0.5)], 0.05, '#6d6578', 4)
  }
  for (const side of [-1, 1]) {
    for (let s = 10; s < 70; s += 4) {
      m.box(side * 1.35, -4, -s, 0.32, 6.9, 0.36, timber)
      m.beam([side * 1.35, -4, -s], [side * 1.35, -0.7, -s - 4], 0.18, brass, 4)
    }
    for (const s of bays) {
      for (const t of [-1, 1]) {
        m.box(side * 3.9, 0.56, -s + t, 0.19, 1.25, 0.19, timber)
        m.tube(side * 3.9, 1.15, -s + t, 0.18, 0.24, foil)
        m.box(side * 2.9, 0.27, -s + t, 2, 0.22, 0.14, teal)
      }
      m.box(side * 3.9, 0.84, -s, 0.16, 0.2, 2, teal)
      star(m, side * 2.74, 0.04, -s, 0.65, foil)
    }
    for (const at of gaps) {
      m.box(0, 0.025, -at + side * 1.18, 3.32, 0.04, 0.33, gold)
      for (let x = -1.5; x <= 1.5; x += 0.38)
        m.box(x, 0.05, -at + side * 1.18, 0.16, 0.02, 0.34, slate, 0, 0, 0.4)
    }
  }
  const arch = new Cut(), s = boulderRun.length
  for (const side of [-1, 1]) {
    arch.box(side * 2, 2, -s, 0.4, 4, 0.4, teal)
    arch.beam([side * 2, 3.8, -s], [0, 5.3, -s], 0.24, timber, 4)
  }
  arch.box(0, 3.85, -s, 4.9, 0.35, 0.5, brass)
  grade(m).mesh(parent)
  return grade(arch).mesh(parent)
}

// A covered feed, lifting stop and open catch bin for each straight run.
function chute(parent, lane, r) {
  const m = new Cut(), stop = new Cut()
  const at = (x, h = 0, offset = 0) => [x, bed(lane, x) + h, -along(lane, x) + offset]
  const board = (x, h, w, d, color) => m.box(...at(x, h), w, 0.2, d, color, 0.31, 0, -0.23)
  for (let x = 1.85; x < 10; x += 0.32)
    board(x, -0.13, 0.36, 3, choose(r, [timber, '#9a5b38', '#b57c53']))
  for (const side of [-1, 1]) {
    const z = side * 1.45
    m.beam(at(1.85, 0.2, z), at(9, 2, z), 0.19, teal, 4)
    for (const x of [3.15, 6, 8.6]) {
      m.box(...at(x, -1.5, z), 0.3, 9.6, 0.3, timber)
      m.box(...at(x, 3.3, z), 0.42, 0.25, 0.42, brass)
    }
    m.beam(at(3.15, -2.3, z), at(6, 0, z), 0.17, brass, 4)
    m.beam(at(6, 1.5, z), at(9, 1.5, z), 1.08, '#583c44', 4)
  }
  // Back wall and roof conceal the next load until it emerges.
  m.box(...at(8.35, 1.45), 0.28, 3.1, 3.4, '#302439')
  board(7.45, 3, 3.65, 3.75, teal)
  m.box(...at(3.15, 3.1), 0.42, 0.38, 3.4, teal)
  const gate = group(parent, ...at(3.15))
  gate.rotation.y = Math.PI / 2
  stripe(stop, 0, 0.45, 0, 3)
  stripe(stop, 0, 1.08, 0, 3)
  for (const side of [-1, 1]) stop.box(1.2 * side, 1.4, 0, 0.16, 2.6, 0.18, brass)
  stop.mesh(gate)
  // The apron continues over the edge, leaving the drop inside the bin.
  for (let x = -1.82; x > -3.35; x -= 0.28)
    m.box(...at(x, -0.13), 0.31, 0.18, 2.8, timber, 0.1, 0, -0.23)
  const [x, y, z] = at(bin)
  for (const side of [-1, 1]) {
    m.box(x, y - 2, z + side * 1.6, 4.3, 3.4, 0.22, teal)
    m.box(x + side * 2, y - 2, z, 0.26, 3.4, 3.3, timber)
    m.box(x, y - 0.32, z + side * 1.6, 4.35, 0.2, 0.27, brass)
    m.box(x + side * 2, y - 0.32, z, 0.32, 0.2, 3.45, brass)
    m.beam([x, y - 3, z + side], [-1.4, y - 1.4, z + side], 0.19, timber, 4)
  }
  m.box(x, y - 3.6, z, 4.3, 0.3, 3.3, '#302439')
  // A trackside signal on either side of the crossing, readable from both ends.
  const signals = [group(parent), group(parent)]
  for (const side of [-1, 1]) {
    if (side < 0 && (lane === crossing || lane === pile)) continue
    const z = -lane + side * 1.85
    m.box(1.63, height(-z) + 0.74, z, 0.14, 1.48, 0.14, timber)
    m.box(1.63, height(-z) + 1.45, z, 0.52, 0.62, 0.36, slate)
    for (const [i, color] of ['#75f5af', '#ff4820'].entries()) {
      const lens = new Cut()
      // Cut.beam caps only its far end. Face a filled lens out of each side.
      for (const face of [-1, 1])
        lens.beam([1.63, height(-z) + 1.45, z], [1.63, height(-z) + 1.45, z + face * 0.25], 0.22, color, 10)
      lens.mesh(signals[i], 0, 0, 0, 'light')
    }
  }
  m.mesh(parent)
  let barrier
  if (lane === crossing || lane === pile) {
    const rail = new Cut()
    barrier = group(parent, -1.6, height(lane - 1.85) + 0.85, -lane + 1.85)
    stripe(rail, 1.6, 0, 0, 3.2)
    rail.mesh(barrier)
  }
  const dust = group(parent, x, y, z)
  const grit = new Cut()
  for (let i = 0; i < 18; i++)
    grit.box(r() * 2.6 - 1.3, r() * 1.7, r() * 2 - 1, 0.22, 0.19, 0.22, choose(r, stone), r())
  grit.mesh(dust)
  return { gate, dust, signals, barrier, base: gate.position.y, floor: y }
}

function placeStone(mesh, b) {
  mesh.position.set(b.x, b.y + 1.32, -b.s)
  const angle = (source - b.x) / 1.2
  mesh.rotation.set(-0.23 * angle, 0, angle)
}

export function scenery(parent) {
  const r = random(4314)
  const ceiling = camp(parent, r)
  pit(parent, r)
  const arch = quarry(parent, r)
  const chips = Array.from({ length: 24 }, (_, i) => {
    const m = new Cut(), size = 0.32 + r() * 0.29
    m.rings(0, 0, 0, [[0, size], [size, size * 0.92], [size * 1.32, size * 0.52]], 6,
      [choose(r, stone), i % 4 ? '#dfac8d' : foil], r())
    const x = (i % 6 - 2.5) * 0.56
    return { mesh: m.mesh(parent), x, y: Math.floor(i / 12) * 0.54, z: -pile + (i % 12 < 6 ? -0.36 : 0.36), speed: 3 + r() * 5 }
  })
  const balls = lanes.map(lane => {
    const m = new Cut()
    m.rings(0, 0, 0, [[-1.2, 0.4], [-0.8, 0.96], [-0.12, 1.24], [0, 1.26], [0.72, 1], [1.2, 0.48]],
      10, [slate, '#72566b', foil, '#916576', '#b98276'])
    const mesh = m.mesh(parent), incoming = mesh.clone()
    parent.add(incoming)
    return { mesh, incoming, shade: shadow(parent, 0, 0, 3.8), ...chute(parent, lane, r) }
  })
  const pebbles = Array.from({ length: lanes.length * 6 }, (_, index) => {
    const i = index % 6
    const m = new Cut(), size = [0.19, 0.14, 0.22, 0.16, 0.21, 0.13][i]
    m.rings(0, 0, 0, [[-size, size * 0.5], [0, size], [size, size * 0.55]],
      6, [slate, i % 2 ? '#dba887' : '#917282'], r())
    return { mesh: m.mesh(parent), shade: shadow(parent, 0, 0, size * 3), size }
  })
  return (state, reduce) => {
    ceiling.constant = !state.turned && state.p.s > gate + 0.8 ? 2.6 : 10
    arch.visible = !state.turned
    for (const { mesh, shade } of pebbles) mesh.visible = shade.visible = false
    let index = 0
    for (const { x, s, y, i } of state.pebbles) {
      const { mesh, shade, size } = pebbles[index++]
      const bounce = reduce ? 0 : 0.15 * Math.abs(Math.sin(x * 2 + i))
      mesh.visible = true
      mesh.position.set(x, y + 0.12 + size + bounce, -s)
      if (!reduce) mesh.rotation.set(0, i, (source - x) / size)
      shade.visible = !broken(s) && Math.abs(x) < 1.6
      shade.position.set(x, height(s) + 0.1, -s)
      shade.rotation.x = -Math.PI / 2 + pitch(s)
    }
    for (const { mesh, x, y, z, speed } of chips) {
      const t = state.clear ? 1 - state.debris : 0
      mesh.visible = !state.clear || (!reduce && t < 1)
      mesh.position.set(x - speed * t, height(pile) + y + speed * t - 13 * t * t, z + x * t)
      mesh.rotation.z = speed * t
    }
    balls.forEach(({ mesh, incoming, shade, gate, base, floor, dust, signals, barrier }, i) => {
      const machine = state.machines[i], b = machine.ball
      signals[1].visible = machine.blocked || danger(machine)
      signals[0].visible = !signals[1].visible
      if (barrier) {
        const lift = machine.blocked ? 0 : Math.min(1, Math.max(0, ((machine.clock ?? 4) - 2.3) * 5))
        barrier.rotation.z = (reduce && !machine.blocked ? 1 : lift) * Math.PI / 2
      }
      gate.position.y = base + machine.gate * 2.4
      const recoil = reduce ? 0 : machine.recoil / 0.2
      gate.position.x = 3.15 - 0.13 * recoil * Math.cos((1 - recoil) * Math.PI * 2)
      dust.visible = machine.dust > 0 && !reduce
      const t = 1 - machine.dust / 0.65
      dust.position.y = floor + 4 * t - 6 * t * t
      dust.scale.setScalar(0.7 + t)
      incoming.visible = !!machine.incoming
      if (machine.incoming) placeStone(incoming, machine.incoming)
      mesh.visible = shade.visible = !!b
      if (!b) return
      placeStone(mesh, b)
      shade.position.set(b.x, b.y + 0.13, -b.s)
      shade.rotation.x = -Math.PI / 2 + pitch(b.s)
      shade.visible = Math.abs(b.x) < 1.7
    })
  }
}
