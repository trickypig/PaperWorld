// The Old Post, on the ridge above Lantern Wood. Positive s is north.
// The way out to each neighbour, facing dx, ds.
export const exits = [
  { to: 'Boar Run', x: -12, s: 7.5, dx: -1, ds: 0 },
  { to: 'Lantern Wood', x: 5, s: -0.6, dx: 0, ds: -1 },
]
export const trails = [
  [[-13.5, 7.5], [-9, 7.4], [-3, 6.4], [2.4, 4.9], [4.6, 2.4], [5, -1], [5, -4], [3.6, -9], [5.5, -16]],
  [[-5.2, 6.8], [-5.2, 11.4]],
  [[2.4, 4.9], [6.8, 6.1], [11.4, 6.3]],
  [[2.4, 4.9], [2.2, 9.7], [11.4, 9.9]],
]
export const office = { x: -5.2, s: 14.3, wide: 3.5, deep: 2.2 }
export const lamps = [[2.9, 0.6], [7.1, 0.6]]
// [x, s, turn]
export const tables = [[-9.1, 10, 0.06], [-1.5, 9.9, -0.05], [-6.6, 2.6, 0.5]]
// Two rows of mailboxes facing south. The wind reaches them from west to east.
export const mailboxes = [
  [3.6, 11.5], [5.4, 11.3], [7.2, 11.6], [9, 11.4], [10.8, 11.7],
  [4.5, 7.9], [6.3, 7.7], [8.1, 8], [9.9, 7.8],
]
export const jammed = 3

// The clearing falls away to the west, where the river runs, and to the south.
const clamp = t => Math.max(0, Math.min(1, t))
const smooth = t => clamp(t) ** 2 * (3 - 2 * clamp(t))
export const land = (x, s) =>
  -3.4 * smooth((-12.6 - x) / 1.8) * smooth((x + 21) / 2) - 4.2 * smooth((-1.6 - s) / 12)

const edge = [
  [-12.7, 6.72], [-10.7, 6.5], [-10.6, 2], [-6, 0.2], [3.7, 0], [3.7, -1.3], [6.3, -1.3], [6.3, 0], [11.4, 1.2],
  [12.6, 5], [12.4, 12.4], [9, 13.4], [-0.9, 13.4], [-1.1, 11.4], [-10.6, 11.4], [-10.7, 8.5], [-12.7, 8.28],
]
function inside(x, s) {
  let odd = false
  for (let i = 0, j = edge.length - 1; i < edge.length; j = i++) {
    const [ax, as] = edge[i], [bx, bs] = edge[j]
    if (as > s !== bs > s && x < ((bx - ax) * (s - as)) / (bs - as) + ax) odd = !odd
  }
  return odd
}
export function postFloor(x, s) {
  if (!inside(x, s)) return false
  if ([...mailboxes, ...lamps].some(([u, v]) => Math.hypot(u - x, v - s) < 0.5)) return false
  return tables.every(([u, v, turn]) => {
    const dx = x - u, ds = s - v, cos = Math.cos(turn), sin = Math.sin(turn)
    return Math.abs(dx * cos + ds * sin) > 1.55 || Math.abs(ds * cos - dx * sin) > 0.8
  })
}
