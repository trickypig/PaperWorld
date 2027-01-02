// Pikes that leap over a side-on level. Each follows a fixed arc over time, as the boulders and moving
// platforms do, so its bubbles are the same arc read a little early.

// How many seconds the bubbles run ahead. Black ones don't send up any, but there's a ring on the ink instead.
export const ahead = 1
const girth = 0.42

// From `from` to `to`, both [x, y], rising `rise` above the line between them. It takes `time` seconds,
// and sets out `every` seconds. With `back` it returns the same way on every other leap. With a `sea`, which is a
// tide(), heights are measured from wherever the ink is as it sets out, and it's black.
export function leaper({ from, to, rise, time, every, damage = 0, offset = 0, back = false, sea = null }) {
  const split = t => {
    const n = Math.floor((t + offset) / every)
    return [n, t + offset - n * every - ahead]
  }
  const ends = n => {
    const both = back && n % 2 ? [to, from] : [from, to]
    if (!sea) return both
    const level = sea.level(n * every + ahead - offset)
    return both.map(([x, y]) => [x, y + level])
  }
  function path(t) {
    const [n, since] = split(t), u = since / time
    if (u < 0 || u > 1) return null
    const [a, b] = ends(n)
    return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + 4 * rise * u * (1 - u)]
  }
  return {
    from, to, time, every, damage, path, black: !!sea,
    // Counts the leaps, so that one sent home stays there until the next.
    turn: t => split(t)[0],
    // Which way this leap goes.
    heads: t => { const [a, b] = ends(split(t)[0]); return Math.sign(b[0] - a[0]) || 1 },
    // Where the bubbles come up in the second before it does.
    bubbles(t) {
      const [n, since] = split(t)
      return since < 0 ? ends(n)[0] : null
    },
  }
}

// Whether it touches a knight whose boots are at x, y.
export function bites({ x, y }, p) {
  const nearest = Math.max(p.y + 0.25, Math.min(p.y + 1.45, y))
  return Math.hypot(x - p.x, y - nearest) < girth + 0.2
}
