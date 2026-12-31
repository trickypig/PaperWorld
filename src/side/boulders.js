// Boulders that roll and bounce down a side-on level. Each follows a fixed path over time, as the
// moving platforms do, so its pebbles are the same path read a little early.

export const radius = 0.6
// How many seconds the pebbles run ahead.
export const ahead = 1
const gravity = 26

// The way down. Points are [x, y, hop]: the ground under the boulder, and how high it bounces on the
// way there. With 0 it rolls, and with 'drop' it falls. Bounces are as high at any speed, so it
// always strikes the same `scuffs`. `at(t)` is its middle, or null before it sets out and once it's gone.
export function course(points, speed) {
  let time = 0
  const legs = points.slice(1).map(([x, y, hop], i) => {
    const [ax, ay] = points[i], start = time, drop = hop === 'drop'
    time += drop ? Math.sqrt(2 * Math.abs(ay - y) / gravity) : Math.abs(x - ax) / speed
    return { ax, ay, dx: x - ax, dy: y - ay, hop, drop, start, time: time - start }
  })
  const scuffs = [], beats = []
  points.forEach(([x, y, hop], i) => {
    if (!(hop > 0) && !(points[i + 1]?.[2] > 0)) return
    scuffs.push([x, y])
    beats.push(i ? legs[i - 1].start + legs[i - 1].time : 0)
  })
  function at(t) {
    if (t < 0 || t > time) return null
    const { ax, ay, dx, dy, hop, drop, start, time: length } = legs.findLast(l => t >= l.start)
    const u = (t - start) / length
    // It loses its way over the lip and drops close to the wall.
    if (drop) return [ax + dx * u * (2 - u), ay + dy * u * u + radius]
    return [ax + dx * u, ay + dy * u + 4 * hop * u * (1 - u) + radius]
  }
  return { time, scuffs, beats, at }
}

// The boulders on a course, sent `every` seconds. One marked `loader` comes from the loader that the
// level's bell empties.
export function stream(points, { speed, every, damage, loader = false }) {
  const { time, scuffs, beats, at } = course(points, speed)
  const low = course(points.map(([x, y, hop]) => [x, y, hop > 0 ? hop * 0.16 : hop]), speed)
  const count = Math.ceil((time + ahead) / every), cycle = count * every
  const way = Math.sign(points.at(-1)[0] - points[0][0])
  return Array.from({ length: count }, (_, i) => {
    const local = t => ((t + i * every) % cycle) - ahead
    return {
      radius, damage, loader, way, scuffs,
      path: t => at(local(t)),
      // The ground its pebbles skip along.
      trail(t) {
        const spot = low.at(local(t))
        return spot && [spot[0], spot[1] - radius]
      },
      // Where it struck the ground in the last `dt` seconds, if it did.
      struck(t, dt) {
        const now = local(t), n = beats.findIndex(beat => beat <= now && beat > now - dt)
        return n < 0 ? null : scuffs[n]
      },
    }
  })
}

// Whether it touches a knight whose boots are at x, y.
export function touches({ x, y }, p) {
  const nearest = Math.max(p.y + 0.25, Math.min(p.y + 1.45, y))
  return Math.hypot(x - p.x, y - nearest) < radius + 0.2
}
