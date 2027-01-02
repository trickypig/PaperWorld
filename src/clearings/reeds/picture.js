import { DoubleSide, MeshBasicMaterial, ShapeUtils, Vector2 } from 'three'
import { Cut, TAU, group } from '../../paper.js'
import { heron, husk, inkwell, pulp, timber } from './plants.js'

// Reed paper remembers whoever stood in front of it while it dried. These are the shadows it kept, in a
// frame 2.2 wide and 1.7 tall. The bird is drawn in ink and his shadow in grey.
const him = inkwell, shadow = '#6f8796'

// Each outline is a list of x, y pairs, standing on the ground at 0 and about 1 tall.
const grown = '-.06 .28 .1 .36 .17 .48 .13 .58 .13 .67 .2 .76 .29 .82 .33 .87 .66 .85 .34 .95 .24 1.01 .1 1 -.12 .9 .08 .91 .12 .86 .03 .78 -.03 .68 -.02 .58 -.12 .56 -.36 .46 -.62 .24 -.4 .3 -.24 .25'
const chick = '-.02 .2 .2 .27 .29 .42 .25 .56 .34 .6 .62 .57 .37 .73 .29 .82 .25 .93 .2 .84 .12 .92 .12 .82 .02 .79 .03 .66 -.02 .56 -.2 .54 -.34 .42 -.46 .36 -.33 .3 -.24 .22'
// On the wing, heading right. The one that looks back has its neck the other way.
const flying = '-.5 .03 -.3 .1 -.16 .12 -.3 .42 -.12 .5 .1 .17 .24 .15 .38 .2 .7 .16 .4 .1 .28 .04 .06 .02 -.06 -.28 -.22 -.3 -.18 .02'
const turning = '-.5 .03 -.3 .1 -.16 .12 -.3 .42 -.12 .5 .1 .17 .2 .24 .12 .33 -.06 .24 .14 .42 .28 .36 .32 .2 .26 .05 .06 .02 -.06 -.28 -.22 -.3 -.18 .02'
const fish = '-.2 0 -.06 .07 .08 .05 .2 .1 .17 0 .2 -.1 .08 -.05 -.06 -.07'
// Mr. Dace, in his cap, with his arm up.
const caller = '-.2 0 -.2 .1 -.14 .12 -.16 .34 -.24 .44 -.22 .62 -.14 .74 -.17 .8 -.13 .88 -.16 .92 -.14 .99 .04 1.01 .08 .94 .19 .93 .18 .9 .08 .89 .13 .84 .25 .79 .25 .76 .1 .73 .1 .67 .2 .67 .37 .8 .41 .76 .24 .58 .14 .54 .15 .34 .12 .12 .2 .1 .2 0 .03 0 .01 .2 -.03 .2 -.05 0'
const outline = text => { const v = text.split(' ').map(Number); return Array.from({ length: v.length / 2 }, (_, j) => [v[j * 2], v[j * 2 + 1]]) }

function cut(m, points, color, place, z = 0) {
  const contour = points.map(([x, y]) => new Vector2(x, y))
  for (const [a, b, c] of ShapeUtils.triangulateShape(contour, []))
    m.triangle(...[a, b, c].map(j => [...place(...points[j]), z]), color)
}
// Stand a figure at x, y. `flip` turns it to face left, and a negative `tall` hangs it upside down.
const at = (x, y, size, flip = false, tall = 1, lean = 0) => (u, v) => [x + (flip ? -1 : 1) * u * size + v * size * lean, y + v * size * tall]
const line = (m, place, a, b, width, color, z) => {
  const [p, q] = [place(...a), place(...b)], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1
  const u = -(q[1] - p[1]) / d * width, v = (q[0] - p[0]) / d * width
  m.quad([p[0] - u, p[1] - v, z], [q[0] - u, q[1] - v, z], [q[0] + u, q[1] + v, z], [p[0] + u, p[1] + v, z], color)
}
// A `crown` is made of rushes, in ink. Otherwise it's the color that it's given.
function bird(m, place, color, z, { young = false, crown = false } = {}) {
  cut(m, outline(young ? chick : grown), color, place, z)
  const hips = young ? [[-0.08, 0.24], [0.08, 0.25]] : [[-0.14, 0.3], [-0.02, 0.31]]
  for (const [x, y] of hips) {
    line(m, place, [x, y], [x + 0.02, 0], young ? 0.014 : 0.011, color, z)
    line(m, place, [x - 0.03, 0.004], [x + 0.12, 0.004], 0.01, color, z)
  }
  if (!crown) return
  const tone = crown === true ? color : crown, thick = crown === true ? 1 : 1.9
  for (let j = 0; j < 5; j++) line(m, place, [0.1 + j * 0.055, 0.98], [0.05 + j * 0.08, 1.16 + (j % 2) * 0.05], 0.012 * thick, tone, z)
  line(m, place, [0.08, 1], [0.34, 0.98], 0.022 * thick, tone, z)
}
const ripple = (m, y, from, to, z) => line(m, (x, v) => [x, v], [from, y], [to, y], 0.009, shadow, z)

