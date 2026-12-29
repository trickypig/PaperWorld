// Village coordinates match the knight's save. Positive s is north, toward the gate.
export const bridge = { x: -10.5, s: 3.4, length: 5.8, width: 3.4, top: 0.11 }
export const villageElevation = (x, s) =>
  Math.abs(x - bridge.x) <= bridge.length / 2 && Math.abs(s - bridge.s) <= bridge.width / 2 ? bridge.top : 0
export const stream = s => bridge.x - 0.83 * Math.sin((s - bridge.s) * 0.48)
export const bank = s => 1.64 + 0.18 * Math.cos(s * 0.65)

// Front door, facing, scale and market awning. Leave a lane behind the shops.
export const shops = [
  { x: -5.15, s: 8.9, angle: 0.21, size: 0.83, stall: true },
  { x: 5.45, s: 8.6, angle: -0.16, size: 0.88 },
  { x: 12.65, s: 8.4, angle: -0.28, size: 0.81, stall: true },
  { x: -16.4, s: 7.7, angle: 0.32, size: 0.88 },
]
export const posts = [
  [-7.6, 1.7], [-7.6, 5.1], [-13.4, 1.7], [-13.4, 5.1],
  [2.85, -2.5], [-1.95, -2.5], [-2.4, 14.3], [2.4, 14.3], [12.8, 1.3],
]

export const roadSigns = [
  { x: 12.4, s: 5.55, direction: 1, label: 'Lantern Wood' },
  { x: -15.8, s: 5.6, direction: -1, label: 'Mosswater Mill' },
]

// Preserve the five trios of coins and their original save IDs on the new lanes.
export function villageCoins() {
  const coins = []
  const trails = [
    [-9, bridge.s, -1.5, 0], [8.4, 3.4, 1.5, 0], [9.1, 8, 0, 1.5],
    [-4, 14.4, -1.5, 0], [0, 12.6, 0, 1.4],
  ]
  trails.forEach(([x, s, dx, ds], j) => {
    for (let q = 0; q < 3; q++)
      coins.push({ type: 'coin', x: x + dx * q, s: s + ds * q, id: '0coin' + (j + 2) + '-' + q })
  })
  return coins
}

export function villageFloor(x, s) {
  if (s < -2.7 || s > 16.5 || x < -17.3 || x > 13.6) return false
  if (x < stream(s) && (s < 0 || s > 6.6)) return false
  if (Math.abs(s - bridge.s) > bridge.width / 2 - 0.43) {
    if (Math.abs(x - stream(s)) < bank(s) + 0.38) return false
    if (Math.abs(x - bridge.x) < bridge.length / 2 && Math.abs(s - bridge.s) < 2.1) return false
  }
  for (const shop of shops) {
    const dx = x - shop.x, ds = s - shop.s
    const u = dx * Math.cos(shop.angle) + ds * Math.sin(shop.angle)
    const v = ds * Math.cos(shop.angle) - dx * Math.sin(shop.angle)
    const front = shop.stall ? -2.1 : -0.4
    if (Math.abs(u) < 2.7 * shop.size + 0.42 &&
        v > front * shop.size - 0.42 && v < 5.3 * shop.size + 0.42) return false
  }
  if (roadSigns.some(post => Math.hypot(post.x - x, post.s - s) < 0.45)) return false
  return !posts.some(([px, ps]) => Math.hypot(px - x, ps - s) < 0.48)
}
