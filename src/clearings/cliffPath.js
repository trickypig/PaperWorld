// A path that winds along a cliff. Its rock, railings and footing all read the same layout.
//
//   sections   [s, x, height, half-width] at each bend. The first and last are flat landings.
//   rails      [side, from, to] where a railing holds. Every other side is an open drop.
//   cracks     [from, to] of each gap to jump
//   bays       [side, s] of railed balconies to step aside into
const bayLength = 1.2, bayDepth = 1.5
// How far a railing stands in from the lip.
const inset = 0.18

export function cliffPath({ sections, rails, cracks = [], bays = [] }) {
  const length = sections.at(-1)[0]
  function section(s) {
    const i = sections.findIndex(a => a[0] >= s)
    if (i <= 0) return i === 0 ? sections[0] : sections.at(-1)
    const a = sections[i - 1], b = sections[i], t = (s - a[0]) / (b[0] - a[0])
    return a.map((v, k) => v + t * (b[k] - v))
  }
  const elevation = (x, s) => section(s)[2]
  const broken = (s, margin = 0) => cracks.some(([a, b]) => s > a - margin && s < b + margin)
  function edge(s, side) {
    const [, x, , w] = section(s)
    return x + side * (w - inset)
  }
  const inBay = (x, s, margin = 0) => bays.some(([side, at]) => {
    const [, center, , w] = section(s), out = (x - center) * side
    return Math.abs(s - at) <= bayLength - margin && out >= 0 && out <= w + bayDepth - margin
  })
  function floor(x, s, margin = 0) {
    const [, center, , w] = section(s)
    return !broken(s, margin) && s >= margin && s <= length - margin && Math.abs(x - center) <= w - margin || inBay(x, s, margin)
  }

  // What stands at a spot beyond the path: null on solid ground, 'rail' where something would stop a
  // charging beast, and 'open' where nothing would.
  function brink(x, s) {
    if (floor(x, s)) return null
    if (s < 0 || s > length) return 'rail'
    const [, center, , w] = section(s), side = Math.sign(x - center)
    if (Math.abs(x - center) <= w) return 'open'
    if (bays.some(([k, at]) => k === side && Math.abs(s - at) <= bayLength + 0.4)) return 'rail'
    return rails.some(([k, a, b]) => k === side && s >= a && s <= b) ? 'rail' : 'open'
  }

  // Whether a railing stops the knight at `p` from stepping to x, s.
  function guarded(p, x, s) {
    const [, center, , w] = section(p.s)
    if (Math.abs(p.x - center) > w && inBay(p.x, p.s) && !floor(x, s)) return true
    return rails.some(([side, a, b]) => {
      if (s < a || s > b || inBay(x, s)) return false
      const before = (p.x - edge(p.s, side)) * side
      const after = (x - edge(s, side)) * side
      return before <= 0 && after > -0.3 && after > before
    })
  }

  return { length, sections, rails, cracks, bays, section, edge, elevation, broken, floor, brink, guarded }
}
