import { trailDistance } from '../trail.js'

// Cider Gate, between Badger Village and Birch Bridge. Positive s is north.
// Everything the knight can bump into is listed here, so the scenery and the movement always agree.

// The way out to each neighbour, facing dx, ds. The ground ends just past the sign.
export const exits = [
  { to: 'Badger Village', x: -16, s: 7.5, dx: -1, ds: 0 },
  { to: 'Birch Bridge', x: 16, s: 14.5, dx: 1, ds: 0 },
  { to: 'Apple Orchard', x: 0, s: 0, dx: 0, ds: -1 },
  { to: 'Lookout Oak', x: 0.8, s: 18.2, dx: 0, ds: 1 },
]

// The gate stands across the road where it climbs northeast, so the bridge shows through it.
// `angle` turns the front of the gate toward the village.
export const gate = { x: 4.4, s: 11.7, angle: -0.82, half: 2.1 }
export const gatePosts = [-1, 1].map(side => ({
  x: gate.x + side * gate.half * Math.cos(gate.angle),
  s: gate.s + side * gate.half * Math.sin(gate.angle),
}))

// The path to Lookout Oak leaves through a gap in the northern hedge.
export const hedgeGap = { x: 0.8, s: 18.7, half: 1.15 }

export const road = [
  [-36, 9.5], [-24, 7.9], [-16, 7.5], [-9, 7.2], [-3.5, 7.5], [0.4, 8.6], [3.2, 10.6], [5.6, 12.8], [8.6, 14.2],
  [12, 14.5], [16, 14.5], [19.5, 15.1], [23, 16.9], [36, 23.5],
]
export const orchardPath = [[-1.4, 8.1], [-1.6, 5.5], [-0.8, 3.4], [0, 1], [0, -6.5]]
export const oakPath = [[1.4, 9.5], [1.7, 13], [0.8, 18.5], [1.6, 24.5]]
export const roadDistance = (x, s) => trailDistance([road], x, s)
export const footpathDistance = (x, s) => trailDistance([orchardPath, oakPath], x, s)

// Sheep keep to the pasture. The knight can walk along its front and east fences.
export const pasture = { west: -16.2, east: -3.6, front: 11.5, back: 18.7 }

// The merchant sleeps beside the cart. Its apples roll off across the road.
export const cart = { x: -1.9, s: 11.1 }
export const merchant = { x: -0.15, s: 10.45 }

// Walk against the pole to turn the stone and press the apples.
export const mill = { x: 10.6, s: 6.7, radius: 1.95, reach: 3.35, start: -0.9 }
export const tub = { x: mill.x - 0.9, s: mill.s - 2.15, radius: 0.36 }

export const lamps = [[-10.5, 9.1], [-5.4, 5.6], [8, 12.1], [12.6, 16.4]]
const trees = [[-13, 3.7], [-7.4, 1.9], [5.4, 2.1], [14.4, 3.1], [14.7, 9.7], [6.2, 16.5]]

const solids = [
  ...trees.map(([x, s]) => [x, s, 0.8]),
  ...gatePosts.map(({ x, s }) => [x, s, 0.62]),
  ...lamps.map(([x, s]) => [x, s, 0.45]),
  [cart.x - 0.55, cart.s, 0.95], [cart.x + 0.5, cart.s, 0.95],
  [merchant.x, merchant.s, 0.75],
  [mill.x, mill.s, mill.radius + 0.35],
  [tub.x, tub.s, tub.radius + 0.3],
]

export function ciderFloor(x, s) {
  const inside = Math.abs(x) < 15.4 && s > 0.3 && s < 17.7
  const lane = exits.some(o => o.dx
    ? Math.abs(s - o.s) < 1.3 && x * o.dx > 15 && x * o.dx < 16.8
    : Math.abs(x - o.x) < (o.ds > 0 ? 0.95 : 1.2) && (s - o.s) * o.ds > -2.5 && (s - o.s) * o.ds < 0.8)
  if (!inside && !lane) return false
  if (x < pasture.east + 0.45 && s > pasture.front - 0.45) return false
  return !solids.some(([a, b, radius]) => Math.hypot(a - x, b - s) < radius)
}

export const cider = {
  name: 'Cider Gate',
  goal: 'East to the bridge · South to the orchard · North to the oak',
  width: 17,
  floor: ciderFloor,
  trees,
  // The coins follow the rolling apples south.
  points: [['coin', -1.5, 6.5], ['coin', -1.5, 5], ['coin', -0.5, 2]],
}
