import { Vector3 } from 'three'
import { Cut, TAU, choose, clamp, cream, glow, group, random } from '../../../paper.js'
import { wayOut } from '../../../wayOut.js'
import { skies } from '../../../skies.js'
import { hook, otter } from '../../../actors/otter.js'
import { onTheInk } from '../../../clearings/heronry/birds.js'
import { boardwalk, paperBoat, reedHut, rushlight } from '../../../clearings/reeds/craft.js'
import { shadowSheet } from '../../../clearings/reeds/picture.js'
import { deadTree, gilt, glints, grey, husk, lily, nest, plank, pulp, reeds, shade, timber, water } from '../../../clearings/reeds/plants.js'
import { pikeView } from '../../pikes.js'
import { limit } from '../../sheets.js'
import { end, high, ledges, low, sail, sheets } from './level.js'

const all = part => ledges.filter(l => l.part === part), only = part => all(part)[0]
const left = l => l.x - l.width / 2, right = l => l.x + l.width / 2
const [bank, net, rest, landing, step, shoal, pier, loft, view, works, far] = ['bank', 'net', 'rest', 'landing', 'step', 'shoal', 'pier', 'loft', 'view', 'works', 'end'].map(only)
const bed = low - 1.1, cord = '#d8c27a', fresh = ['#fff8e4', pulp, '#f3e5c0'], inky = ['#34365a', '#3d4468', '#2b2a4a'], brick = ['#a9a387', '#98947d', '#b8b193', '#8c8a63']
// How far the ink has got: nearly all of it, and then all of it.
const stain = x => clamp(0.82 + x / 420, 0, 1)
const smooth = u => { const k = clamp(u, 0, 1); return k * k * (3 - 2 * k) }

// Posts stand in the ink, and it has left its mark on them as high as it comes.
function posts(m, r, l, { deep = 0.95, every = 2.7, brace = true } = {}) {
  const count = Math.max(2, Math.round(l.width / every) + 1), y = l.y, at = j => left(l) + 0.26 + j * (l.width - 0.52) / (count - 1)
  for (const s of [-1, 1]) for (let j = 0; j < count; j++) {
    const top = high + (r() - 0.3) * 0.2, x = at(j)
    if (y > top + 0.1) m.tube(x, top, s * deep, 0.085, y - top - 0.08, choose(r, grey), 6, 0.078)
    m.tube(x, bed, s * deep, 0.1, Math.min(top, y - 0.1) - bed, choose(r, inky), 6, 0.09)
    if (j && brace && y - high > 0.7) for (const way of [-1, 1]) {
      // One is pegged to the outside of each pair of posts and the other to the inside, so they pass.
      const a = y - 0.34, b = high + 0.12
      m.beam([at(j - 1), way > 0 ? a : b, s * deep + way * 0.08], [x, way > 0 ? b : a, s * deep + way * 0.08], 0.045, choose(r, grey), 4)
    }
  }
}

function decks(parent, r) {
  const m = new Cut()
  for (const l of ledges.filter(l => ['bank', 'shelf', 'rest', 'stoke', 'porch', 'loft', 'view', 'yard', 'works', 'end'].includes(l.part))) {
    boardwalk(m, r, { x: l.x, z: 0, width: l.width, depth: 2.1, y: l.y, posts: false })
    posts(m, r, l)
  }
  // Cord along the back, wherever there's a drop.
  for (const l of [...all('shelf'), ...all('porch'), loft, view, works]) {
    const n = Math.max(2, Math.round(l.width / 2.2) + 1), at = j => left(l) + 0.2 + j * (l.width - 0.4) / (n - 1)
    for (let j = 0; j < n; j++) {
      m.tube(at(j), l.y - 0.2, -1.02, 0.052, 1.14, choose(r, grey), 6, 0.044)
      if (j) for (let k = 0; k < 4; k++) {
        const p = u => [at(j - 1) + (at(j) - at(j - 1)) * u, l.y + 0.84 - 0.4 * u * (1 - u), -1.02]
        m.beam(p(k / 4), p((k + 1) / 4), 0.022, cord, 4)
      }
    }
  }
  // These are under it half of the time, and nothing that color washes off.
  for (const l of [shoal, only('hollow')]) {
    boardwalk(m, r, { x: l.x, z: 0, width: l.width, depth: 2, y: l.y, posts: false, tones: ['#565a72', '#4d5068', '#636780', '#5b5f6a'] })
    posts(m, r, l, { brace: false })
    for (let j = 0; j < l.width * 2.2; j++) m.rings(left(l) + r() * l.width, l.y + 0.004, (r() - 0.5) * 1.6, [[0, 0.1 + r() * 0.24, 0.08 + r() * 0.1], [0.006, 0.06]], 8, choose(r, inky), r() * 3)
  }
  // Withy's landing, and the boards back to it.
  for (let j = 0; j < 14; j++) m.box(left(bank) - 0.25 - j * 0.46, -0.06, 0, 0.42, 0.1, 2.05 + r() * 0.1, choose(r, plank))
  // Nobody has got any further than this.
  const x = right(far) - 0.5
  for (const z of [-0.85, 0.85]) m.tube(x, far.y - 0.1, z, 0.085, 1.25, timber, 6)
  for (const h of [0.45, 0.9]) m.beam([x, far.y + h, -0.98], [x, far.y + h + 0.06, 0.98], 0.06, '#b58845', 5)
  m.beam([x + 0.06, far.y + 0.25, -0.85], [x + 0.06, far.y + 1, 0.85], 0.05, '#c2964f', 5)
  m.mesh(parent)
}

