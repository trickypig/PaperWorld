import { Cut, TAU, choose, group } from '../../paper.js'

// The marsh's colors. See the palette in docs/superpowers/specs/2027-01-01-reedlands-design.md.
// No red here. The hood should be the only red thing on the screen until something is about to hit it.
export const husk = '#e3b557', sedge = '#8e9a45', rush = '#3f5f4a', celadon = '#79b8a4', bottle = '#2f7476'
export const pulp = '#f7ebcb', heron = '#7c93a0', flame = '#ffb84d', inkwell = '#231f3a'

export const timber = '#6f5a48', plank = ['#d2a862', '#c2964f', '#ddb977', '#b58845'], grey = ['#8f9a98', '#7c8b8c', '#a3aba2']
export const greens = ['#8e9a45', '#a9ad55', '#6f8a4a', '#c4b95f'], shade = ['#3f5f4a', '#4d7052', '#35544a', '#5b7a50']
export const gilt = ['#e3b557', '#d3a548', '#edcb7c', '#b7ad4f']

// A clump that grows from one spot. `tones` are its blades, and some carry a feathery plume.
export function reeds(m, r, x, y, z, height, n = 7, tones = greens, plume = '#c9a35a') {
  for (let j = 0; j < n; j++) {
    const a = r() * TAU, d = r() * 0.34, h = height * (0.62 + r() * 0.5), lean = (r() - 0.5) * 0.34 * height
    const u = x + Math.sin(a) * d, w = z + Math.cos(a) * d, tip = [u + lean, y + h, w + (r() - 0.5) * 0.2]
    m.blade([u, y, w], tip, 0.045 + height * 0.022, choose(r, tones), [lean * -0.16, 0, 0])
    if (j % 3) continue
    // One leaf bent over at the knee.
    const knee = [u + lean * 0.6, y + h * 0.66, w], side = r() < 0.5 ? -1 : 1
    m.blade(knee, [knee[0] + side * height * 0.3, knee[1] - height * 0.06, w + 0.06], 0.05 + height * 0.012, choose(r, tones), [side * 0.04, height * 0.07, 0])
    if (height < 0.9 || !plume) continue
    m.beam([u, y, w], [tip[0], tip[1] + height * 0.1, tip[2]], 0.014, '#b99a55', 3)
    for (const k of [-1, 0, 1]) m.blade([tip[0], tip[1], tip[2]], [tip[0] + k * 0.1 + lean * 0.1, tip[1] + height * (0.24 - Math.abs(k) * 0.05), tip[2]], 0.05, plume)
  }
}

export function bulrush(m, r, x, y, z, height) {
  for (let j = 0; j < 3; j++) {
    const u = x + (r() - 0.5) * 0.5, w = z + (r() - 0.5) * 0.3, h = height * (0.75 + r() * 0.35), lean = (r() - 0.5) * 0.2
    m.beam([u, y, w], [u + lean, y + h, w], 0.02, '#8e9a45', 4)
    m.beam([u + lean * 0.86, y + h * 0.84, w], [u + lean, y + h, w], 0.062, '#7a5230', 7)
    m.beam([u + lean, y + h, w], [u + lean * 1.1, y + h + 0.13, w], 0.012, husk, 3)
  }
}

// A folded pad with a notch, and sometimes a flower.
export function lily(m, x, y, z, size, angle, flower) {
  const at = j => { const a = angle + TAU * j / 13; return [x + Math.sin(a) * size, y + 0.05, z + Math.cos(a) * size] }
  for (let j = 0; j < 12; j++) {
    const a = at(j), b = at(j + 1)
    m.triangle([x, y, z], a, b, ['#8fa64e', '#a3b55a', '#7d9a4c'][j % 3])
    m.quad(a, b, [b[0], y - 0.03, b[2]], [a[0], y - 0.03, a[2]], '#4d7052')
  }
  if (!flower) return
  for (let j = 0; j < 10; j++) {
    const a = TAU * j / 10, d = size * (j % 2 ? 0.42 : 0.28)
    m.blade([x, y + 0.05, z], [x + Math.sin(a) * d, y + 0.1 + size * (j % 2 ? 0.16 : 0.36), z + Math.cos(a) * d], size * 0.13, j % 2 ? flower : pulp, [0, -0.03, 0], [0, 1, 0])
  }
  m.tube(x, y + 0.05, z, size * 0.09, size * 0.2, husk, 6)
}

