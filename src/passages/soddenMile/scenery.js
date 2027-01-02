import { DoubleSide, MeshStandardMaterial } from 'three'
import { Cut, TAU, choose, clamp, group, random } from '../../paper.js'
import { passageCenter, rise } from '../../passages.js'
import { appleTree } from '../../clearings/orchard/diorama.js'
import { paperBoat, reedHut, rushlight } from '../../clearings/reeds/craft.js'
import { bulrush, deadTree, gilt, glints, greens, grey, inkwell, lily, pulp, reeds, shade, timber, water } from '../../clearings/reeds/plants.js'
import { willowTree } from '../willowLane/scenery.js'
import { hung } from '../../looks/wasps.js'
import { soddenMile } from './area.js'

// The post road, where it's still a road. The water stands a hand's width below it, and over it in the dips.
const level = soddenMile.water, verge = 5.5, bed = -1.5
const smooth = t => clamp(t, 0, 1) ** 2 * (3 - 2 * clamp(t, 0, 1))
// How much of the lane up to the orchard there is at `s`. It leaves on the left.
const lane = (area, s) => 1 - smooth((Math.abs(s - area.spur) - 2.2) / 2.6)
const wet = (area, s) => rise(area, s) < level + 0.04

function milestone(m, r, x, y, z, turn) {
  const sin = Math.sin(turn), cos = Math.cos(turn), at = (u, v, w) => [x + u * cos + w * sin, y + v, z + w * cos - u * sin]
  m.rings(x, y, z, [[-0.3, 0.46, 0.3], [0, 0.42, 0.26], [0.72, 0.38, 0.23], [0.98, 0.25, 0.16], [1.04, 0.08, 0.06]], 8, ['#a3aba2', '#b9c2b2', '#c9d0c0'], turn)
  // A pulp-white face, and his own handwriting.
  m.quad(at(-0.27, 0.2, 0.27), at(0.27, 0.2, 0.27), at(0.25, 0.78, 0.255), at(-0.25, 0.78, 0.255), pulp)
  for (let j = 0; j < 4; j++) {
    const wide = j === 3 ? 0.1 : 0.17 + r() * 0.05, h = 0.68 - j * 0.115
    m.quad(at(-wide, h - 0.03, 0.277), at(wide, h - 0.03, 0.277), at(wide, h, 0.275), at(-wide, h, 0.275), '#3d4468')
  }
  for (let j = 0; j < 5; j++) { const a = r() * TAU; m.blade([x + Math.sin(a) * 0.4, y, z + Math.cos(a) * 0.3], [x + Math.sin(a) * 0.55, y + 0.3 + r() * 0.2, z + Math.cos(a) * 0.45], 0.05, choose(r, greens)) }
}

// Poles that show where the road is, for when it isn't.
function marker(m, r, x, z) {
  const lean = (r() - 0.5) * 0.14
  m.beam([x, bed, z], [x + lean, 0.95, z], 0.06, choose(r, grey), 6, 0.05)
  m.beam([x + lean * 0.8, 0.72, z], [x + lean, 0.97, z], 0.072, pulp, 6)
  m.beam([x + lean * 0.7, 0.6, z], [x + lean * 0.74, 0.66, z], 0.07, '#d8c27a', 6)
}

