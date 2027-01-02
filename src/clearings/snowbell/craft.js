import { Cut, TAU, choose, gold, group, shade } from '../../paper.js'
import { lamp } from '../foxShrine/pavilion.js'

export const rock = ['#404762', '#56566f', '#696780', '#76718a']
export const snow = ['#c5d8eb', '#dde9f3', '#b3c9e5', '#ebf0fa']
const bark = '#392437'

// Each snowy tier follows the fold of the bough underneath, with an
// uneven hem. Leave dark green spaces between tiers, even in deep snow.
export function fir(m, x, y, z, h, frost, lean = 0) {
  m.beam([x, y - 0.4, z], [x + lean, y + h * 0.87, z], h * 0.034, bark, 6, 0.05)
  for (let i = 0; i < 5; i++) {
    const w = h * (0.205 - i * 0.027), base = y + h * (0.23 + i * 0.134)
    const X = x + lean * (0.3 + 0.15 * i)
    const top = [X + lean * 0.17, base + h * 0.25, z]
    const tip = j => {
      const a = j * TAU / 10 + i
      const d = w * (j % 2 ? 0.71 : 1)
      return [X + Math.sin(a) * d, base + w * (j % 2 ? 0.21 : -0.06), z + Math.cos(a) * d]
    }
    for (let j = 0; j < 10; j++) {
      const a = tip(j), b = tip(j + 1)
      const c = ['#12334c', '#144054', '#195360', '#226462', '#347466'][i]
      m.triangle(a, b, top, j % 2 ? shade(c, 0.72) : c)
      m.triangle(b, a, [X, base + 0.1, z], '#162b41')
      if (frost + i * 0.06 < 0.32) continue
      const cover = p => {
        const u = Math.min(0.95, 0.24 + frost * 0.64 + i * 0.021)
        return [top[0] + (p[0] - top[0]) * u, top[1] + (p[1] - top[1]) * u + 0.052, z + (p[2] - z) * u]
      }
      m.triangle(cover(a), cover(b), [top[0], top[1] + 0.06, z], snow[(i + j) % 4])
    }
  }
}

export function drift(m, r, x, y, z, w, h, color = choose(r, snow)) {
  m.rings(x, y, z, [[-0.23, w], [h * 0.36, w * 0.93, w * 0.79], [h, w * 0.53, w * 0.43, w * 0.09]], 7,
    ['#899fc8', color], r())
}

export function cairn(m, x, y, z, size = 1) {
  for (let i = 0; i < 4; i++) {
    const d = size * (0.66 - i * 0.12)
    m.rings(x, y + i * size * 0.34, z, [[-0.07, d * 0.82], [size * 0.17, d], [size * 0.33, d * 0.68]], 6, rock[i], i)
  }
  m.tube(x, y + size * 0.8, z, size * 0.46, 0.13 * size, '#db4735', 7)
  m.tube(x, y + size * 1.34, z, size * 0.21, 0.08 * size, '#eaf9ff', 6, size * 0.12)
}

// Glowing way lamps hang from a crooked red arm.
export function waylamp(parent, m, x, y, z, dir, size = 1) {
  m.tube(x, y - 0.22, z, 0.1 * size, 3.48 * size, bark, 7, 0.064)
  m.beam([x - 0.25 * dir, y + 2.8 * size, z], [x + 1.14 * dir, y + 3.12 * size, z], 0.091, '#c43833', 5)
  m.tube(x, y + 2.43 * size, z, 0.12, size * 0.13, gold, 6)
  m.tube(x + dir * 0.91, y + 2.64 * size, z, 0.023, 0.46 * size, gold, 4)
  lamp(parent, x + dir * 0.91, y + 2.21 * size, z, size, true)
}

export function prints(m, x, y, z, angle = 0) {
  const at = (a, b) => [x + a * Math.cos(angle) - b * Math.sin(angle), y, z + a * Math.sin(angle) + b * Math.cos(angle)]
  m.tube(...at(0, 0), 0.087, 0.014, '#7587ad', 5)
  for (const d of [-1, 0, 1]) m.tube(...at(d * 0.085, d ? -0.097 : -0.14), 0.039, 0.014, '#7587ad', 5)
}

// A few moving sheets of flakes rather than one draw per snowflake.
// The caller can anchor the storm to a moving traveller, or a fixed valley.
export function snowfall(parent, r, width, depth, count) {
  const g = group(parent)
  const layers = Array.from({ length: 5 }, () => {
    const m = new Cut()
    for (let j = 0; j < count; j++) {
      const x = (r() - 0.5) * width, z = (r() - 0.5) * depth, y = r() * 16
      const w = 0.012 + r() ** 2 * 0.046
      m.quad([x - w, y, z], [x, y - w, z], [x + w, y, z], [x, y + w, z], '#fff9ec')
    }
    return m.mesh(g, 0, 0, 0, 'light', false)
  })
  return (t, x, y, z, density = 1) => {
    g.position.set(x, y, z)
    for (const [j, mesh] of layers.entries()) {
      const phase = (j / 5 + t * 0.095) % 1
      mesh.visible = density > j / 5
      mesh.position.set(Math.sin(t * 0.6 + j) * 1.1 + phase * 3, 9 - 24 * phase, 0)
    }
  }
}

export function icefall(m, r, x, base, z, width, height) {
  const colors = ['#589bc9', '#96deec', '#bbebfa', '#75c4df']
  for (let j = 0; j < width * 2; j++) {
    const u = x - width * 0.5 + j * 0.5, h = height * (0.84 + 0.16 * r())
    const off = z + r() * 0.8
    m.rings(u, base, off, [[0, 0.54], [h * 0.64, 0.31], [h, 0.52]], 5, choose(r, colors), r())
    m.tube(u, base + h * 0.66, off + 0.42, 0.01, h * 0.34, '#d6fcff', 5, 0.19)
    drift(m, r, u, base + h, off, 0.69, 0.35)
    drift(m, r, u, base, off + 0.35, 0.6 + r(), 0.74)
  }
}
