// How far a point is from the nearest of some paths. Each path is a list of [x, s] corners.
export function trailDistance(paths, x, s) {
  let nearest = Infinity
  for (const line of paths)
    for (let i = 1; i < line.length; i++) {
      const [ax, as] = line[i - 1], [bx, bs] = line[i]
      const dx = bx - ax, ds = bs - as
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (s - as) * ds) / (dx * dx + ds * ds)))
      nearest = Math.min(nearest, Math.hypot(x - ax - t * dx, s - as - t * ds))
    }
  return nearest
}
