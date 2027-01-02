import { Cut, TAU, clamp, cream, glow, gold, group, ink, lightPool, shadow } from '../../paper.js'
import { kid } from '../../looks/frostRam.js'
import { arch, beacons, litStars, perch } from './area.js'
import { star } from './houses.js'

const wood = '#662438', amber = '#dd692c'

// A tawny owl in a teal shawl. Her wire glasses sit in front of the blinking eyelids.
export function owl(parent) {
  const base = group(parent, perch.x, 0, -perch.s), m = new Cut()
  shadow(base, 0, 0, 2.8)
  m.tube(0, 0, 0, 0.75, 0.41, '#6e5162', 8, 0.59)
  m.tube(0, 0.36, 0, 0.68, 0.14, '#d5edff', 8)
  m.rings(0, 0, 0, [[0.52, 0.48], [0.93, 0.71], [1.56, 0.69], [1.84, 0.48]], 11, [wood, '#975042', '#c47739'])
  for (const d of [-1, 1]) {
    for (let j = -1; j <= 1; j++)
      m.beam([0.28 * d, 0.62, 0.25], [d * (0.28 + 0.115 * j), 0.5, 0.62], 0.069, gold, 5, 0.024)
    for (let j = 0; j < 4; j++)
      m.blade([d * 0.55, 1.7, 0.09], [d * (0.75 - 0.13 * j), 0.52 + j * 0.11, 0.28 + j * 0.119], 0.224, j % 2 ? '#a75535' : '#693343')
    m.beam([0, 1.3, 0.73], [d * 0.77, 1.68, 0.09], 0.22, '#1a8585', 7)
    m.beam([0, 1.22, 0.74], [d * 0.77, 1.56, 0.12], 0.055, gold, 5)
  }
  m.beam([0, 1.3, 0.8], [0, 1.3, 0.97], 0.147, gold, 8)
  const head = group(base, 0, 2.11, 0.04), h = new Cut(), glass = new Cut()
  h.rings(0, 0, 0, [[-0.52, 0.39], [-0.17, 0.81, 0.62], [0.28, 0.79, 0.55], [0.58, 0.46]], 11, [cream, '#ba6336', '#814132'])
  const eyes = []
  for (const d of [-1, 1]) {
    h.blade([d * 0.19, 0.21, 0], [d * 0.87, 0.89, -0.14], 0.234, '#b06446')
    h.beam([0.31 * d, 0.04, 0.26], [0.33 * d, 0, 0.63], 0.47, '#fcd49d', 11, 0.38)
    const eye = new Cut()
    eye.beam([0, 0, 0], [0, 0, 0.058], 0.174, ink, 10)
    eye.beam([-0.046, 0.055, 0.06], [-0.046, 0.055, 0.07], 0.047, '#ffffff', 6)
    eyes.push(eye.mesh(head, d * 0.32, 0.046, 0.634, 'light'))
    h.blade([d * 0.06, 0.27, 0.61], [d * 0.81, 0.54, 0.35], 0.14, '#fff5db')
    const point = i => [d * 0.322 + 0.27 * Math.sin(i * TAU / 16), 0.26 * Math.cos(i * TAU / 16), 0.743]
    for (let i = 0; i < 16; i++) glass.beam(point(i), point(i + 1), 0.022, gold, 4)
    glass.beam(point(d * 4), [d * 0.79, 0.11, 0.06], 0.022, gold, 4)
  }
  h.beam([0, -0.03, 0.63], [0, -0.31, 0.81], 0.125, amber, 6, 0.008)
  glass.beam([-0.08, 0.02, 0.74], [0.08, 0.02, 0.74], 0.024, gold, 4)
  m.mesh(base)
  h.mesh(head)
  glass.mesh(head, 0, 0, 0, 'light')
  return (t, x, s) => {
    head.rotation.y = clamp(Math.atan2(x - perch.x, perch.s - s), -1.26, 1.26)
    head.rotation.z = Math.sin(t * 1.6) * 0.081
    for (const eye of eyes) eye.scale.y = Math.min(1, Math.abs(t % 4.7 - 3.8) * 11 + 0.05)
  }
}

export function nightWatch(parent, m) {
  const lights = beacons.map(({ x, s, key }) => {
    const g = group(parent, x, 0, -s)
    m.tube(x, 0, -s, 0.39, 0.6, wood, 8, 0.23)
    m.tube(x, 0.48, -s, 0.126, 2.04, wood, 7)
    m.tube(x, 1.28, -s, 0.148, 0.33, gold, 7)
    const faces = [false, true].map(on => {
      const paper = new Cut(), mode = group(g)
      star(paper, 0, 2.55, 0.17, 1, on)
      paper.mesh(mode, 0, 0, 0, on ? 'light' : undefined)
      if (on) {
        glow(mode, 0, 2.52, 0.52, 5.8)
        lightPool(mode, 6, 5.6)
      }
      return mode
    })
    return flags => {
      faces[0].visible = !flags[key]
      faces[1].visible = !!flags[key]
    }
  })
  // Strings of little stars run from the two beacons to the tower.
  const garland = group(parent), sparks = new Cut()
  const goats = [-1, 1].map(d => {
    const at = i => {
      const u = i / 12
      return [d * (7.1 - 5.36 * u), 2.62 + 3.85 * u - 3.6 * u * (1 - u), -16 - 6.65 * u]
    }
    for (let i = 1; i <= 12; i++) {
      m.beam(at(i - 1), at(i), 0.024, wood, 4)
      if (i % 2) {
        const [x, y, z] = at(i)
        star(sparks, x, y, z, 0.32, true)
        glow(garland, x, y, z, 1.8)
      }
    }
    return { ...kid(parent, 0, 0, 0, Math.PI), d }
  })
  sparks.mesh(garland, 0, 0, 0, 'light', false)
  let started, firstFrame = true
  return (t, flags, reduce) => {
    for (const apply of lights) apply(flags)
    garland.visible = litStars(flags) === 2
    // Arrivals with a completed quest find the kids settled in the square.
    if (garland.visible && started === undefined) started = firstFrame || reduce ? -10 : t
    firstFrame = false
    const age = started === undefined ? 0 : t - started
    for (const { root, body, d } of goats) {
      root.visible = garland.visible
      if (!root.visible) continue
      const u = reduce ? 1 : clamp((age - (d < 0 ? 0.22 : 0.85)) / 3.2, 0, 1)
      const s = 4.6 + 12.6 * u, spread = clamp((s - 12.7) / 4.5, 0, 1)
      root.position.set(d * (0.86 + spread * 2.57), arch(s) + Math.abs(Math.sin(u * Math.PI * 9)) * 0.36, -s)
      root.rotation.y = d * (Math.PI - spread * 3.82)
      body.rotation.x = u < 1 ? 0.16 * Math.sin(u * TAU * 9) : 0.039 * Math.sin(t * 3 + d)
    }
    return age
  }
}
