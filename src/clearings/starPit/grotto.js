import { Cut, TAU, choose, glow, group, shade } from '../../paper.js'
import { brass, parchment, receding, rubble, slate, star, starlight } from '../oldQuarry/stone.js'
import { drop, entrances, print } from './layout.js'
import { seam } from './terraces.js'

const night = '#1f1536', pearl = '#d2ffea', jade = '#53efdf'
const rock = ['#42365d', '#3d3760', '#474675', '#514471']

// Pressed into the last sheet of slate. A cut edge catches the light
// on the near side of each pad and falls into shadow on the far side.
function footprint(m, x, z, r) {
  const pad = (u, v, w, d) => {
    const ring = (i, k, h) => {
      const a = TAU * i / 14
      return [x + u + w * k * Math.sin(a), 0.045 + h, z + v + d * k * Math.cos(a)]
    }
    for (let j = 0; j < 14; j++) {
      const c = Math.cos((j + 0.5) * TAU / 14)
      m.quad(ring(j, 1.09, 0.02), ring(j + 1, 1.09, 0.02), ring(j + 1, 0.98, 0.07), ring(j, 0.98, 0.07), c > 0 ? '#ae91a7' : slate)
      m.quad(ring(j, 0.98, 0.07), ring(j + 1, 0.98, 0.07), ring(j + 1, 0.78, 0), ring(j, 0.78, 0), c > 0 ? '#897195' : night)
      m.triangle(ring(j, 0.78, 0), ring(j + 1, 0.78, 0), [x + u, 0.046, z + v], '#362846')
    }
  }
  pad(0, 0.78, 1.6, 1.35)
  for (const k of [-1, 0, 1]) {
    const v = k ? -0.76 : -1.36
    pad(k * 1.36, v, 0.61, 0.81)
    m.triangle([x + k * 1.36 - 0.22, 0.06, z + v - 0.87], [x + k * 1.36 + 0.22, 0.06, z + v - 0.87],
      [x + k * 1.63, 0.06, z + v - 1.53], night)
  }
  for (let j = 0; j < 25; j++) {
    const a = r() * TAU
    rubble(m, r, x + Math.sin(a) * 2.45, 0, z + Math.cos(a) * 2.65, 0.07 + r() * 0.15, receding)
  }
}

export function caps(m, lit, r, x, y, z, size) {
  for (let j = 0; j < 4; j++) {
    const h = size * (1 - j * 0.2), u = x + size * [0, -0.44, 0.36, 0.1][j], v = z + size * j * 0.23
    m.tube(u, y, v, h * 0.09, h * 0.75, '#93c6cf', 6, h * 0.064)
    lit.rings(u, y, v, [[h * 0.58, h * 0.1], [h * 0.68, h * 0.43], [h * 0.76, h * 0.42],
      [h * 0.96, h * 0.22], [h, h * 0.09]], 9, [pearl, '#bcffee', jade, '#31b1c9'])
    for (let k = 0; k < 5; k++) {
      const a = k * TAU / 5 + j
      lit.tube(u + Math.sin(a) * h * 0.26, y + h * 0.91, v + Math.cos(a) * h * 0.26, h * (0.04 + r() * 0.03), h * 0.03, pearl, 6)
    }
  }
}

export function grotto(parent, r) {
  const { x, s } = entrances.grottoMouth, g = group(parent, x, -drop * 3, -s)
  const m = new Cut(), lit = new Cut()
  footprint(m, print.x - x, s - print.s, r)

  // Cut through a stack of folded arches. The cyan inner lip picks up
  // the color of the first glowcaps beyond the threshold.
  const arc = (a, w, h, z) => [Math.cos(a) * w, 0.04 + Math.sin(a) * h, z]
  const layers = [[6.9, 7.6, -2.5], [4.9, 6, -0.6], [3.5, 5.4, 0.36], [2.8, 4.35, 0.48],
    [2.55, 4.16, 0.35], [2.24, 3.92, -0.32], [1.84, 3.5, -0.45], [1.42, 3.08, -1], [0, 0, -1.5]]
  for (let i = 1; i < layers.length; i++) for (let j = 0; j < 12; j++) {
    const a = Math.PI * j / 12, b = Math.PI * (j + 1) / 12
    const c = [null, slate, '#423454', '#66587b', brass, night, '#2b798c', '#255073', night][i]
    m.quad(arc(a, ...layers[i - 1]), arc(b, ...layers[i - 1]), arc(b, ...layers[i]), arc(a, ...layers[i]), shade(c, 0.78 + r() * 0.45))
  }
  for (const k of [-1, 1]) {
    for (let j = 0; j < 10; j++) {
      const u = k * (3.9 + r() * 3.8), h = 1.9 + r() * 4
      m.rings(u, -6, -0.6 - r() * 2, [[0, 2], [6 + h * 0.8, 1.6], [6 + h, 1]], 6, choose(r, rock), r())
    }
    // The beds of broken slate support even the outermost glowcaps.
    for (const [u, v, w] of [[3.35, 1, 1.72], [2.88, 4.3, 0.96], [2.91, 8.8, 0.77]]) {
      m.rings(k * u, 0, v, [[-5, w * 0.6], [-0.32, w], [0.04, w * 0.95]], 8, [rock[0], rock[2]])
    }
    caps(m, lit, r, k * 3.35, 0.04, 0.4, 2.3)
    caps(m, lit, r, k * 2.88, 0.04, 4, 1.2)
    caps(m, lit, r, k * 1.34, 0, -0.35, 0.78)
    caps(m, lit, r, k * 2.91, 0.04, 8.6, 0.75)
  }
  seam(g, m, r, 0, 5, 0.69, 1.18)
  m.mesh(g)
  lit.mesh(g, 0, 0, 0, 'light')
  const gate = new Cut()
  for (let i = -2; i <= 2; i++) gate.box(i * 0.84, 1.72, 0, 0.7, 3.6 - i * i * 0.18, 0.19, slate)
  for (const k of [-1, 1]) gate.box(0, 1.65, 0.17, 4.9, 0.3, 0.18, brass, k * 0.62)
  star(gate, 0, 1.65, 0.31, 0.68, parchment, { up: true })
  const bars = gate.mesh(g, 0, 0, 0.13)
  const pulse = group(g, 0, 1.75, 0.72)
  glow(pulse, 0, 0, 0, 4.6)
  const taps = new Cut()
  for (const k of [-1, 1]) for (let j = -1; j <= 1; j++)
    taps.blade([k * 0.62, j * 0.25, 0], [k * 1.16, j * 0.64, 0], 0.088, starlight)
  taps.mesh(pulse, 0, 0, 0, 'light')
  return (pit, reduce) => {
    bars.visible = pit.locked
    pulse.visible = pit.pulse > 0.1
    pulse.scale.setScalar(reduce ? 1 : 0.7 + (1 - pit.pulse) * 0.8)
  }
}