// Water folded from wide facets. `depth(x, z)` is 0 in the shallows and 1 where it is deep, and `ink` how
// much of the south has reached it. Leaves out whatever `skip(x, z)` says to.
const tones = [['#a6d3bd', '#98cab5', '#b5dcc5'], ['#79b8a4', '#6cae9d', '#86c1ab'], ['#4f9791', '#468c89', '#5aa198'], ['#2f7476', '#2a696e', '#367d7d']]
export function water(parent, r, { x: [x0, x1], z: [z0, z1], y, cell = 1.5, depth, ink = () => 0, skip = () => false }) {
  const m = new Cut(), nx = Math.ceil((x1 - x0) / cell), nz = Math.ceil((z1 - z0) / cell)
  const jitter = Array.from({ length: (nx + 1) * (nz + 1) }, () => [(r() - 0.5) * cell * 0.75, (r() - 0.5) * cell * 0.75])
  const at = (i, k) => { const [a, b] = jitter[k * (nx + 1) + i]; return [x0 + i * cell + a, y, z0 + k * cell + b] }
  const tone = (a, b, c) => {
    const x = (a[0] + b[0] + c[0]) / 3, z = (a[2] + b[2] + c[2]) / 3
    if (ink(x, z) > r()) return choose(r, ['#34365a', '#2b2a4a', '#3d4468'])
    return choose(r, tones[Math.max(0, Math.min(3, Math.floor(depth(x, z) * 3.2 + r() * 0.8)))])
  }
  for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
    const [a, b, c, d] = [at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1)]
    if (skip(x0 + (i + 0.5) * cell, z0 + (k + 0.5) * cell)) continue
    m.triangle(a, d, c, tone(a, d, c))
    m.triangle(c, b, a, tone(c, b, a))
  }
  const mesh = m.mesh(parent, 0, 0, 0, undefined, false)
  mesh.name = 'water'
  return mesh
}

// Slivers of sky lying on the water. They slide a little as it moves.
export function glints(parent, r, n, place, y) {
  const m = new Cut()
  for (let j = 0; j < n; j++) {
    const spot = place(r)
    if (spot) m.box(spot[0], y + 0.012, spot[1], 0.3 + r() * 1.1, 0.006, 0.035 + r() * 0.05, choose(r, ['#e6f3dd', '#d3ead6', '#f7f4d8', '#bfe0cf']), 0, 0, (r() - 0.5) * 0.12)
  }
  return m.mesh(parent, 0, 0, 0, 'light', false)
}

// What the herons build, and what they build on.
export function nest(m, r, x, y, z, size) {
  const wood = ['#7c93a0', '#6b6558', '#8f8468', '#5f6a6d']
  m.rings(x, y, z, [[-0.42 * size, 0.4 * size], [-0.12 * size, 0.86 * size], [0, 0.95 * size], [-0.08 * size, 0.7 * size]], 11, ['#5f5a4d', '#7a705a', '#6b6558'])
  for (let j = 0; j < 46; j++) {
    const a = r() * TAU, b = a + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.7), h = -0.34 + r() * 0.34, out = (0.62 + (h + 0.34) * 1.05) * size
    m.beam([x + Math.sin(a) * out, y + h * size, z + Math.cos(a) * out], [x + Math.sin(b) * out * 1.12, y + (h + 0.07 + r() * 0.1) * size, z + Math.cos(b) * out * 1.12], 0.028 * size, choose(r, wood), 4, 0.012)
  }
}