// Courses of flat stone, down to the bed, and dark as far up as the ink comes.
function masonry(parent, r, l, cap) {
  const m = new Cut(), x0 = left(l), tall = 0.42
  for (let y = l.y - 0.12 - tall, row = 0; y > bed; y -= tall, row++) {
    const wet = y + tall * 0.7 < high + 0.12
    for (let x = x0, j = 0; x < right(l) - 0.01; j++) {
      const wide = Math.min(right(l) - x, 0.55 + r() * 0.5 - (row % 2 && !j ? 0.3 : 0))
      m.box(x + wide / 2, y + tall / 2, 0, wide - 0.03, tall - 0.03, 2.1 + r() * 0.1, wet ? choose(r, ['#3b3e5c', '#45486a', '#34365a']) : choose(r, ['#9aa3a0', '#8c9a95', '#adb5aa', '#b9bba6']))
      x += wide
    }
  }
  for (let x = x0; x < right(l) - 0.01;) {
    const wide = Math.min(right(l) - x, 0.8 + r() * 0.5)
    m.box(x + wide / 2, l.y - 0.06, 0, wide - 0.02, 0.12, 2.3, choose(r, cap))
    x += wide
  }
  m.mesh(parent)
}

// A length of blotting paper over two rails. Its tail hangs down behind, into the ink, and the dark climbs it and
// then comes forward over the top. Returns (on, t, reduce) => {}.
function bedSheet(parent, r, o) {
  const g = group(parent, o.x, o.y, 0), rack = new Cut(), w = o.width, deep = 0.96
  g.name = 'paper'
  for (const s of [-1, 1]) {
    rack.beam([-w / 2 - 0.06, -0.07, s * deep], [w / 2 + 0.06, -0.07, s * deep], 0.062, '#a7843f', 6)
    for (const k of [-1, 1]) {
      const top = high - o.y + (r() - 0.3) * 0.2
      rack.tube(k * (w / 2 - 0.1), top, s * deep, 0.075, -0.1 - top, choose(r, grey), 6, 0.066)
      rack.tube(k * (w / 2 - 0.1), bed - o.y, s * deep, 0.09, top - bed + o.y, choose(r, inky), 6, 0.08)
    }
  }
  rack.mesh(g)
  const hem = (o.soak.hem < 0 ? low - 0.25 : low + (high - low) * o.soak.hem) - o.y, tail = -0.1 - hem, n = 7
  // The paper pulls through from the left when there's a new length of it.
  const roll = group(g, -w / 2, 0, 0), top = new Cut(), back = new Cut(), damp = new Cut(), soaked = new Cut()
  const sag = u => -0.005 - 0.055 * (1 - (2 * u - 1) ** 2)
  for (let j = 0; j < n; j++) {
    const a = j / n, b = (j + 1) / n, tone = fresh[j % 3]
    top.quad([a * w, sag(a), deep], [b * w, sag(b), deep], [b * w, sag(b), -deep], [a * w, sag(a), -deep], tone)
    top.quad([a * w, sag(a), deep], [b * w, sag(b), deep], [b * w, -0.3 - (j % 2) * 0.05, deep + 0.07], [a * w, -0.3 - ((j + 1) % 2) * 0.05, deep + 0.07], fresh[(j + 1) % 3])
    // Folded the long way, like a screen.
    const z = k => -deep - 0.05 - (k % 2) * 0.12
    back.quad([a * w, 0, z(j)], [b * w, 0, z(j + 1)], [b * w, -0.1 - tail, z(j + 1)], [a * w, -0.1 - tail, z(j)], j % 2 ? '#ecdcb6' : '#fbf1d8')
    // How far up it the ink has got. The edge of it is paler, where it's still on its way.
    const peak = k => 0.9 + 0.05 * Math.sin(k * 2.3 + o.x), rim = Math.min(0.045, 0.1 / tail), up = k => z(k) + 0.035
    damp.quad([a * w, peak(j), up(j)], [b * w, peak(j + 1), up(j + 1)], [b * w, 0, up(j + 1)], [a * w, 0, up(j)], inky[j % 3])
    damp.quad([a * w, peak(j) + rim, up(j)], [b * w, peak(j + 1) + rim, up(j + 1)], [b * w, peak(j + 1), up(j + 1)], [a * w, peak(j), up(j)], '#8d90ac')
    soaked.quad([a * w, sag(a) + 0.014, 2 * deep], [b * w, sag(b) + 0.014, 2 * deep], [b * w, sag(b) + 0.014, 0], [a * w, sag(a) + 0.014, 0], inky[(j + 1) % 3])
    soaked.quad([a * w, sag(a) + 0.01, 2 * deep], [b * w, sag(b) + 0.01, 2 * deep], [b * w, -0.3 - (j % 2) * 0.05, 2 * deep + 0.085], [a * w, -0.3 - ((j + 1) % 2) * 0.05, 2 * deep + 0.085], inky[j % 3])
  }
  for (const u of [0.06, 0.5, 0.94]) top.box(u * w, 0.02, -deep, 0.07, 0.16, 0.12, husk)
  top.mesh(roll)
  const hang = back.mesh(roll), dark = damp.mesh(roll, 0, -0.1 - tail, 0, undefined, false), wet = soaked.mesh(roll, 0, 0, -deep, undefined, false)
  // What's left when somebody goes through it.
  const flaps = [-1, 1].map(s => {
    const f = new Cut(), pivot = group(g, s * w / 2, -0.05, 0)
    for (let j = 0; j < 4; j++) f.triangle([0, 0, -deep + j * deep / 2], [0, 0, -deep + (j + 1) * deep / 2], [-s * w * (0.2 + 0.07 * (j * 5 % 3)), 0, -deep + (j + 0.5) * deep / 2], inky[j % 3])
    f.mesh(pivot, 0, 0, 0, undefined, false)
    return { pivot, s }
  })
  const steam = o.soak.kiln === undefined ? [] : Array.from({ length: 3 }, (_, j) => {
    const puff = new Cut()
    puff.rings(0, 0, 0, [[-0.1, 0.03], [0, 0.13], [0.11, 0.04]], 7, '#fffdf2')
    return { mesh: puff.mesh(g, 0, 0, 0, 'light', false), at: (j + 0.5) / 3 - 0.5, late: j / 3 }
  })
  const { mend } = o.soak
  let bend = 0
  return (on, dt, t, reduce) => {
    const torn = o.gone > 0, pulled = torn ? clamp(1 - o.gone / 0.55, 0, 1) : 1
    roll.visible = pulled > 0
    roll.scale.x = Math.max(0.01, pulled)
    // Up the tail first, and over the top just before it stops holding anybody.
    const climb = clamp(o.wet / (limit - 0.12), 0, 1), over = clamp((o.wet - (limit - 0.2)) / 0.24, 0, 1)
    dark.visible = climb > 0.01
    dark.scale.y = Math.max(0.01, climb * tail)
    wet.visible = over > 0.02
    wet.scale.z = Math.max(0.01, over)
    wet.position.z = -deep
    bend += ((on ? 1 : 0) - bend) * (reduce ? 1 : 1 - Math.exp(-dt * 14))
    roll.position.y = -0.035 * bend - (o.worn && !reduce ? 0.03 * Math.abs(Math.sin(t * 46)) : 0)
    hang.rotation.x = dark.rotation.x = reduce ? 0 : 0.012 * Math.sin(t * 1.3 + o.x)
    for (const { pivot, s } of flaps) {
      pivot.visible = torn && pulled < 0.3
      if (pivot.visible) pivot.rotation.z = -s * (0.5 + Math.min(0.9, (mend - o.gone) * 3.4))
    }
    // It steams for as long as there's anything to dry.
    for (const { mesh, at, late } of steam) {
      const u = (t * 0.55 + late) % 1
      mesh.visible = !!o.baked && o.wet > 0.04 && !reduce
      mesh.position.set(at * w, 0.1 + u * 1.3, -0.3 + 0.2 * Math.sin(u * 5 + late * 9))
      mesh.scale.setScalar(Math.sin(u * Math.PI) * 1.3)
    }
  }
}

