import { MathUtils } from 'three'
import { motion } from '../cuttingFloor/layout.js'
import { behindTub, entrances, foes, path, points } from './layout.js'

const { length, section, elevation } = path

const home = 'Climb down to Quarry Camp'
// `standing(n)` is whether the nth hog is still on the ledge.
function hint(p, standing) {
  if (p.s > 72) return entrances.slateStair.barred ? 'The slate stairs are closed for now' : ''
  if (path.cracks.some(([a, b]) => p.s > a - 3 && p.s < b + 3)) return 'Jump the crack while moving toward the far lip.'
  if (p.s > 27 && p.s < 31.8 && standing(1)) return 'Something went through that railing in a hurry.'
  if (p.s < 11 && standing(0)) return 'It scrapes a hoof before it charges. Step aside or jump over it.'
  return ''
}

function routine({ p, hero, world }) {
  const standing = n => world.enemies.some(f => f.id === hogbackLedge.id + '-' + n && f.hp && !f.fall)
  let turned = false
  const tell = () => {
    turned ||= p.s > 72
    hero.hint = hint(p, standing) || (turned ? home : '')
  }
  tell()
  return {
    // The ends are walled off, and an unrailed lip is open.
    floor: (x, s) => s >= 0.5 && s <= length - 0.5 && !behindTub(x, s) && !path.guarded(p, x, s),
    settle: tell,
  }
}

// Look as far down the climb as up it, since a charge can come from either side. On a narrow screen,
// step back where the path is wide, so a charge and the edge it leads to are both in view.
const tilt = 0.87, reach = 21, ahead = -1
function camera(camera, p, hero, dt) {
  const [, center, y, w] = section(p.s)
  const slope = Math.tan(camera.fov * Math.PI / 360) * camera.aspect, near = ahead * Math.cos(tilt), wide = w + 1.2
  const back = MathUtils.clamp((wide / slope + near) / reach, 1, 1.8)
  const slack = Math.max(0, (reach * back - near) * slope - wide)
  const x = MathUtils.clamp(p.x * 0.65 + section(p.s + ahead)[1] * 0.35, center - slack, center + slack), s = p.s + ahead
  const eye = hero.eye ??= { x, s, y, back }, rate = 1 - Math.exp(-9 * dt)
  eye.x += (x - eye.x) * rate
  eye.s += (s - eye.s) * rate
  eye.y += (y - eye.y) * rate
  eye.back += (back - eye.back) * rate / 3
  camera.position.set(eye.x, eye.y + 16 * eye.back, 13.5 * eye.back - eye.s)
  camera.rotation.x = -tilt
}

export const hogbackLedge = {
  id: 52,
  kind: 'diorama',
  name: 'Hogback Ledge',
  title: 'The ridge trail',
  goal: 'Climb past the Shovehogs to the slate stairs',
  objective(p) {
    return [this.title, p.entrance === 'slateStair' ? home : this.goal, null]
  },
  width: 16, sky: 'sunset',
  ...path, brink: (x, s) => behindTub(x, s) ? 'rail' : path.brink(x, s), entrances, points, foes, motion, routine, camera, exposed: true,
  light: { haze: '#e0a08c', near: 24, far: 74, sun: [-10, 20, -22], target: [2, 6, -36], span: 44, reach: 115 },
}