// A paper nest, chewed from whatever was going. Its stripes are old letters.
function hive(parent, r, x, y, z) {
  const g = group(parent, x, y, z), m = new Cut(), tones = [pulp, '#e6d5ab', '#d9c48f', '#c9b9a0', '#efe0b8', '#b8ab95']
  g.name = 'hive'
  m.beam([0, 0.75, 0], [0, 1.5, 0], 0.035, '#8a6a45', 5)
  const shape = [[-0.62, 0.16], [-0.5, 0.33], [-0.24, 0.5], [0.06, 0.55], [0.34, 0.47], [0.6, 0.3], [0.78, 0.08]]
  m.rings(0, 0, 0, shape, 13, tones)
  // Flaps where one layer laps over the next, with a few words on some.
  for (let j = 0; j < 46; j++) {
    const a = r() * TAU, h = -0.44 + r() * 1, wide = 0.55 * Math.sqrt(Math.max(0.05, 1 - ((h - 0.05) / 0.75) ** 2)), out = [Math.sin(a), 0, Math.cos(a)]
    m.blade([out[0] * wide * 0.96, h + 0.12, out[2] * wide * 0.96], [out[0] * (wide + 0.06), h - 0.12, out[2] * (wide + 0.06)], 0.13, choose(r, tones), [0, 0, 0], out)
    if (j % 6 === 0) m.box(out[0] * (wide + 0.05), h, out[2] * (wide + 0.05), 0.13, 0.014, 0.014, '#3d4468', 0, 0, a)
  }
  m.rings(0, -0.64, 0.02, [[0, 0.13], [0.03, 0.17], [0.05, 0.12]], 10, inkwell)
  m.mesh(g)
  return g
}

// Three poles lashed across the road, and a board that has been turned over.
function shut(parent, r, x, y, z) {
  const g = group(parent, x, y, z), m = new Cut()
  g.name = 'shut'
  for (const k of [-3.4, -1.1, 1.1, 3.4]) m.beam([k, -0.2, 0], [k + 0.06, 1.16, 0], 0.085, timber, 6)
  for (const h of [0.42, 0.88]) m.beam([-3.8, h, 0.05], [3.8, h + 0.06, 0.05], 0.06, '#b58845', 5)
  m.beam([-3.3, 0.2, -0.04], [3.3, 1, -0.04], 0.05, '#c2964f', 5)
  m.box(0, 0.78, 0.13, 1.5, 0.62, 0.06, '#c2964f')
  m.box(0, 0.78, 0.165, 1.36, 0.5, 0.01, pulp)
  for (let j = 0; j < 3; j++) m.box(0, 0.92 - j * 0.14, 0.175, 1 - j * 0.24, 0.035, 0.006, '#3d4468')
  m.mesh(g)
}

// Where the lane goes up to the orchard. Its gate stands open.
function gateway(parent, area, r) {
  const mid = passageCenter(area.length, area.spur, area.waves), g = group(parent, mid, 0, -area.spur), m = new Cut()
  g.name = 'fieldGate'
  for (const k of [-1, 1]) {
    m.box(-5.4, 0.62, k * 1.45, 0.24, 1.3, 0.24, timber)
    m.rings(-5.4, 1.27, k * 1.45, [[0, 0.19], [0.1, 0.13], [0.16, 0.02]], 6, '#8a6a45')
  }
  // Swung back against the hedge.
  for (const h of [0.3, 0.62, 0.94]) m.beam([-5.45, h, -1.5], [-7.6, h + 0.02, -2.6], 0.055, '#a3794a', 5)
  m.beam([-5.45, 0.3, -1.5], [-7.6, 0.96, -2.6], 0.045, '#a3794a', 4)
  for (let j = 0; j < 46; j++) m.box(-4.2 - r() * 15, 0.02 + Math.max(0, 0), (r() - 0.5) * 2, 0.3 + r() * 0.4, 0.012, 0.16 + r() * 0.2, choose(r, ['#c9a86a', '#b99757', '#d8bd84']), 0, 0, r() * TAU)
  m.mesh(g)
  const trees = group(parent, 0, 0, 0)
  for (const [off, ds, size] of [[-10, 4.4, 1], [-10.5, -4.6, 0.95], [-15, 5, 1.1], [-15.6, -4.8, 1.05]]) appleTree(trees, { x: mid + off, s: area.spur + ds, size }, r)
}

const film = () => new MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: 0.66, roughness: 0.55, flatShading: true, side: DoubleSide, depthWrite: false })