// A beehive of a kiln, in pale clay, with a pipe that runs along under its own row of sheets. `reach` is how far the
// pipe goes, as [x, y] points. Returns (lit, age, t, reduce) => {}.
function kiln(parent, r, { x, y }, reach, size = 1) {
  const g = group(parent, x, y, -1.95), m = new Cut(), door = new Cut(), fire = new Cut()
  g.name = 'kiln'
  g.scale.setScalar(size)
  m.rings(0, 0, 0, [[-0.1, 1.16, 0.95], [0.14, 1.12, 0.92], [0.62, 1.1, 0.9], [1.1, 0.95, 0.78], [1.5, 0.66, 0.56], [1.72, 0.3, 0.28]], 12, [brick[3], ...brick, brick[1]])
  for (const [h, d] of [[0.34, 1.115], [0.86, 1.03], [1.3, 0.82]]) m.rings(0, h, 0, [[0, d, d * 0.82], [0.03, d + 0.015, d * 0.83], [0.06, d - 0.01, d * 0.81]], 12, '#7d7a68')
  m.tube(0, 1.66, 0, 0.19, 0.95, '#7d7a68', 8, 0.15)
  m.rings(0, 2.58, 0, [[0, 0.17], [0.04, 0.22], [0.1, 0.2]], 8, brick[3])
  // The arch around the door, and a heap of cut rushes to feed it with.
  for (let j = 0; j < 9; j++) { const a = Math.PI * j / 8; m.box(-0.38 * Math.cos(a), 0.34 + 0.38 * Math.sin(a), 0.88, 0.17, 0.13, 0.22, choose(r, brick), a + Math.PI / 2) }
  for (let j = 0; j < 16; j++) { const k = j % 5; m.beam([0.98 + k * 0.1, 0.06 + Math.floor(j / 5) * 0.1, 0.5 + r() * 0.1], [1.06 + k * 0.1, 0.07 + Math.floor(j / 5) * 0.1, 1.06 + r() * 0.1], 0.045, choose(r, gilt), 4) }
  m.mesh(g)
  const hollow = new Cut()
  hollow.box(0, 0.33, 0.9, 0.62, 0.62, 0.1, '#2b2a33')
  // Laid, and only wanting a light.
  for (let j = 0; j < 5; j++) hollow.beam([-0.24 + j * 0.12, 0.05, 0.97], [0.2 - j * 0.1, 0.34 + (j % 2) * 0.08, 0.97], 0.035, gilt[j % gilt.length], 4)
  const dead = hollow.mesh(g)
  door.box(0, 0.33, 0.9, 0.62, 0.62, 0.1, '#ff9f3a')
  for (let j = 0; j < 7; j++) fire.blade([-0.24 + j * 0.08, 0.04, 0.99], [-0.27 + j * 0.09, 0.36 + (j * 3 % 4) * 0.08, 0.99], 0.08, j % 2 ? '#ffe7a0' : '#ffc04f')
  const hot = group(g), flames = group(hot, 0, 0, 0)
  door.mesh(hot, 0, 0, 0, 'light', false)
  fire.mesh(flames, 0, 0, 0, 'light', false)
  glow(hot, 0, 0.42, 1, 2.9)
  const smoke = Array.from({ length: 5 }, (_, j) => {
    const puff = new Cut()
    puff.rings(0, 0, 0, [[-0.16, 0.06], [0, 0.2], [0.17, 0.07]], 8, j % 2 ? '#eef1e4' : '#fbfaf0')
    return puff.mesh(g, 0, 0, 0, 'light', false)
  })
  const pipe = new Cut(), vents = new Cut()
  reach.slice(1).forEach(([u, v], j) => {
    const [a, b] = reach[j]
    pipe.beam([a, b, -1.42], [u, v, -1.42], 0.115, j % 2 ? '#8a8674' : '#98947d', 7)
    pipe.rings(u, v, -1.42, [[-0.14, 0.13], [0, 0.17], [0.14, 0.13]], 8, '#7d7a68')
    for (let k = 0.25; k < 1; k += 0.25) vents.beam([a + (u - a) * k, b + (v - b) * k, -1.3], [a + (u - a) * k, b + (v - b) * k, -1.27], 0.06, '#ffc04f', 8)
  })
  pipe.mesh(parent)
  const warm = vents.mesh(parent, 0, 0, 0, 'light', false)
  return (lit, age, t, reduce) => {
    hot.visible = lit
    dead.visible = !lit
    warm.visible = lit && age > 0.25
    smoke.forEach((mesh, j) => {
      const u = reduce ? (j + 0.5) / 5 : (t * 0.22 + j / 5) % 1
      mesh.visible = lit && age > 0.5
      mesh.position.set(u * u * 1.5, 2.7 + u * 2.6, 0)
      mesh.scale.setScalar((0.5 + u * 1.5) * Math.min(1, (1 - u) * 3) / Math.sqrt(size))
    })
    if (!lit || reduce) return
    const blaze = age < 0.7 ? 1.7 - age : 1, flutter = 0.09 * Math.sin(t * 13 + x) + 0.06 * Math.sin(t * 29)
    flames.scale.set(1 - flutter * 0.4, blaze * (1 + flutter), 1)
  }
}