// An old nest, wide enough to stand in, in the fork of a tree that gave up long ago.
// `bed` is the foot of the tree, and `girth` how thick it is there.
export function roost(parent, r, { x, y, width }, bed, girth = 0.36) {
  const m = new Cut(), wood = ['#7c93a0', '#6b6558', '#8f8468', '#a3987a']
  m.rings(x, y, 0, [[-0.75, width * 0.26, 0.5], [-0.3, width * 0.45, 0.95], [-0.05, width * 0.5, 1.05], [-0.03, width * 0.4, 0.8]], 16, ['#5f5a4d', '#7a705a', '#8f8468'])
  for (let j = 0; j < 95; j++) {
    const u = (r() - 0.5) * 2, h = r() * 0.6, wide = width / 2 * (1 - h * 0.5), len = 0.5 + r() * 0.7, z = (r() < 0.6 ? 1 : -1) * (0.6 + r() * 0.5) * (1 - h * 0.4)
    m.beam([x + u * wide - len / 2, y - 0.06 - h, z], [x + u * wide + len / 2, y - 0.06 - h + (r() - 0.5) * 0.24, z + (r() - 0.5) * 0.3], 0.03, choose(r, wood), 4, 0.014)
  }
  // Lined with soft things. Some of them had writing on.
  for (let j = 0; j < 34; j++) m.box(x + (r() - 0.5) * width * 0.86, y - 0.012 + r() * 0.012, (r() - 0.5) * 1.5, 0.3 + r() * 0.4, 0.012, 0.09 + r() * 0.12, choose(r, ['#dcc98a', '#c9b366', pulp, '#b7ad4f']), 0, 0, r() * 3)
  const trunk = [x + (r() - 0.5) * width * 0.3, -1.25]
  for (let j = 0; j < 6; j++) {
    const at = k => [trunk[0] + Math.sin(k * 1.1 + x) * 0.16, bed + (y + 3.2 - bed) * k / 6, trunk[1]]
    m.beam(at(j), at(j + 1), girth * (1 - j * 0.125), choose(r, ['#8c989a', '#77868b', '#9fa8a2']), 7, girth * (1 - (j + 1) * 0.125))
  }
  for (const side of [-1, 1]) {
    m.beam([trunk[0], y - 1.9, trunk[1]], [x + side * width * 0.36, y - 0.5, -0.25], 0.17, '#8c989a', 6, 0.1)
    m.beam([trunk[0], y - 1.3, trunk[1]], [x + side * width * 0.2, y - 0.5, 0.4], 0.12, '#77868b', 5, 0.08)
    const tip = [trunk[0] + side * (0.9 + r() * 0.6), y + 2.2 + r(), trunk[1] - 0.2]
    m.beam([trunk[0], y + 1.1 + r() * 0.6, trunk[1]], tip, 0.11, '#9fa8a2', 5, 0.05)
    m.beam(tip, [tip[0] + side * 0.5, tip[1] + 0.7, tip[2]], 0.05, '#8c989a', 4, 0.01)
  }
  m.mesh(parent)
}

export function deadTree(parent, r, x, y, z, height, nests = []) {
  const g = group(parent, x, y, z), m = new Cut(), bark = ['#8c989a', '#77868b', '#9fa8a2']
  const lean = (r() - 0.5) * 0.8, at = h => [lean * (h / height) ** 2, h, 0]
  for (let j = 0; j < 5; j++) m.beam(at(height * j / 5), at(height * (j + 1) / 5), height * 0.052 * (1 - j * 0.15), choose(r, bark), 7, height * 0.052 * (1 - (j + 1) * 0.15))
  for (let j = 0; j < 7; j++) {
    const h = height * (0.4 + r() * 0.52), side = j % 2 ? 1 : -1, out = height * (0.13 + r() * 0.17), root = at(h)
    const elbow = [root[0] + side * out, h + height * 0.06, (r() - 0.5) * out]
    m.beam(root, elbow, height * 0.02, choose(r, bark), 5, height * 0.013)
    m.beam(elbow, [elbow[0] + side * out * 0.4, elbow[1] + height * (0.06 + r() * 0.1), elbow[2]], height * 0.013, choose(r, bark), 4, 0.01)
  }
  // Where its nests are, for anyone who wants to put a bird in one, and where it broke off.
  g.userData.top = [x + at(height)[0], y + height, z]
  g.userData.nests = nests.map(([side, h, size]) => {
    const spot = [at(h * height)[0] + side * height * 0.17, h * height + height * 0.07, 0.1]
    nest(m, r, ...spot, size)
    return [x + spot[0], y + spot[1], z + spot[2], size]
  })
  m.mesh(g)
  return g
}