const pictures = {
  nest(m) {
    for (let j = 0; j < 34; j++) {
      const u = -0.82 + (j * 0.37 % 1.64), v = -0.62 + (j * 0.61 % 1) * 0.3 * (1 - (u / 0.9) ** 2) + 0.24 * (u / 0.9) ** 2
      line(m, (x, y) => [x, y], [u - 0.17, v + (j % 3) * 0.03], [u + 0.17, v - (j % 4) * 0.025], 0.013, j % 3 ? him : shadow, 0.004)
    }
    bird(m, at(-0.46, -0.42, 0.9), him, 0, { young: true })
    bird(m, at(0.46, -0.42, 0.9, true), shadow, 0, { young: true })
    cut(m, outline(fish), him, at(0, 0.1, 0.72), 0.006)
  },
  water(m) {
    bird(m, at(0.05, 0.02, 0.76), him, 0)
    bird(m, at(0.05, -0.02, 0.76, false, -0.92), shadow, 0)
    for (const [y, a, b] of [[0, -0.96, -0.3], [0, 0.34, 0.95], [-0.12, -0.55, -0.24], [-0.24, 0.42, 0.86], [-0.4, -0.72, -0.4], [-0.54, 0.3, 0.6]]) ripple(m, y, a, b, 0.004)
    for (let j = 0; j < 7; j++) line(m, (x, y) => [x, y], [-0.92 + j * 0.07, 0], [-0.98 + j * 0.085, 0.42 + (j * 5 % 4) * 0.08], 0.012, him, 0.002)
  },
  evening(m) {
    const low = Array.from({ length: 15 }, (_, j) => [-0.72 + 0.2 * Math.cos(j * Math.PI / 14), -0.24 + 0.2 * Math.sin(j * Math.PI / 14)])
    cut(m, low, '#c98f3a', (x, y) => [x, y], 0)
    ripple(m, -0.25, -1, 1, 0.002)
    // It lies along the ground, as long as the evening.
    bird(m, (u, v) => [-0.34 + v * 1.28 + u * 0.1, -0.27 - u * 0.24 - v * 0.2], shadow, 0.003)
    bird(m, at(-0.34, -0.26, 0.62), him, 0.006)
  },
  crown(m) {
    bird(m, at(0.34, -0.66, 1.16, true), shadow, 0, { crown: true })
    bird(m, at(-0.52, -0.66, 0.78), him, 0.006, { crown: true })
    ripple(m, -0.67, -1, 1, 0.003)
  },
  // The crown again. The light falls on him and there's nothing behind him.
  gilded(m) {
    for (let j = 0; j < 7; j++) line(m, (x, y) => [x, y], [-0.62 + j * 0.03, 0.72 - j * 0.02], [-0.98 + j * 0.3, -0.64], 0.006, '#e9b949', 0.002)
    bird(m, at(0.06, -0.62, 1.12), him, 0.006, { crown: '#d99a1f' })
    ripple(m, -0.63, -1, 1, 0.003)
    for (const [y, a, b] of [[-0.7, -0.84, -0.3], [-0.75, 0.24, 0.8]]) ripple(m, y, a, b, 0.004)
  },
  flight(m) {
    // Up and away, smaller as they go. The water they left is along the bottom.
    for (const [x, y, size, back] of [[0.72, 0.56, 0.3], [0.38, 0.4, 0.38], [-0.02, 0.24, 0.46], [-0.52, -0.06, 0.66, true]])
      cut(m, outline(back ? turning : flying), him, at(x, y, size))
    for (const [y, a, b] of [[-0.5, -1, 0.1], [-0.58, 0.3, 0.95], [-0.68, -0.7, -0.1]]) ripple(m, y, a, b, 0.004)
    // His shadow hasn't left yet.
    cut(m, outline(turning), shadow, at(-0.5, -0.56, 0.6, false, -0.5), 0.002)
  },
  // The same bird three times, a little further up each time.
  height(m) {
    ripple(m, -0.38, -1, 1, 0.003)
    for (const [x, y, size, left] of [[-0.62, -0.1, 0.4, 0.38], [-0.04, 0.2, 0.46, 0.22], [0.58, 0.48, 0.52, 0.09]]) {
      cut(m, outline(flying), him, at(x, y, size, false, 1, 0.1))
      cut(m, outline(flying), shadow, at(x, -0.53, left, false, -0.6), 0.002)
    }
    for (const [y, a, b] of [[-0.66, -0.9, -0.3], [-0.72, 0.1, 0.8]]) ripple(m, y, a, b, 0.004)
  },
  // The postman is knocking on nothing, and nothing is standing right in front of him.
  postman(m) {
    bird(m, at(0.42, -0.5, 1.12, true), shadow, 0)
    bird(m, at(0.42, -0.53, 1.12, true, -0.2), shadow, 0)
    cut(m, outline(caller), him, at(-0.4, -0.52, 0.98), 0.006)
    cut(m, outline('-.34 .22 -.1 .22 -.08 .46 -.3 .48'), shadow, at(-0.4, -0.52, 0.98), 0.01)
    for (const [y, a, b] of [[-0.53, -0.02, 1], [-0.62, 0.3, 0.86], [-0.7, -0.3, 0.2]]) ripple(m, y, a, b, 0.004)
  },
}