// The biggest sheet there is. Flat on its pegs, then as full as a pillow, and off along its line.
function pillow(parent, r, o, player) {
  const g = group(parent), skin = group(g), m = new Cut(), R = sail.width / 2, n = 18, lid = new Cut()
  g.name = 'sail'
  const ring = (d, h, z = d * 0.56) => Array.from({ length: n }, (_, j) => { const a = j * TAU / n; return [d * Math.sin(a), h, z * Math.cos(a)] })
  // It bellies out below the knight's boots, so that they never sink into it.
  const layers = [ring(R * 0.99, 0, 1.12), ring(R * 1.14, -0.42, 1.5), ring(R * 1.08, -0.98, 1.42), ring(R * 0.74, -1.62, 1.02), ring(R * 0.3, -2.1, 0.5), ring(R * 0.16, -2.5, 0.3)]
  for (let k = 1; k < layers.length; k++) for (let j = 0; j < n; j++) {
    const i = (j + 1) % n
    m.quad(layers[k - 1][j], layers[k - 1][i], layers[k][i], layers[k][j], k > 3 ? ['#ffe2a0', '#ffd688'][j % 2] : (j + k) % 3 ? fresh[(j + k) % 2] : '#f0dfb4')
  }
  layers[0].forEach((a, j) => lid.triangle([0, 0.005, 0], a, layers[0][(j + 1) % n], fresh[j % 3]))
  for (const [a, b] of [[-0.9, -0.3], [-0.35, 0.3], [0.25, 0.9]]) lid.beam([a * R, 0.012, -0.9], [b * R, 0.012, 0.9], 0.016, '#dcc48c', 3)
  m.mesh(skin)
  lid.mesh(g)
  // Cords from its shoulders to the ring that runs on the line.
  const gear = new Cut()
  for (let j = 0; j < n; j += 3) gear.beam(layers[2][j], [0, -3.1, 0], 0.018, cord, 3)
  gear.rings(0, -3.15, 0, [[-0.08, 0.1], [0, 0.16], [0.08, 0.1]], 8, '#a7843f')
  const tackle = gear.mesh(skin)
  const light = group(skin, 0, -1.7, 0.2)
  glow(light, 0, 0, 0.7, 3.4)
  // The line itself, from post to post. It pays out after the sheet, so it's drawn again as it goes.
  const unit = new Cut()
  unit.beam([0, 0, 0], [0, 1, 0], 0.03, cord, 4)
  const lines = [0, 1].map(() => unit.mesh(parent, 0, 0, 0, undefined, false))
  const ends = [[sail.from - R - 0.5, sail.low[0] + 0.3], [sail.to + R + 0.7, sail.low[1] + 1.2]], mast = new Cut()
  for (const [x, y] of ends) { mast.tube(x, bed, -1.25, 0.12, y + 0.3 - bed, choose(r, grey), 7, 0.1); mast.rings(x, y, -1.25, [[-0.1, 0.12], [0, 0.2], [0.1, 0.12]], 9, '#a7843f') }
  // Pegs, and a frame for it to lie on.
  for (const u of [-1, 1]) for (const z of [-1, 1]) {
    mast.tube(sail.from + u * (R - 0.25), bed, z, 0.09, sail.low[0] - bed - 0.1, choose(r, grey), 6)
    mast.beam([sail.from + u * R, sail.low[0] - 0.14, z], [sail.from - u * R, sail.low[0] - 0.14, z], 0.055, '#a7843f', 5)
  }
  mast.mesh(parent)
  let full = 0
  return (dt, t, reduce) => {
    const power = player.won ? player.power : 0, goal = player.won ? smooth(power / (sail.swells * 0.8)) : 0
    full = reduce ? goal : full + (goal - full) * (1 - Math.exp(-dt * 6))
    g.position.set(o.x, o.y, 0)
    const away = o.y > sail.low[0] + 0.05 || Math.abs(o.x - sail.from) > 0.05
    skin.scale.set(1, Math.max(0.05, full * (1 + (reduce ? 0 : 0.025 * Math.sin(t * 2.6)))), 1)
    // Until it's off the ground there's only room for so much of it.
    if (!away) skin.scale.y = Math.min(skin.scale.y, 0.62)
    else skin.scale.y *= clamp(0.62 + (o.y - Math.min(...sail.low)) * 0.5, 0.62, 1)
    light.visible = full > 0.4
    tackle.visible = away
    g.rotation.z = reduce || !away ? 0 : 0.025 * Math.sin(t * 1.7)
    lines.forEach((line, j) => {
      const [x, y] = ends[j], to = [o.x, o.y - 3.1 * skin.scale.y, 0], dx = to[0] - x, dy = to[1] - y, dz = 1.25
      line.visible = away
      line.position.set(x, y, -1.25)
      line.scale.y = Math.hypot(dx, dy, dz)
      line.quaternion.setFromUnitVectors(upward, direction.set(dx, dy, dz).normalize())
    })
  }
}
const upward = new Vector3(0, 1, 0), direction = new Vector3()

