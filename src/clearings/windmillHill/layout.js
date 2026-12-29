// Windmill Hill, above the Wheatfields. Positive s is north.
// Everything the knight can bump into is listed here, so the scenery and the movement agree.

const clamp = t => Math.max(0, Math.min(1, t))
const smooth = t => clamp(t) ** 2 * (3 - 2 * clamp(t))

// The ways out, facing dx, ds. `path` is the route key in mosswater.js.
export const exits = [
  { path: 'hillPasture', x: -2, s: 0, dx: 0, ds: -1 },
  { path: 'quarryShelf', x: -15, s: 8, dx: -1, ds: 0 },
]
// Beyond both exits the trails carry on down the hill.
export const trails = [
  [[-3, -26], [-1, -13], [-2, 0], [-2, 5], [-6, 8], [-15, 8], [-21, 12], [-25, 20], [-30, 31], [-36, 38]],
  [[-2, 5], [3, 6.4], [9.5, 8.4], [9, 10.6]],
]

// The rounded hilltop is level. Its edge is where `rim` reaches 1.
export const rim = (x, s) => (x / 16) ** 4 + ((s - 9) / 10.2) ** 4
export const drop = 7
export function land(x, s) {
  const q = rim(x, s)
  if (q <= 1) return 0
  // Roughly the distance in metres past the brow.
  const away = Math.hypot(x, s - 9) * (1 - q ** -0.25)
  return -drop * smooth(away / 9) + 0.4 * Math.sin(x * 0.19) * Math.sin(s * 0.16) * clamp((away - 9) / 6)
}

// Steps wind around the front of the mill from the east to a gallery on its western side.
// Angles run from east (0) through south to west (pi), and on toward the north.
export const tower = { x: 4, s: 11.5, radius: 2.2, height: 10.6, hub: 10.1 }
export const deck = 4.2
export const stairs = { outer: 3.7, from: 0.2, to: 2.1 }
export const gallery = { outer: 4.7, inner: 3, to: 3.05 }
const around = (x, s) => {
  const angle = Math.atan2(tower.s - s, x - tower.x)
  return { angle: angle < -1.4 ? angle + Math.PI * 2 : angle, d: Math.hypot(x - tower.x, s - tower.s) }
}
export const aroundTower = (angle, d) => [tower.x + Math.cos(angle) * d, tower.s - Math.sin(angle) * d]
const onGallery = ({ angle, d }) => angle >= stairs.to && angle < gallery.to && d < gallery.outer

export function elevation(x, s) {
  const at = around(x, s)
  if (onGallery(at)) return deck
  if (at.angle > stairs.from && at.angle < stairs.to && at.d < stairs.outer + 0.05)
    return deck * (at.angle - stairs.from) / (stairs.to - stairs.from)
  return land(x, s)
}

// Turn the camera west during the climb. The mill roof and the pond come into view on the left,
// with the ore cable and the quarry on the right.
export function outlook(x, s) {
  const t = smooth(elevation(x, s) / deck), mix = (a, b) => a + (b - a) * t
  return { yaw: mix(0, -0.82), tilt: mix(0.5, 0.42), distance: mix(26, 18), ahead: mix(3, 5), aside: mix(0, -1.5) }
}

export const poles = [[8.2, 3.2], [13.2, 4.6]]
export const flock = [[-9.5, 13.2, 0.7], [-6.4, 15, 2.4], [-11.8, 11.4, 4.2], [-9.6, 3.4, 5.3], [-11.8, 4.7, 1.2]]
export const boulders = [[12.6, 13, 0.8], [-13, 14.4, 0.6], [4.6, 1.4, 0.55]]
// The last pylon of the ore cable, with a bucket stopped beside it.
export const pylon = { x: -13.2, s: 11.2 }
export const cart = { x: 11, s: 1.8 }
// [x, s, radius] of each thing to walk around.
export const solids = [
  ...poles.map(([x, s]) => [x, s, 0.4]),
  ...flock.map(([x, s]) => [x, s, 0.85]),
  ...boulders.map(([x, s, size]) => [x, s, size + 0.35]),
  [pylon.x, pylon.s, 1.1], [cart.x, cart.s, 1.3],
]

export function hillFloor(x, s) {
  const at = around(x, s), { angle, d } = at
  if (d < tower.radius + 0.25) return false
  // Sacks stand along the wall, where the mill would hide the knight.
  if (onGallery(at)) return d > gallery.inner
  if (angle > stairs.from && angle < stairs.to && d < stairs.outer) return true
  // Leave a gap under the edge wider than one stride of a roll. The rail starts after two steps.
  if (angle > stairs.from + 0.18 && d < (angle > 1.75 ? gallery.outer : stairs.outer) + 0.65) return false
  // The ground behind the mill would be out of sight.
  if (rim(x, s) > 0.86 || (s > 11.5 && x > -2 && x < 10)) return false
  return solids.every(([u, v, radius]) => Math.hypot(u - x, v - s) >= radius)
}