// His shadow on its own, lying on the ground from x, z and pointing along `angle`. It has nothing to cast it.
export function loneShadow(m, x, y, z, size, angle) {
  const sin = Math.sin(angle), cos = Math.cos(angle), flat = (u, v) => [x + size * (v * sin + u * cos), y, z + size * (v * cos - u * sin)]
  const contour = outline(grown).map(([u, v]) => new Vector2(u, v))
  for (const t of ShapeUtils.triangulateShape(contour, [])) m.triangle(...t.map(j => flat(...outline(grown)[j])), '#ffffff')
  for (const u of [-0.14, -0.02]) m.quad(flat(u - 0.012, 0), flat(u + 0.032, 0), flat(u + 0.012, 0.31), flat(u - 0.01, 0.31), '#ffffff')
}

const wash = color => new MeshBasicMaterial({ vertexColors: !color, color: color ?? '#ffffff', transparent: true, opacity: 0, depthWrite: false, side: DoubleSide })

// A sheet in its frame, standing at x, y, z. Returns (glow) => {}, with how far the light has come up
// behind it from 0 to 1.
export function shadowSheet(parent, x, y, z, picture, { lean = -0.3, turn = 0 } = {}) {
  const g = group(parent, x, y, z), m = new Cut()
  g.name = 'sheet'
  g.rotation.y = turn
  for (const s of [-1, 1]) {
    m.box(s * 1.2, 1.2, -0.05, 0.13, 2.4, 0.13, timber)
    m.beam([s * 1.2, 1.5, -0.1], [s * 1.2, 0, -0.85], 0.05, timber, 5)
  }
  m.mesh(g)
  const hung = group(g, 0, 1.34, 0), frame = new Cut()
  hung.rotation.x = lean
  for (const s of [-1, 1]) {
    frame.box(0, s * 0.92, 0, 2.5, 0.1, 0.1, '#8a6a45')
    frame.box(s * 1.16, 0, 0, 0.08, 1.8, 0.08, '#8a6a45')
    // Laced in at the sides, as it was the day it dried.
    for (let j = -3; j <= 3; j++) frame.beam([s * 1.16, j * 0.25, 0.05], [s * 1.02, j * 0.24 + 0.05, 0.02], 0.014, husk, 3)
  }
  const torn = Array.from({ length: 24 }, (_, j) => {
    const a = TAU * j / 24, k = Math.max(Math.abs(Math.cos(a)) / 1.06, Math.abs(Math.sin(a)) / 0.84)
    return [Math.cos(a) / k + 0.014 * ((j * 7) % 3 - 1), Math.sin(a) / k + 0.016 * ((j * 5) % 3 - 1)]
  })
  const flat = (x, y) => [x, y]
  cut(frame, torn, pulp, flat, 0)
  for (let j = 0; j < 9; j++) line(frame, flat, [-0.94, -0.7 + j * 0.175], [0.94, -0.69 + j * 0.175], 0.004, '#e4d3a6', 0.004)
  frame.mesh(hung)
  const warm = new Cut(), drawn = new Cut(), paint = wash('#ffd98a'), dye = wash()
  cut(warm, torn, pulp, flat, 0.012)
  pictures[picture](drawn)
  const light = warm.mesh(hung, 0, 0, 0, paint, false), image = drawn.mesh(hung, 0, 0, 0.022, dye, false)
  light.receiveShadow = image.receiveShadow = false
  image.name = 'picture'
  image.renderOrder = 1
  return k => {
    light.visible = image.visible = k > 0
    paint.opacity = 0.72 * k
    dye.opacity = Math.max(0, k * 1.3 - 0.3)
  }
}