// Cork and rushes, tied to a ring on a post, so that it only goes up and down.
function corks(parent, r, o) {
  const g = group(parent), m = new Cut(), w = o.width
  g.name = 'raft'
  for (let j = 0; j < 6; j++) for (let k = 0; k < 5; k++) {
    const z = -0.86 + j * 0.345 + (k - 2) * 0.06
    m.beam([-w / 2 - r() * 0.1, -0.13 - (k % 2) * 0.08, z], [w / 2 + r() * 0.1, -0.13 - (k % 2) * 0.08, z], 0.115, choose(r, gilt), 5)
  }
  for (const u of [-0.36, 0, 0.36]) m.box(u * w, -0.13, 0, 0.1, 0.3, 2.05, '#7c5f3d')
  for (const u of [-1, 1]) for (const z of [-0.6, 0.6]) m.beam([u * (w / 2 - 0.2), -0.36, z - 0.25], [u * (w / 2 - 0.2), -0.36, z + 0.25], 0.2, '#c49a5c', 8)
  m.rings(0, -0.02, -1.42, [[0, 0.24], [0.1, 0.27], [0.2, 0.24]], 10, '#a7843f')
  m.beam([0, 0.05, -1.2], [0, -0.05, -0.9], 0.06, '#a7843f', 5)
  m.mesh(g)
  const post = new Cut()
  post.tube(0, bed, -1.42, 0.14, high - bed, choose(r, inky), 7, 0.13)
  post.tube(0, high, -1.42, 0.13, 2.5, grey[2], 7, 0.1)
  // A mark for how high it goes.
  for (const h of [0, 0.1]) post.rings(0, high + 0.42 + h, -1.42, [[0, 0.15], [0.05, 0.155]], 8, cream)
  post.mesh(parent, 63.4, 0, 0)
  return () => g.position.set(o.x, o.y, 0)
}

// What the otters go by: a painted post, and a float that shows how high it is. Returns level => {}.
function gauge(parent, r, x) {
  const m = new Cut(), ring = new Cut(), z = -1.35
  m.tube(x, bed, z, 0.15, 2.5 - bed, grey[2], 8, 0.13)
  m.tube(x, bed, z, 0.16, high - bed, inky[0], 8, 0.155)
  for (let h = low, j = 0; h < 1.2; h += 0.425, j++) m.box(x + 0.02, h, z + 0.15, j % 2 ? 0.2 : 0.32, 0.07, 0.04, cream)
  m.box(x + 0.36, 1.98, z, 0.62, 0.34, 0.05, '#8a6a45')
  m.box(x + 0.36, 1.98, z + 0.035, 0.54, 0.26, 0.02, pulp)
  for (const [y, tone] of [[2.03, '#4d5688'], [1.93, '#2b2a4a']]) m.box(x + 0.36, y, z + 0.05, 0.4, 0.05, 0.01, tone)
  m.mesh(parent)
  ring.rings(0, 0, 0, [[-0.02, 0.2], [0.09, 0.36], [0.2, 0.2]], 12, [husk, '#edcb7c'])
  ring.beam([0, 0.14, 0.16], [0.75, 0.2, 0.2], 0.045, husk, 5)
  ring.blade([0.7, 0.2, 0.2], [1.12, 0.22, 0.2], 0.16, cream)
  const float = ring.mesh(parent, x, 0, z)
  float.name = 'gauge'
  return level => { float.position.y = level }
}

// Row upon row of them, as tall as barns, all the way back. The dark goes up and down them a little behind the tide.
function rows(parent, r) {
  const racks = new Cut(), paper = new Cut(), marks = [new Cut(), new Cut()]
  for (const [x, z, n, wide, tall] of [
    [1, -6.5, 3, 2.9, 5.4], [14, -8.5, 4, 3, 7], [31, -7, 3, 3, 6], [46, -8.5, 4, 3, 7.4], [62, -9.5, 3, 3.2, 8], [79, -8, 4, 3, 6.6], [95, -10, 4, 3.3, 9.4], [113, -9, 5, 3.2, 9], [131, -8.5, 4, 3, 7.4], [147, -11, 3, 3.2, 8],
    [-8, -15, 5, 3.6, 9], [22, -16, 6, 3.6, 10], [52, -17, 6, 3.6, 10.4], [84, -17, 6, 3.6, 11.4], [116, -18, 6, 3.7, 12], [142, -18, 4, 3.6, 10],
  ]) {
    const back = z < -13 ? 1 : 0, full = n * wide, x0 = x - full / 2, top = tall - 0.6
    for (let j = 0; j <= n; j++) {
      const u = x0 + j * wide
      racks.beam([u, bed, z], [u, top + 0.3, z], 0.16, choose(r, grey), 6, 0.1)
      racks.beam([u, top - 1.6, z], [u + 0.1, bed, z - 2], 0.09, choose(r, grey), 5)
    }
    racks.beam([x0 - 0.5, top, z], [x0 + full + 0.5, top + 0.06, z], 0.1, '#a7843f', 6)
    for (let j = 0; j < n; j++) {
      const u = x0 + j * wide + 0.14, w = wide - 0.3, k = 4, slip = r() * 0.25, lean = i => z + 0.12 + 0.1 * (i % 2)
      const own = choose(r, [0, 1]), rise = 0.82 + r() * 0.3
      for (let i = 0; i < k; i++) {
        const a = u + w * i / k, b = u + w * (i + 1) / k
        paper.quad([a, top + 0.02, lean(i)], [b, top + 0.02, lean(i + 1)], [b, low - 0.4 + slip, lean(i + 1)], [a, low - 0.4 + slip, lean(i)], i % 2 ? '#f4e6bd' : '#fffaea')
        // Heights are from the lowest that the ink goes.
        const peak = q => rise * (0.9 + 0.12 * Math.sin(q * 1.9 + x + j))
        marks[own].quad([a, peak(i), lean(i) + 0.05], [b, peak(i + 1), lean(i + 1) + 0.05], [b, 0, lean(i + 1) + 0.05], [a, 0, lean(i) + 0.05], back ? ['#5b628c', '#666d96'][i % 2] : inky[(i + j) % 3])
        marks[own].quad([a, peak(i) + 0.06, lean(i) + 0.05], [b, peak(i + 1) + 0.06, lean(i + 1) + 0.05], [b, peak(i + 1), lean(i + 1) + 0.05], [a, peak(i), lean(i) + 0.05], '#9a9db8')
      }
      for (const e of [0.1, 0.9]) racks.box(u + w * e, top + 0.02, z + 0.1, 0.12, 0.26, 0.2, husk)
    }
  }
  racks.mesh(parent, 0, 0, 0, undefined, false)
  // Not shaded, so that the light seems to come through them.
  paper.mesh(parent, 0, 0, 0, 'light', false)
  const dark = marks.map(m => m.mesh(parent, 0, low - 0.1, 0, undefined, false))
  return share => dark.forEach((mesh, j) => { mesh.scale.y = 2.1 + 2.3 * share(j ? 1.1 : 0.5) })
}

