import { Cut, choose, dispose, gold, group, random, shade } from './paper.js'
import { center } from './story.js'
import { bridge } from './clearings/postmansFord/bridge.js'
import { woodEntrance } from './passages/shrine/scenery.js'
import { lane, lowerBridge, nearest, rightGap, woodTrail } from './turning.js'
import { zones } from './zones.js'
import { birch } from './clearings/birch/scenery.js'
import { tree } from './village.js'

const golden = [gold, '#f19319', '#ffe35b', '#e78019']
const cobbles = ['#de9965', '#e6a26d', '#eba868', '#db9969', '#ecb575']
const grass = ['#517534', '#718b34', '#b9a53a', '#df8826', '#9c9d31']
const near = -4, far = 25, left = -34
// White trunks line the lane. The first pair stands where the roads part.
const birches = [[-4.3, 9.7], [-7.9, 10.6], [-11.6, 11.6], [-15.6, 11.1], [-20, 11.4], [-10.6, 4.3], [-14.6, 4.6], [-19, 4.9]]
const behind = [[-6.2, 14], [-11, 15.2], [-16.5, 15], [-22.5, 14], [-25, 9.6], [-24.5, 6], [-23.5, 1.8], [-17, 0.4]]

// Reeds and flat stones at the foot of the road, where the path comes up from Frog Pool.
function waterside(parent, i, r) {
  const m = new Cut()
  for (let j = 0; j < 9; j++) {
    const s = -4.2 + j * 0.62, x = center(i, s) + (j % 2 ? 0.75 : -0.75) + (r() - 0.5) * 0.4, size = 0.5 + r() * 0.2
    m.rings(x, 0.02, -s, [[0, size, size * 0.8], [0.07, size * 0.93, size * 0.74]], 8, [choose(r, ['#7f9a94', '#92aaa0', '#6f8b88'])], r())
    if (r() < 0.6) m.tube(x + 0.2, 0.08, -s, 0.13, 0.02, '#71872d', 6)
  }
  for (const side of [-1, 1])
    for (let j = 0; j < 26; j++) {
      const s = -4.5 + r() * 5.6, x = center(i, s) + side * (zones[i].width - 0.35 + r() * 0.7), h = 0.9 + r() * 0.9, lean = (r() - 0.5) * 0.35
      m.blade([x, 0, -s], [x + lean, h, -s + (r() - 0.5) * 0.2], 0.05, choose(r, ['#4d793d', '#71872d', '#8a9440']))
      if (r() < 0.4) m.beam([x, 0, -s], [x + lean * 0.6, h + 0.2, -s], 0.02, '#71872d', 4), m.tube(x + lean * 0.6, h + 0.1, -s, 0.065, 0.32, '#6b3b31', 6)
    }
  m.mesh(parent)
}

