import { Cut, TAU, choose, clamp, glow, gold, group, lightPool } from '../../paper.js'
import { passageCenter, rise } from '../../passages.js'
import { drift, fir, rock, snow, snowfall } from '../../clearings/snowbell/craft.js'
import { mountain } from '../../clearings/snowbell/scenery.js'
import { belfry, cottage, star } from '../../clearings/highland/houses.js'
import { litStars } from '../../clearings/highland/area.js'
import { kid } from '../../looks/frostRam.js'

const track = ['#9dacca', '#abbad2', '#bfd1e0', '#ccdae8', '#99adce']
const vermilion = '#c52c38', rope = '#67394b'
const mid = (a, s) => passageCenter(a.length, s, a.waves)
// The trail comes round one spur, crosses a saddle open on both sides,
// then winds round the other face. Only the verges drop into the clouds.
const face = (d, s) => clamp((d > 0 ? 49 - s : s - 77) / 9, 0, 1)
function land(area, off, s) {
  const peak = face(off, s)
  const h = Math.min(1, Math.max(0, (Math.abs(off) - 5.5) / 9))
  return rise(area, s) + h * (-21 + peak * (29 + 2.8 * Math.cos(s * 0.35)))
}

function wall(m, r, x, y, z, w, height) {
  const a = r() * TAU, tip = 0.83 * w
  m.rings(x, y, z, [[-9, 1.24 * w], [height * 0.42, w], [height - 0.28, tip], [height + 0.23, tip * 0.96],
    [height + 0.92, tip * 0.62]], 7, [choose(r, rock), choose(r, rock), '#a5bad6', choose(r, snow)], a)
}

function edge(m, start, d, mid, y) {
  const at = (s, up) => [mid(s) + 5.08 * d, y(s) + up, -s]
  // Close the last length of rope where the rail meets solid rock.
  for (let s = start; s <= start + 8; s += 4) {
    const last = s === start + 8
    if (last && face(d, s + 4) < 0.55) break
    m.tube(...at(s, -0.32), 0.104, 1.69, vermilion, 6)
    m.tube(...at(s, 1.02), 0.11, 0.23, '#ffe5ac', 6)
    m.tube(...at(s, 1.37), 0.14, 0.08, '#f3ffff', 6, 0.073)
    if (last) break
    const sag = u => at(s + 4 * u, 0.86 - 1.07 * u * (1 - u))
    for (let j = 0; j < 6; j++) {
      m.beam(sag(j / 6), sag((j + 1) / 6), 0.046, rope, 4)
    }
  }
}

// Tall survey poles stand in pairs. The little stars can be lit from the village.
function marker(parent, x, y, z, d, i) {
  const pole = group(parent, x, y, z), m = new Cut(), lit = new Cut()
  m.tube(0, -0.3, 0, 0.109, 4.73, vermilion, 7, 0.066)
  for (const u of [1.46, 2.1, 3.79]) m.tube(0, u, 0, 0.104, 0.28, '#fff0b5', 7)
  m.tube(0, 4.36, 0, 0.158, 0.18, gold, 7, 0.055)
  m.beam([0, 3.32, 0], [-d * 0.94, 3.32, 0], 0.069, rope, 5)
  m.tube(-d * 0.82, 2.71, 0, 0.024, 0.61, rope, 4)
  const lamp = group(pole, -d * 0.82, 2.52, 0)
  const unlit = new Cut()
  star(unlit, 0, 0, 0, 0.46, false)
  const dark = unlit.mesh(pole, -d * 0.82, 2.52, 0)
  star(lit, 0, 0, 0, 0.47, true)
  m.mesh(pole)
  lit.mesh(lamp, 0, 0, 0, 'light', false)
  glow(lamp, 0, 0, 0, 3)
  lightPool(group(lamp, 0, -2.52, 0), 4, 3)
  const cloth = new Cut()
  const point = (u, v) => [d * u * 1.85, 0.43 * v - 0.32 * u + 0.15 * Math.sin(7 * u), 0.13 * Math.sin(u * 5)]
  for (let j = 0; j < 5; j++) cloth.quad(point(j / 5, 0), point(j / 5, 1), point((j + 1) / 5, 1), point((j + 1) / 5, 0), j === 1 ? gold : vermilion)
  const flag = cloth.mesh(pole, 0, 3.89)
  return (t, on, s) => {
    pole.visible = Math.abs(z + s) < 42
    lamp.visible = on || i >= 7
    dark.visible = !lamp.visible
    flag.rotation.z = 0.13 * Math.sin(t * 4.2 + i)
    flag.rotation.y = 0.27 * Math.sin(t * 3.5 + i)
  }
}

