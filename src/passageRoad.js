import { Cut, choose, cream, gold, group, random, shadow } from './paper.js'
import { passageCenter } from './passages.js'
import { house, lantern, tree } from './village.js'

const cobbles = ['#dc9972', '#ca886a', '#cf9178', '#e5aa82', '#cb8c73']
const cart = ['#e7bf84', '#d6a669', '#e0b478', '#edc98f']
const grass = ['#6f8038', '#93983c', '#b9a53a', '#587337', '#a8a243']
const halfWidth = { cobbles: 2.7, cart: 1.6 }
const step = 8

// How much of the second surface shows at `s`. Stones go missing over the middle third.
export const wear = (length, s) => Math.max(0, Math.min(1, (s / length - 0.33) * 3))

function stretch(parent, area, start, r) {
  const { length, surfaces, width } = area
  const m = new Cut(), details = new Cut()
  const mid = s => passageCenter(length, s)
  m.quad([-48, 0, -start], [48, 0, -start], [48, 0, -start - step], [-48, 0, -start - step], '#95983f')
  const surface = s => surfaces[r() < wear(length, s) ? 1 : 0]
  const edge = s => {
    const t = wear(length, s)
    return halfWidth[surfaces[0]] * (1 - t) + halfWidth[surfaces[1]] * t
  }
  // Packed earth lies under the cart track and shows where the cobbles have gone.
  const earth = s => (surfaces[0] === 'cart' ? 1 - wear(length, s) : 0) + (surfaces[1] === 'cart' ? wear(length, s) : 0)
  const turn = s => -Math.atan(mid(s + 0.5) - mid(s - 0.5))
  for (let s = start; s < start + step - 0.01; s += 0.4) {
    if (earth(s) > 0) m.box(mid(s), 0.004, -s, halfWidth.cart * 1.9, 0.012, 0.5, '#dcb174', 0, 0, turn(s))
    for (const side of [-1, 1]) {
      if (r() < earth(s)) m.box(mid(s) + side * 0.6, 0.036, -s, 0.14, 0.01, 0.46, '#bd8a55', 0, 0, turn(s))
      if (r() < 0.22) details.rings(mid(s) + side * (edge(s) + 0.2 + r() * 0.2), 0, -s,
        [[0, 0.2, 0.17], [0.12, 0.17, 0.14], [0.17, 0.08]], 6, choose(r, ['#b69a86', '#9b8580', '#c9ad90']), r())
    }
  }
  // Staggered rows of stone or trodden earth.
  for (let row = 0; row < Math.round(step / 0.5); row++) {
    const s = start + row * 0.5
    for (let i = -4; i <= 4; i++) {
      const across = (i + (row % 2) * 0.5) * 0.66
      if (Math.abs(across) > edge(s) + r() * 0.25) continue
      if (surface(s) === 'cobbles') {
        const h = 0.045 + r() * 0.018
        m.box(mid(s) + across, h / 2, -s, 0.63, h, 0.47, choose(r, cobbles), 0, 0, turn(s) + (r() - 0.5) * 0.05)
      } else if (Math.abs(across) < halfWidth.cart && r() < 0.6)
        m.box(mid(s) + across, 0.02 + r() * 0.006, -s, 0.34 + r() * 0.36, 0.012, 0.24 + r() * 0.24, choose(r, cart), 0, 0, turn(s) + r() * 0.24)
    }
  }
  for (let i = 0; i < 520; i++) {
    const s = start + r() * step, side = r() < 0.5 ? -1 : 1
    const x = mid(s) + side * (edge(s) + 0.25 + r() ** 1.6 * 15), h = 0.14 + r() * 0.34, color = choose(r, grass)
    for (let k = -1; k <= 1; k++)
      details.blade([x, 0, -s], [x + k * h * 0.6, h * (1 - r() * 0.4), -s + (r() - 0.5) * 0.3], h * 0.2, color)
    if (r() < 0.16) details.tube(x, h * 0.8, -s, 0.08, 0.08, choose(r, [cream, gold, '#f0633a']), 5, 0.04)
  }
  for (const [side, from, to] of area.fence) {
    const at = s => [mid(s) + side * (width + 0.35), -s]
    for (let s = start; s < start + step; s += 2) {
      if (s < from || s > to) continue
      const [x, z] = at(s)
      details.box(x, 0.5, z, 0.17, 1.04, 0.17, '#6b3b31', (r() - 0.5) * 0.1)
      if (s + 2 > to) continue
      const [u, w] = at(s + 2)
      for (const h of [0.35, 0.76]) details.beam([x, h, z], [u, h, w], 0.062, '#9b5f3c', 4)
    }
  }
  m.mesh(parent, 0, 0, 0, undefined, false)
  details.mesh(parent)
  const here = ([, s]) => s >= start && s < start + step
  for (const [x, s] of area.lamps.filter(here)) {
    lantern(parent, mid(s) + x, 1.53, -s, 0.86, true)
    shadow(parent, mid(s) + x, -s, 0.9)
  }
  for (const [x, s] of area.trees.filter(here)) tree(parent, mid(s) + x, -s, r, 0.8 + r() * 0.35)
  // Front doors face the road, so a house looks right in both directions.
  for (const [x, s] of area.houses.filter(here)) house(parent, mid(s) + x, -s, r).rotation.y = (-Math.sign(x) * Math.PI) / 2
}

// Returns a function that shows the stretch around the knight, like the other roads in world.js.
export function passageRoad(parent, area, turned) {
  const { length } = area, r = random(4107 + length)
  const land = group(parent)
  if (turned) {
    land.rotation.y = Math.PI
    land.position.z = -length
  }
  const chunks = []
  for (let start = -40; start < length + 40; start += step) {
    const chunk = group(land)
    stretch(chunk, area, start, r)
    // Where this stretch begins and ends in the direction of travel.
    chunks.push({ chunk, near: turned ? length - start - step : start })
  }
  return s => {
    for (const { chunk, near } of chunks) chunk.visible = near < s + 42 && near + step > s - 12
  }
}
