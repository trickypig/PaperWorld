import { Cut, group, shadow } from './paper.js'

// Brush strokes for each painted letter. A capital is 1 tall and the first number is its width.
const bowl = [[0.22, 0.6], [0.05, 0.42], [0.06, 0.14], [0.22, 0], [0.4, 0.14], [0.41, 0.44], [0.22, 0.6]]
const letters = {
  L: [0.5, [[0.05, 1], [0.03, 0.02], [0.45, 0.06]]],
  W: [0.9, [[0, 1], [0.2, 0.02], [0.42, 0.72], [0.62, 0.02], [0.86, 1.04]]],
  a: [0.52, [[0.42, 0.52], [0.25, 0.6], [0.06, 0.42], [0.05, 0.15], [0.2, 0], [0.38, 0.16], [0.42, 0.58]], [[0.41, 0.3], [0.5, 0.02]]],
  d: [0.5, bowl, [[0.44, 1.02], [0.43, 0.01]]],
  e: [0.46, [[0.06, 0.3], [0.4, 0.36], [0.34, 0.56], [0.18, 0.6], [0.05, 0.38], [0.08, 0.1], [0.24, 0], [0.42, 0.1]]],
  n: [0.46, [[0.05, 0.6], [0.06, 0]], [[0.06, 0.38], [0.2, 0.58], [0.36, 0.52], [0.39, 0.02]]],
  o: [0.47, bowl],
  r: [0.38, [[0.05, 0.6], [0.07, 0]], [[0.07, 0.36], [0.2, 0.56], [0.36, 0.55]]],
  t: [0.44, [[0.2, 0.92], [0.19, 0.15], [0.28, 0], [0.4, 0.06]], [[0.02, 0.6], [0.4, 0.65]]],
}
const spacing = 0.13
const widthOf = word => [...word].reduce((w, c) => w + letters[c][0] + spacing, -spacing)

// Paint a word with its middle at x, standing on y. No two letters sit quite level.
function paint(m, word, x, y, z, size) {
  let at = x - (widthOf(word) * size) / 2
  for (const [j, c] of [...word].entries()) {
    const [width, ...strokes] = letters[c]
    const lift = 0.028 * Math.sin(j * 2.3 + word.length), lean = 0.06 * Math.sin(j * 1.7 + 1)
    for (const line of strokes) {
      const points = line.map(([u, v]) => [at + (u + v * lean) * size, y + lift + v * size, z])
      for (let i = 1; i < points.length; i++) m.beam(points[i - 1], points[i], 0.036, '#38202a', 5, 0.03)
    }
    at += (width + spacing) * size
  }
}

// An old road sign: a crooked post and a plank sawn to a point, aimed east.
export function signpost(parent, x, s, lines) {
  const g = group(parent, x, 0, -s), m = new Cut()
  m.box(0, 1.1, -0.1, 0.2, 2.5, 0.19, '#6b4433', 0.045)
  m.box(-0.06, 2.37, -0.1, 0.25, 0.1, 0.24, '#8b6047', 0.045)
  for (const [px, pz, size] of [[-0.24, 0.06, 0.19], [0.2, 0.1, 0.15], [0.05, 0.2, 0.12]])
    m.tube(px, 0, pz, size, size * 0.9, '#8f8078', 6, size * 0.6)
  m.mesh(g)
  const board = group(g, 0.12, 1.55, 0.06), p = new Cut()
  // Lean back a little, toward the light.
  board.rotation.set(-0.2, 0, -0.045)
  const left = -1.22, right = 0.95, tip = 1.72, depth = 0.1
  // Two weathered boards nailed side by side share the arrowhead.
  for (const [low, high, color] of [[-0.6, -0.012, '#d0a26c'], [0.012, 0.6, '#ddb27c']]) {
    const inner = Math.abs(low) < 0.1 ? low : high, outer = inner === low ? high : low
    const start = left + (outer > 0 ? 0.05 : 0)
    p.box((start + right) / 2, (low + high) / 2, 0, right - start, high - low, depth, color)
    for (const z of [-depth / 2, depth / 2]) p.triangle([right, outer, z], [right, inner, z], [tip, inner, z], color)
    p.quad([right, outer, -depth / 2], [tip, inner, -depth / 2], [tip, inner, depth / 2], [right, outer, depth / 2], '#8a5f40')
    p.box((left + right) / 2 - 0.2, (low + high) / 2 + 0.1, depth / 2 + 0.002, 1.3, 0.016, 0.006, '#a17448', 0.012)
  }
  for (const y of [-0.42, 0.42]) p.tube(-0.08, y, depth / 2, 0.035, 0.03, '#4a3a3c', 6)
  p.mesh(board)
  const ink = new Cut()
  lines.forEach((word, j) => paint(ink, word, -0.08, j ? -0.49 : 0.09, depth / 2 + 0.02, 0.44))
  ink.mesh(board, 0, 0, 0, undefined, false)
  shadow(g, 0, 0, 1.3)
}
