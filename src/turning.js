// The fork at the start of Lantern Wood, where the lane from Birch Bridge joins the road.
const wood = 1
// The middle of the lane, as a curve that leaves the road and bends away to the left.
const [a, b, c, d] = [[0.4, 2.2], [-4, 5.6], [-7, 8.2], [-22, 8]]
export const lane = Array.from({ length: 49 }, (_, i) => {
  const t = i / 48, u = 1 - t
  return [0, 1].map(k => u ** 3 * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t ** 3 * d[k])
})

// The closest point on the lane, up to its point number `last`.
export function nearest(x, s, last = lane.length - 1) {
  let best
  for (let i = 0; i < last; i++) {
    const [x0, s0] = lane[i], [x1, s1] = lane[i + 1], dx = x1 - x0, ds = s1 - s0
    const t = Math.max(0, Math.min(1, ((x - x0) * dx + (s - s0) * ds) / (dx * dx + ds * ds)))
    const at = { x: x0 + dx * t, s: s0 + ds * t }
    at.gap = Math.hypot(x - at.x, s - at.s)
    if (!best || at.gap < best.gap) best = at
  }
  return best
}

// The way out, where the lane starts to bend out of sight.
const out = lane.findIndex(([x]) => x < -6.6)
const [[x0, s0], [x1, s1]] = [lane[out - 1], lane[out + 1]], length = Math.hypot(x1 - x0, s1 - s0)
export const laneEnd = { x: lane[out][0], s: lane[out][1], dx: (x1 - x0) / length, ds: (s1 - s0) / length }

// Where the knight ends up when heading for (x, s), given the closest spot `road` on the road itself.
// They can walk up the lane a little past the way out.
const half = 1.25
export function alongLane(zone, x, s, road) {
  if (zone !== wood || s > 12) return road
  const at = nearest(x, s, out + 2)
  const pull = Math.min(1, half / (at.gap || 1))
  const spot = { x: at.x + (x - at.x) * pull, s: at.s + (s - at.s) * pull }
  return spot.s >= 0 && Math.hypot(x - spot.x, s - spot.s) < Math.hypot(x - road.x, s - road.s) ? spot : road
}

// Two gaps on the right bank, each between a pair of lamps. The first is the lower bridge from Postman's Ford,
// past the first fox. The second goes up to Fox Shrine.
export const lowerBridge = { s: 19.6, x: 6.2, dx: 1, ds: 0 }
export const woodTrail = { s: 42.4, x: 1.1, dx: 1, ds: 0 }
export const rightGap = s => [lowerBridge, woodTrail].find(o => Math.abs(s - o.s) < 2.5)
export const opening = (zone, side, x, s, room) => zone === wood && (side > 0 ? !!rightGap(s) : nearest(x, s).gap < room)
export const bankGap = (zone, side, s) => zone === wood && (side > 0 ? !!rightGap(s) : s >= 0 && s <= 12)