// The lane to Birch Bridge at the start of Lantern Wood. `chunks` are the stretches of the main
// road, already built. Its maples give way to birches here, and one lamp post makes room for
// the camera.
export function turning(parent, i, chunks) {
  for (const { chunk, start } of chunks) {
    for (const o of [...chunk.children]) {
      if (!o.isGroup) continue
      const { x, z } = o.position
      if (x < -4 && -z > -1 && -z < 14) dispose(o)
      // Make room for the bridge, and for the stepping stones and their pair of pleated lamps.
      if (x > (rightGap(-z)?.x ?? Infinity)) dispose(o)
    }
    const here = ({ s }) => start <= s && start + 10 > s
    if (here(woodTrail)) woodEntrance(chunk, woodTrail)
    if (here(lowerBridge)) bridge(chunk, random(1802), lowerBridge.x + 0.9, -lowerBridge.s, { length: 13 })
  }
  const land = group(parent), r = random(2107), m = new Cut(), details = new Cut()
  const edge = s => center(i, s) - zones[i].width
  // Level beside the lane, then gently rising to meet the cut end of the bank beyond it. It drops
  // away at the far sides.
  const height = (x, s) => {
    const rim = Math.min(1, (s - near) / 3, (far - s) / 3)
    const swell = Math.max(0, Math.min(1, (nearest(x, s).gap - 2) / 5)) * Math.min(1, (edge(s) - x) / 4)
    const slope = Math.max(0, Math.min(1, (s - 9.8) / 3.4)) * Math.max(0, Math.min(1, (edge(s) - x - 0.3) / 3.6))
    return -0.03 + slope * 1.75 + Math.max(0, swell) * (0.5 + 0.22 * Math.sin(x * 0.9 + s * 0.6)) - (1 - rim) * 0.7
  }
  const columns = 22, at = (n, s) => {
    const x = edge(s) + (left - edge(s)) * (n / columns) ** 1.3
    return [x, height(x, s), -s]
  }
  for (let s = near; s < far; s++)
    for (let n = 0; n < columns; n++) {
      // Rust near the maples, and green toward the river.
      const color = shade(choose(r, n < 5 + r() * 3 ? ['#a8743a', '#a27a3c'] : ['#929940', '#8b9440']), 0.94 + r() * 0.12)
      m.quad(at(n, s), at(n + 1, s), at(n + 1, s + 1), at(n, s + 1), color)
    }
  // Rows of paving laid across the lane, thinning out as it goes.
  for (let k = 5, walked = 0; k < lane.length - 1; k++) {
    const [x, s] = lane[k], [u, v] = lane[k + 1], length = Math.hypot(u - x, v - s)
    const dx = (u - x) / length, ds = (v - s) / length, yaw = Math.atan2(ds, dx)
    m.box((x + u) / 2, 0.004, -(s + v) / 2, length * 1.25, 0.03, 3.1, '#b6804d', 0, 0, yaw)
    for (; walked < length; walked += 0.5)
      for (let q = -2; q <= 2; q++) {
        if (r() < (k - 14) * 0.02 + (Math.abs(q) === 2 ? 0.2 : 0)) continue
        const across = (q + (r() - 0.5) * 0.12) * 0.64
        const px = x + dx * walked - ds * across, ps = s + ds * walked + dx * across
        if (px > edge(ps) + 0.3) continue
        m.box(px, 0.03, -ps, 0.46, 0.03 + r() * 0.02, 0.6, choose(r, cobbles), 0, 0, yaw + (r() - 0.5) * 0.08)
      }
    walked -= length
  }
  // Grass, with fallen birch leaves that spill out over the main road.
  for (let j = 0; j < 1500; j++) {
    const s = near + 2 + r() * (far - near - 4), x = edge(s) - r() ** 1.4 * 22, { gap } = nearest(x, s)
    if (gap < 1.75) continue
    const y = height(x, s), h = 0.13 + r() * 0.36, color = choose(r, grass)
    for (const k of [-1, 0, 1]) details.blade([x, y, -s], [x + k * h * 0.7, y + h * (1 - r() * 0.3), -s + r() * 0.1], 0.06, color)
  }
  for (let j = 0; j < 330; j++) {
    const [x, s] = lane[Math.floor(r() * 34)], u = x + (r() - 0.5) * 5, v = s + (r() - 0.5) * 5
    const y = u > edge(v) ? 0.06 : Math.max(0.06, height(u, v) + 0.05), a = r() * 6.3, size = 0.13 + r() * 0.13
    details.blade([u, y, -v], [u + Math.sin(a) * size, y + 0.02, -v + Math.cos(a) * size], size * 0.4, choose(r, golden), [0, 0, 0], [0, 1, 0])
  }
  // Curb stones turn the corner on both sides.
  for (let k = 9; k < 22; k++) {
    const [x, s] = lane[k], [u, v] = lane[k + 1], length = Math.hypot(u - x, v - s)
    for (const side of [-1, 1]) {
      const px = x - (v - s) / length * side * 1.72, ps = s + (u - x) / length * side * 1.72
      if (px > edge(ps) - 0.1) continue
      details.box(px, 0.07, -ps, length * 0.92, 0.2 + r() * 0.06, 0.34, choose(r, ['#b0796a', '#a87060', '#bd8a72']), 0, 0, Math.atan2(v - s, u - x))
    }
  }
  waterside(land, i, random(88))
  m.mesh(land, 0, 0, 0, undefined, false)
  details.mesh(land)
  for (const [x, s] of birches) {
    const g = group(land, x, height(x, s), -s)
    g.rotation.y = r() * 6
    birch(g, r)
    g.scale.setScalar(0.88 + r() * 0.3)
  }
  for (const [x, s] of behind) tree(land, x, -s, r, 0.95 + r() * 0.4, r() < 0.4).position.y = height(x, s)
  return s => { land.visible = s < 38 }
}