export const sodden = {
  flowerDensity: 0,
  land(area, off, s) {
    const y = rise(area, s), away = Math.abs(off) - verge, k = off < 0 ? lane(area, s) : 0
    if (away <= 0) return y
    // The lane is dry all the way, and widens into the bottom of the orchard.
    const meadow = off < 0 ? smooth((-off - 7) / 5) * (1 - smooth((Math.abs(s - area.spur) - 9) / 6)) : 0
    return y + (bed - y) * smooth(away / 2.6) * (1 - Math.max(k, meadow))
  },
  turf(off, s, area) {
    if (off < -verge && Math.max(lane(area, s), Math.abs(s - area.spur) < 11 ? smooth((-off - 7) / 5) : 0) > 0.5) return '#a9ad55'
    return wet(area, s) ? '#8b7b4b' : Math.abs(off) > verge ? '#8f7c48' : '#a5a058'
  },
  bare: (off, s, area) => wet(area, s) || Math.abs(off) > verge + 0.3 && !(off < 0 && lane(area, s) > 0.6),
  stretch({ parent, area, start, step, r, m, details, mid, y }) {
    const dry = s => !wet(area, s)
    for (let s = start; s < start + step - 0.01; s += 0.5) {
      const inLane = lane(area, s) > 0.05 || Math.abs(s - area.spur) < 11
      for (const side of [-1, 1]) {
        // Low where the road is, and taller the further off it stands.
        for (const [near, far, tall, chance] of [[5.9, 7.4, 0.9, 0.62], [7.4, 11, 1.7, 0.8], [11, 20, 2.5, 0.9]]) {
          if (r() > chance) continue
          const off = near + r() * (far - near), x = mid(s) + side * off, z = -s - r() * 0.5
          if (side < 0 && inLane && (lane(area, s) > 0.05 || off > 7)) continue
          // Open water here and there, so the reeds stand in beds.
          if (off > 7.4 && Math.sin(s * 0.19 + side) + Math.sin(off * 0.5 + s * 0.07) > 0.75) continue
          if (r() < 0.2) bulrush(details, r, x, level - 0.1, z, tall * 1.05)
          else reeds(details, r, x, level - 0.1, z, tall * (0.8 + r() * 0.4), 5, r() < 0.3 ? gilt : r() < 0.35 ? shade : greens, r() < 0.4 ? '#c9a35a' : null)
        }
        // Tufts that have got up through the edge of the road.
        if (r() < (dry(s) ? 0.5 : 0.22)) reeds(details, r, mid(s) + side * (4.6 + r() * 0.8), y(s), -s, 0.4 + r() * 0.35, 4, greens, null)
      }
      if (r() < 0.55) {
        const side = r() < 0.5 ? -1 : 1, off = 6.4 + r() * 8
        if (!(side < 0 && inLane)) lily(details, mid(s) + side * off, level + 0.01, -s, 0.24 + r() * 0.34, r() * TAU, r() < 0.25 ? choose(r, ['#b9a3cf', pulp, '#e9d08a']) : null)
      }
    }
    for (const [from, to] of area.dips) for (let s = from + 1; s <= to - 0.5; s += 3)
      if (s >= start && s < start + step) for (const side of [-1, 1]) marker(details, r, mid(s) + side * (area.width + 0.3), -s)
    for (const [type, x, s] of area.points) if (type === 'milestone' && s >= start && s < start + step) milestone(m, r, mid(s) + x, y(s), -s, -Math.sign(x) * 0.5)
    // A willow for each nest, with the limb it hangs from.
    for (const [type, x, s] of area.foes) {
      if (type !== 'wasps' || s < start || s >= start + step) continue
      const side = Math.sign(x), root = mid(s) + side * 8.6, z = -s - 0.6, hook = [mid(s) + x, hung + 1.5, -s]
      willowTree(details, root, z, r, 1.15)
      details.beam([root, 2.4, z], [root - side * 2.6, hook[1] + 0.5, z + 0.2], 0.2, '#6f5a48', 7, 0.13)
      details.beam([root - side * 2.6, hook[1] + 0.5, z + 0.2], hook, 0.13, '#6f5a48', 6, 0.06)
      details.beam(hook, [hook[0] - side * 0.9, hook[1] + 0.35, hook[2] + 0.2], 0.05, '#6f5a48', 5, 0.01)
      for (let j = 0; j < 12; j++) {
        const k = r(), p = [root - side * (2.6 + k * 3.2), hook[1] + 0.3 - k * 0.3, z + 0.2 + (r() - 0.5) * 0.5]
        details.blade(p, [p[0] + (r() - 0.5) * 0.3, p[1] - 0.6 - r() * 0.9, p[2]], 0.12, choose(r, ['#99b543', '#acc747', '#668b37']), [0, 0, 0.1])
      }
    }
    // Things the water has brought down, and a willow or two with nobody in it.
    if (start % 24 === 8 && start > 0) willowTree(details, mid(start + 3) + (start % 48 ? 12.5 : -13), -start - 3, r, 1.2)
  },
  ends(parent, area) {
    const r = random(5901), mid = s => passageCenter(area.length, s, area.waves), { length } = area
    water(parent, r, {
      x: [-58, 58], z: [-length - 44, 44], y: level - 0.02, cell: 2.3,
      depth: (x, z) => clamp(Math.abs(x - mid(-z)) * 0.05 - 0.1 + 0.16 * Math.sin(x * 0.4 + z * 0.3), 0, 1),
      // The road and the lane are cut out of it. A thinner sheet lies over the dips.
      skip: (x, z) => Math.abs(x - mid(-z)) < verge + 0.7 || x < mid(-z) && Math.abs(-z - area.spur) < 9,
    })
    const over = new Cut(), paint = film()
    for (const [from, to] of area.dips) for (let s = from - 1; s < to + 1; s += 1.1) for (let k = -5; k < 5; k++) {
      const p = (u, v) => [mid(v) + u * (verge + 1.6) / 5, level + 0.03 * Math.sin(u * 2.1 + v * 1.3), -v], v = Math.min(to + 1, s + 1.1)
      const tone = () => choose(r, ['#8fc9b2', '#79b8a4', '#a6d3bd', '#6cae9d'])
      over.triangle(p(k, s), p(k + 1, s), p(k + 1, v), tone())
      over.triangle(p(k, s), p(k + 1, v), p(k, v), tone())
    }
    const pool = over.mesh(parent, 0, 0, 0, paint, false)
    pool.name = 'flood'
    // Under any warning that lies on it.
    pool.renderOrder = -1
    const sky = glints(parent, r, 560, r => { const s = -20 + r() * (length + 40), x = mid(s) + (r() - 0.5) * 50; return Math.abs(x - mid(s)) < verge && !wet(area, s) || x < mid(s) && Math.abs(s - area.spur) < 10 ? null : [x, -s] }, level + 0.03)
    const hives = area.foes.flatMap(([type, x, s, { rush } = {}], n) => type === 'wasps' ? [{ id: area.path + '-' + n, rush, g: hive(parent, r, mid(s) + x, hung, -s), x }] : [])
    const posts = area.points.filter(([type]) => type === 'rush').map(([, x, s], n) => ({
      id: area.id + 'rush' + n, x: mid(s) + x, z: -s, burn: rushlight(parent, mid(s) + x, rise(area, s), -s), nest: hives.find(o => o.rush === area.id + 'rush' + n),
    }))
    // Smoke, in scraps, which goes to the nest it's for.
    for (const o of posts) o.smoke = Array.from({ length: 12 }, (_, j) => {
      const m = new Cut()
      m.blade([-0.24, 0, 0], [0.24, 0.08, 0], 0.17, j % 3 ? pulp : '#e6ecd8', [0, 0.05, 0], [0, 0, 1])
      return m.mesh(parent, 0, 0, 0, 'light', false)
    })
    gateway(parent, area, r)
    // Just out of the knight's reach. The road is solid for a step beyond its end.
    if (area.shut) shut(parent, r, mid(length), 0, -length - 1.7)
    reedHut(parent, r, mid(0) - 11, 0.1, 5, { turn: 0.5, size: 0.95 })
    reedHut(parent, r, mid(length) + 12, 0.1, -length - 16, { turn: -0.4 })
    for (const [x, s, h, nests] of [[-26, 12, 9, [[1, 0.66, 1]]], [27, 34, 10, [[-1, 0.7, 1.1]]], [24, 74, 8.5, []], [-25, 92, 10, [[1, 0.62, 1], [-1, 0.82, 0.8]]], [-14, 128, 9, [[1, 0.7, 1]]]])
      deadTree(parent, r, x, level - 0.3, -s, h, nests)
    const boats = [26, 31, 72, 84].map((s, j) => { const m = new Cut(); paperBoat(m, 0, 0, 0, 0.36, j, j % 2 ? pulp : '#e9dcb4'); return { s, mesh: m.mesh(parent) } })
    const ripples = [0, 1, 2].map(() => {
      const m = new Cut()
      for (let j = 0; j < 18; j++) { const p = k => [Math.sin(k * TAU / 18), 0, Math.cos(k * TAU / 18)]; m.beam(p(j), p(j + 0.86), 0.02, '#e6f3dd', 3) }
      return m.mesh(parent, 0, 0, 0, 'light', false)
    })
    let t = 0, moved = 0, was
    return (s, dt, reduce, p, x = 0, hero) => {
      t += reduce ? 0 : dt
      const mile = hero?.mile, here = wet(area, s)
      for (const o of hives) {
        const live = mile?.nests.find(f => f.id === o.id), alarm = live?.hp ? live.awake ? 1 : live.alarm : 0
        o.g.rotation.z = reduce ? 0 : 0.03 * Math.sin(t * 1.3 + o.x) + 0.09 * alarm * Math.sin(t * 38)
        o.g.scale.setScalar(1 + (reduce ? 0.1 : 0.05 + 0.05 * Math.sin(t * 20)) * alarm)
      }
      for (const o of posts) {
        const lit = !!p?.flags[o.id]
        o.burn(lit, t, reduce)
        o.smoke.forEach((mesh, j) => {
          const k = reduce ? (j + 0.5) / 12 : (t * 0.13 + j / 12) % 1, to = o.nest.g.position
          mesh.visible = lit
          mesh.position.set(o.x + (to.x - o.x) * k + 0.3 * Math.sin(k * 9 + j), 1.7 + (to.y - 1.6) * Math.sqrt(k) + 0.14 * Math.sin(k * 12 + j), o.z + (to.z - o.z) * k)
          mesh.rotation.set(k * 5, j + k * 3, k * 4)
          mesh.scale.setScalar(Math.min(1, k * 6, (1 - k) * 5) * 1.25)
        })
      }
      // Rings spread from the knight's boots, faster while they walk.
      const step = was ? Math.hypot(x - was.x, s - was.s) : 0
      was = { x, s }
      moved += reduce ? 0 : Math.min(0.4, step) * 0.34 + dt * 0.25
      ripples.forEach((mesh, j) => {
        const k = (moved + j / 3) % 1
        mesh.visible = here
        mesh.position.set(x, level + 0.05, -s)
        mesh.scale.set(0.35 + k * 1.3, 1 - k, 0.35 + k * 1.3)
      })
      boats.forEach(({ s, mesh }, j) => {
        mesh.position.set(mid(s) + (j % 2 ? -1 : 1) * (5.9 + 0.7 * Math.sin(t * 0.2 + j)), level + 0.02 + 0.02 * Math.sin(t * 1.5 + j), -s - Math.sin(t * 0.13 + j * 2))
        mesh.rotation.y = 0.5 * Math.sin(t * 0.24 + j)
      })
      if (!reduce) sky.position.x = 0.3 * Math.sin(t * 0.4)
    }
  },
}