export const whiteRoad = {
  land,
  track: () => track,
  bare: () => true,
  turf: (off, s) => Math.abs(off) < 7 ? '#d7e6f6' : face(off, s) > 0.55 ? '#8594b6' : '#566387',
  stretch({ area, start, step, r, details: m, mid, y }) {
    for (const d of [-1, 1]) {
      if (face(d, start + 4) < 0.55) edge(m, start, d, mid, y)
      for (let i = 0; i < 10; i++) {
        const s = start + r() * step, h = y(s), x = mid(s)
        const high = face(d, s)
        const off = d * (5.2 + r() * 1.6), size = 0.33 + r() * 0.56
        drift(m, r, x + off, land(area, off, s) - 0.24, -s, size, size * 0.94)
        if (i >= 4) continue
        if (high > 0.2) {
          const foot = x + d * (9.4 + r() * 1.76), top = high * (5.2 + r() * 6.8)
          wall(m, r, foot, h, -s, 2.34 + r() * 1.61, top)
          if (i === 2 && high > 0.9) {
            // Snow on ledges around the base of the cliff, with hanging teeth of ice.
            const lip = x + 7.37 * d, ledge = 2.75 + 0.71 * Math.cos(s * 0.6)
            wall(m, r, lip, h, -s, 1.22, ledge)
            for (let j = -2; j <= 2; j++) {
              const length = 0.46 + r() * 1.25
              m.tube(lip - 1.04 * d, h + ledge - length, -s + j * 0.28, 0.014, length + 0.45, '#9ed4ee', 5, 0.13)
            }
          }
          if (!i && (s < 27 || s > 97)) fir(m, foot, h + top, -s, 4 + 3 * r(), 1, d * 0.62)
        } else {
          const shelf = x + d * (10 + r() * 10)
          if (i < 2) wall(m, r, shelf, h - 12, -s, 2.5, r() * 7)
          if (!i) mountain(m, r, d * (22 + r() * 8), -s, h + 2 + 8 * r(), 9 + 3 * r())
        }
      }
      if (start >= 104 || start < 14) {
        const u = start + 2
        fir(m, mid(u) + d * 7.65, y(u) - 2.9, -u, 8.3, 1, 0.53 * d)
      }
    }
  },
  ends(parent, area, r, turned) {
    const snow = snowfall(parent, r, 30, 38, 126), poles = [], smoke = [], strays = [], horizon = new Cut()
    for (let i = 0; i < 8; i++) {
      const s = 7 + 16 * i
      for (const d of [-1, 1]) poles.push(marker(parent, mid(area, s) + 4.94 * d, rise(area, s), -s, d, i))
    }
    for (const [s, d] of [[31, -1], [96, 1]]) {
      const x = mid(area, s) + d * 6.75, y = rise(area, s) + 1.45
      wall(horizon, r, x, y - 4.2, -s, 1.64, 3.33)
      strays.push(kid(parent, x, y, -s, -d * 1.07))
    }
    horizon.mesh(parent)
    const town = group(parent, 0, rise(area, area.length), -area.length)
    const bank = new Cut()
    bank.box(0, -2.95, -18, 37, 5.84, 23, '#e8ecfa')
    for (const d of [-1, 1]) {
      for (let j = 0; j < 4; j++) {
        smoke.push(cottage(town, d * (4 + j * 4.4), 0, -11 - r() * 4.3, -d * 0.34, 0.77 + r() * 0.22, j, true))
        fir(bank, d * (3.9 + j * 4), -0.16, -8, 3.4 + r() * 2.8, 1)
      }
    }
    bank.mesh(town)
    belfry(group(town, 0, 0, 3))
    let t = 0
    return (s, dt, reduce, p) => {
      if (!reduce) t += dt
      town.visible = s > 98
      const on = litStars(p.flags) === 2
      for (const move of poles) move(t, on, s)
      if (town.visible) for (const curl of smoke) curl(t)
      for (const { root, body } of strays) {
        root.visible = !on
        body.rotation.x = 0.057 * Math.sin(t * 2 + root.position.z)
      }
      snow(t, mid(area, s) - 1.2 + Math.sin(t * 1.34) * 3, rise(area, s), -s + (turned ? 7 : -7), s > 42 && s < 86 ? 1 : 0.52)
    }
  },
}