// Everything that floats, which all goes up and down together.
function inkwater(parent, r) {
  const g = group(parent), leaves = new Cut()
  g.name = 'ink'
  // Nothing moves on the last of it.
  water(g, r, { x: [-34, 212], z: [-46, 9], y: 0, cell: 2.3, depth: (x, z) => clamp(0.6 + 0.3 * Math.sin(x * 0.2) + z * 0.01, 0, 1), ink: stain })
  for (let j = 0; j < 46; j++) lily(leaves, -14 + r() * 76, 0.01, r() < 0.5 ? 2 + r() * 3.4 : -2.4 - r() * 3, 0.2 + r() * 0.26, r() * TAU, null)
  for (const [x, z] of [[9, 2.6], [21, -2.6], [49, 2.9], [61, -2.9], [78, 2.8]]) paperBoat(leaves, x, 0, z, 0.36, r() * 3, choose(r, ['#c9c4bd', '#aaa9b6']))
  leaves.mesh(g, 0, 0, 0, undefined, false)
  return { g, shine: glints(g, r, 330, r => { const x = -18 + r() * 172; return [x, 7 - r() * 30] }, 0) }
}

// Reeds that have stood in it for a week.
function reedbeds(parent, r) {
  const near = new Cut(), back = new Cut(), dull = ['#5f6a86', '#4d5688', '#6b7a7a', '#7c8b8c']
  for (let x = -16; x < 196; x += 0.5) {
    const gone = clamp((x - 20) / 110, 0, 1), tones = r() < gone ? dull : r() < 0.4 ? shade : gilt
    if (r() < 0.5) reeds(near, r, x, low - 0.3, 3 + r() * 3, 2.4 + r() * 0.9, 4, tones, null)
    if (r() < 0.55 && x < 160) reeds(back, r, x, low - 0.3, -3 - r() * 2.4, 3.1 + r() * 1.6, 4, tones, r() < gone ? null : undefined)
    if (r() < 0.6) reeds(back, r, x * 1.1 - 8, low - 0.3, -12 - r() * 9, 4.6 + r() * 2.2, 4, tones, null)
  }
  near.mesh(parent, 0, 0, 0, undefined, false)
  back.mesh(parent, 0, 0, 0, undefined, false)
}

// The Stillwater: round and black, with a low bank of rushes. Three holders stand around it with nothing in them.
function stillwater(parent, r) {
  const g = group(parent, 178, high - 0.1, -10.6), m = new Cut(), n = 40
  g.name = 'stillwater'
  const at = (j, d, y) => [d * 1.35 * Math.sin(j * TAU / n), y, d * 0.46 * Math.cos(j * TAU / n)]
  for (let j = 0; j < n; j++) {
    m.triangle([0, 0.5, 0], at(j, 11, 0.5), at(j + 1, 11, 0.5), j % 2 ? '#14112a' : '#17142e')
    m.quad(at(j, 11, 0.5), at(j, 12.4, 0.8), at(j + 1, 12.4, 0.8), at(j + 1, 11, 0.5), ['#a39a72', '#8c8a63', '#b7a97c'][j % 3])
    m.quad(at(j, 12.4, 0.8), at(j, 13.4, -0.5), at(j + 1, 13.4, -0.5), at(j + 1, 12.4, 0.8), ['#8f8d68', '#a39a72', '#7f8064'][j * 2 % 3])
    m.quad(at(j, 13.4, -0.5), at(j, 14.4, -2.4), at(j + 1, 14.4, -2.4), at(j + 1, 13.4, -0.5), ['#5f6668', '#565c6c'][j % 2])
    // Rushes laid flat, all the way around, as if somebody had walked it for a week.
    for (let k = 0; k < 4; k++) { const [x, y, z] = at(j + k / 4, 12.5 + r() * 0.9, 0.72 - r() * 1.1); m.blade([x, y, z], [x + 0.5 + r() * 0.5, y + 0.12 + r() * 0.3, z + 0.1], 0.07, choose(r, ['#c9bb84', '#b7a97c', '#8c9a95']), [0, 0, 0], [0, 1, 0]) }
    // Low in front, so that there's nothing in the way.
    if (Math.cos(j * TAU / n) < 0.3) for (let k = 0; k < 3; k++) { const [x, , z] = at(j + r(), 12.6 + r(), 0); reeds(m, r, x, 0.6, z, 2.2 + r() * 1.5, 4, ['#8c9a95', '#7c8b8c', '#a39a72'], null) }
  }
  // A long streak of sky, as straight as if it had been ruled.
  m.box(-3, 0.515, -2.2, 13, 0.006, 0.12, '#dfe9dd')
  m.box(4, 0.515, 1.6, 8, 0.006, 0.08, '#b9c6cf')
  for (const j of [7, 20, 33]) {
    const [x, , z] = at(j, 11.6, 0)
    m.beam([x, 0.6, z], [x, 2.7, z], 0.1, timber, 6, 0.07)
    m.box(x, 2.72, z, 0.36, 0.14, 0.2, '#8a6a45')
    m.rings(x, 0.7, z, [[0, 0.44], [0.12, 0.36], [0.2, 0.12]], 8, '#8c8a63')
  }
  m.mesh(g, 0, 0, 0, undefined, false)
  const spot = group(g, 0, 0.5, 0.2), rise = onTheInk(spot, 0, 0, 0, 1.05, ['#31465a', '#4f6a7c', '#3b5266'])
  return (p, dt, reduce) => {
    // He's there once the knight is over, and he goes where they go.
    const k = smooth((p.x - 158) / 9)
    rise(k)
    const goal = clamp((p.x - 174) * 1.1 - 1, -9, 6)
    spot.position.x += (goal - spot.position.x) * (reduce ? 1 : 1 - Math.exp(-dt * 9))
    spot.rotation.y = -p.facing * 1.45
  }
}

