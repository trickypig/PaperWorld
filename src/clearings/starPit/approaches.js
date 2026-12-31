import { fx } from '../../audio.js'
import { motion } from '../cuttingFloor/layout.js'

// Each [s, x, height, half-width] section is shared by the cut rock,
// fences and footing. The first and last landings are flat.
function trail(id, name, up, down, sky, sections, rails) {
  const length = sections.at(-1)[0]
  function section(s) {
    const i = sections.findIndex(a => a[0] >= s)
    if (i <= 0) return i === 0 ? sections[0] : sections.at(-1)
    const a = sections[i - 1], b = sections[i], t = (s - a[0]) / (b[0] - a[0])
    return a.map((v, k) => v + t * (b[k] - v))
  }
  const elevation = (x, s) => section(s)[2]
  function edge(s, side) {
    const [, x, , w] = section(s)
    return x + side * (w - 0.18)
  }
  const floor = (x, s, margin = 0) => {
    const [, center, , w] = section(s)
    return s >= margin && s <= length - margin && Math.abs(x - center) <= w - margin
  }
  const surface = sky === 'sunset'
  function routine({ p }) {
    let clock = 0
    return {
      floor(x, s) {
        // Stop at the tunnel lintel or lift, but an unrailed lip is open.
        if (Math.abs(x) < 2.1 && (s < 0.5 || s > length - 0.5)) return false
        return !rails.some(([side, a, b]) => {
          if (s < a || s > b) return false
          const before = (p.x - edge(p.s, side)) * side
          const after = (x - edge(s, side)) * side
          return before <= 0 && after > -0.3 && after > before
        })
      },
      settle(dt) {
        if (surface && p.s < 36 && (clock -= dt) <= 0) {
          fx('ratchet', 1 - p.s / 36)
          clock = 0.62
        }
      },
    }
  }
  return {
    id, name, sky, length, kind: 'diorama', width: 16,
    title: surface ? 'The upper quarry' : 'Below the daylight',
    goal: surface ? 'Follow the bends down to the Shaded Cut' : 'Descend to the Star Pit',
    objective(p) {
      return [this.title, p.entrance === down ? (surface ? 'Climb back to the lift' : 'Climb to the Quarry Rim') : this.goal, null]
    },
    entrances: {
      [up]: { x: 0, s: 0, dx: 0, ds: -1, distance: 3 },
      [down]: { x: 0, s: length, dx: 0, ds: 1, distance: 3 },
    },
    section, edge, rails, floor, elevation, motion, routine, exposed: true,
    points: Array.from({ length: Math.floor((length - 6) / 4) }, (_, i) => {
      const s = 6 + i * 4
      return ['coin', section(s)[1], s]
    }),
    light: { haze: surface ? '#da9d86' : '#473957', near: 22, far: 64,
      sun: [-10, 20, -22], target: [0, -7, -30], span: 38, reach: 105 },
    camera(camera, p, hero, dt) {
      const ahead = p.entrance === down ? -2.4 : 4.2
      const x = p.x * 0.65 + section(p.s + ahead)[1] * 0.35
      const y = elevation(p.x, p.s), s = p.s + ahead
      const eye = hero.eye ??= { x, s, y }, rate = 1 - Math.exp(-9 * dt)
      eye.x += (x - eye.x) * rate
      eye.s += (s - eye.s) * rate
      eye.y += (y - eye.y) * rate
      camera.position.set(eye.x, eye.y + 16, 13.5 - eye.s)
      camera.rotation.x = -0.87
    },
  }
}

export const quarryRim = trail(50, 'Quarry Rim', 'pitDescent', 'lowerCut', 'sunset', [
  [0, 0, 0, 4], [6, 0, 0, 4], [12, 6, -2, 3], [18, 6, -3, 4],
  [30, -6, -7, 3.4], [36, -6, -8, 3.8], [48, 6, -12, 3],
  [54, 0, -14, 4], [60, 0, -14, 4],
], [[-1, 2, 12], [1, 12, 18], [-1, 30, 36], [1, 46, 52]])

export const shadedCut = trail(51, 'Shaded Cut', 'lowerCut', 'deepShaft', 'shadedCut', [
  [0, 0, 0, 3.6], [5, 0, 0, 3.5], [13, -8, -3, 2.8], [17, -8, -4, 3],
  [31, 6, -9, 2.55], [38, 6, -11, 3.3], [48, -4, -15, 2.5],
  [54, -4, -16, 3], [58, 0, -18, 3.2], [64, 0, -18, 3.5],
], [[-1, 12, 17], [1, 30, 38], [-1, 48, 53]])