// Two otters on the back scaffold, one hauling a new sheet up and the other leaning on a boathook.
function keepers(parent, r) {
  const crew = [[56.6, -3.9, 1, '#8ca59a', true], [72.6, -4.2, 1.7, '#b6a06a', false], [109.2, -3.8, 4.2, '#9fb07d', true], [139, -4, 1, '#8ca59a', false]].map(([x, z, y, color, tool], n) => {
    const m = new Cut()
    boardwalk(m, r, { x, z: z - 0.1, width: 3, depth: 1.5, y, bed, tones: plank })
    if (!tool) {
      // A new sheet, still rolled up, on its way to the top.
      m.tube(x - 1.25, y, z - 0.5, 0.1, 4.1, timber, 7, 0.08)
      m.beam([x - 1.35, y + 4, z - 0.5], [x + 1.5, y + 4.1, z - 0.3], 0.08, timber, 6)
      for (const k of [0, 1.25]) m.rings(x + k, y + 3.86, z - 0.3, [[-0.1, 0.07], [0, 0.15], [0.1, 0.07]], 8, '#a7843f')
      for (const s of [-1, 1]) m.beam([x + s * 0.3, y + 1.25, z + 0.34], [x + s * 0.06, y + 3.84, z - 0.28], 0.022, cord, 4)
      m.beam([x + 1.25, y + 3.84, z - 0.28], [x + 1.25, y + 2.5, z - 0.28], 0.022, cord, 4)
      m.beam([x + 0.55, y + 2.34, z - 0.28], [x + 1.95, y + 2.34, z - 0.28], 0.22, pulp, 10)
      for (const k of [0.8, 1.7]) m.beam([x + k, y + 2.34, z - 0.28], [x + k + 0.07, y + 2.34, z - 0.28], 0.235, cord, 10)
    }
    m.mesh(parent)
    const who = otter(group(parent, x, y, z), color, 0.94), extra = new Cut()
    if (tool) {
      hook(extra)
      extra.mesh(who)
    }
    who.rotation.y = tool ? 0.4 : -0.15
    return { who, tool, n }
  })
  return (t, reduce) => {
    if (reduce) return
    for (const { who, tool, n } of crew) {
      who.rotation.z = tool ? 0.02 * Math.sin(t * 0.9 + n) : 0
      who.scale.y = 0.94 * (1 + (tool ? 0.012 : 0.035) * Math.sin(t * 2.3 + n))
    }
  }
}

// Returns animate(dt, reduce).
export function bedsScenery(scene, run) {
  const { player, movers, kilns, level } = run, { tide } = level, r = random(6301)
  const sea = inkwater(scene, r), climb = rows(scene, r), m = new Cut()
  reedbeds(scene, r)
  decks(scene, r)
  masonry(scene, r, landing, ['#c9c7ad', '#b9bba6', '#d6d2b6'])
  masonry(scene, r, step, ['#b9bba6', '#c9c7ad'])
  masonry(scene, r, pier, ['#c9c7ad', '#b9bba6', '#d6d2b6'])
  // Slung in front of the first sheets, for whoever goes through them.
  const mesh = (j, v) => { const u = j / 24 * 2 - 1; return [net.x + u * net.width / 2, net.y - 0.03 - 0.1 * (1 - u * u) * (1 - v * v), net.depth + v * 0.9] }
  for (let j = 0; j < 24; j++) for (let k = 0; k < 5; k++) {
    m.beam(mesh(j, k / 2.5 - 1), mesh(j + 1, (k + 1) / 2.5 - 1), 0.014, '#cbb98a', 3)
    m.beam(mesh(j + 1, k / 2.5 - 1), mesh(j, (k + 1) / 2.5 - 1), 0.014, '#b8a577', 3)
  }
  for (const v of [-1, 1]) for (let j = 0; j < 24; j++) m.beam(mesh(j, v), mesh(j + 1, v), 0.034, '#e6cf8f', 4)
  for (const j of [0, 24]) for (const v of [-1, 1]) m.beam(mesh(j, v), [mesh(j, v)[0] + (j ? 0.35 : -0.35), 0.05, 0.9], 0.026, '#e6cf8f', 4)
  // The beam in the middle of the long row is a tree that nobody has moved.
  const [beam] = all('beam')
  m.rings(beam.x, 0, 0, [[bed, 0.62], [0.2, 0.55], [beam.y - 0.5, 0.6], [beam.y - 0.16, 0.9, 1], [beam.y - 0.01, 0.9, 1]], 11, ['#77868b', '#8c989a', '#9fa8a2', '#c9b78d'])
  for (const d of [0.3, 0.55, 0.78]) m.rings(beam.x, beam.y - 0.008, 0, [[0, d, d * 1.1], [0.008, d - 0.03, (d - 0.03) * 1.1]], 14, d === 0.55 ? '#b39a68' : '#d9c796')
  // Rolls of it, waiting their turn.
  for (const [x, y] of [[rest.x - 0.9, 0], [56.6, 1], [104.6, loft.y], [141.6, works.y]]) for (const [u, v] of [[0, 0.24], [0.5, 0.24], [0.25, 0.66]]) {
    m.beam([x + u, y + v, -1.75], [x + u, y + v, -0.95], 0.235, u ? pulp : '#fff8e4', 10)
    m.beam([x + u, y + v, -0.96], [x + u, y + v, -0.93], 0.08, '#c9b78d', 7)
  }
  nest(m, r, 70.2, 2, -2, 0.7)
  m.mesh(scene)
  reedHut(scene, r, 20.6, 0.5, -4.6, { turn: 0.16, size: 0.95 })
  reedHut(scene, r, 142.6, 1.6, -6.4, { turn: -0.2, size: 1 })
  for (const [x, z, h, nests] of [[-10, -9, 9, [[1, 0.7, 1]]], [40, -14, 11, []], [70, -13, 12, [[-1, 0.66, 1]]], [105, -14, 15, []], [126, -15, 13, []], [158, -12, 11, []], [196, -13, 12, []], [170, -36, 14, []]]) deadTree(scene, r, x, bed, z, h, nests)

  const papers = movers.filter(o => o.soak), cut = papers.map(o => bedSheet(scene, r, o))
  // Each pipe starts behind its kiln and runs along under the sheets that it dries.
  const under = id => papers.filter(o => o.soak.kiln === id).flatMap(o => [[left(o) + 0.2, o.y - 0.32], [right(o) - 0.2, o.y - 0.32]])
  const [first, second, third] = level.kilns, great = sheets.bell
  const stoves = [
    kiln(scene, r, first, [[first.x - 0.7, first.y + 0.1], ...under(0).reverse()]),
    kiln(scene, r, second, [[second.x + 0.7, second.y + 0.1], ...under(1)]),
    kiln(scene, r, third, [[third.x + 0.7, third.y + 0.1], ...under(2)]),
  ]
  const furnace = kiln(scene, r, great, [[great.x - 1.6, great.y + 0.1], ...under('bell').reverse()], 1.75)
  const flue = new Cut()
  flue.beam([great.x + 1.5, great.y - 0.2, -1.7], [sail.from, great.y - 0.45, -0.9], 0.2, '#98947d', 8)
  flue.rings(sail.from, great.y - 0.7, 0, [[0, 0.5], [0.3, 0.62], [0.42, 0.55]], 11, [brick[3], brick[1]])
  flue.mesh(scene)
  const puff = pillow(scene, r, movers.find(o => o.part === 'sail'), player), float = corks(scene, r, movers.find(o => o.part === 'raft'))
  const mark = gauge(scene, r, 5.4), leap = pikeView(scene, run), pool = stillwater(scene, r), work = keepers(scene, r)
  const lamps = [[-3.6, 0], [17, 0], [59, 1], [101.9 + 0.4, loft.y], [146.9, works.y]].map(([x, y]) => rushlight(scene, x, y, -0.78, { tall: 1.3, pool: false }))
  const easel = group(scene, 109, view.y, -1.72)
  easel.scale.setScalar(1.3)
  const show = shadowSheet(easel, 0, 0, 0, 'gilded', { lean: -0.12 }), flame = rushlight(scene, 107.1, view.y, -0.78, { pool: false })
  const way = { x: -2.4, s: 0, dx: -1, ds: 0, quiet: true }, out = group(scene, -2.4, 0, 0)
  out.scale.setScalar(0.6)
  wayOut(out, null, way, skies.reeds.blown)
  // Scraps of ash off the kilns.
  const ash = Array.from({ length: 3 }, () => {
    const fluff = new Cut()
    for (let i = 0; i < 70; i++) {
      const x = -12 + r() * 196, y = -1 + r() * 11, z = r() * 7 - 4.6
      fluff.blade([x, y, z], [x + 0.06, y + 0.05, z], 0.03, r() < 0.5 ? '#e9e4d2' : '#8d90ac')
    }
    return fluff.mesh(scene, 0, 0, 0, 'light', false)
  })
  let light = 0
  return (dt, reduce) => {
    const t = player.time, depth = tide.level(t)
    sea.g.position.y = depth
    climb(late => tide.share(t - late))
    mark(depth)
    cut.forEach((move, j) => move(player.floor === papers[j], dt, t, reduce))
    stoves.forEach((burn, j) => burn(kilns[j].lit, kilns[j].age, t, reduce))
    furnace(player.won, player.won ? player.power : 0, t, reduce)
    puff(dt, t, reduce)
    float()
    leap(dt, t, reduce)
    pool(player, dt, reduce)
    work(t, reduce)
    for (const lamp of lamps) lamp(true, t, reduce)
    const near = Math.abs(player.x - view.x) < 5 && player.y > view.y - 2
    light = reduce ? +near : clamp(light + dt * (near ? 0.7 : -0.7), 0, 1)
    flame(light > 0, t, reduce)
    show(light)
    if (reduce) return
    way.drift(t)
    sea.shine.position.x = 0.35 * Math.sin(t * 0.4)
    ash.forEach((mesh, j) => {
      const u = (t * 0.035 + j / 3) % 1
      mesh.position.set(u * 9 - 4, 1.4 * Math.sin(u * TAU) + u * 1.2, 0)
    })
  }
}
