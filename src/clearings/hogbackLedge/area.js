import { motion } from '../cuttingFloor/layout.js'
import { entrances, foes, path, points } from './layout.js'

const { length, section, elevation } = path

function hint(p, [yard, hole]) {
  if (p.s > 72) return entrances.slateStair.barred ? 'The slate stairs are closed for now' : ''
  if (path.cracks.some(([a, b]) => p.s > a - 3 && p.s < b + 3)) return 'Jump the crack while moving toward the far lip.'
  if (p.s > 27 && p.s < 31.8 && hole) return 'Something went through that railing in a hurry.'
  if (p.s < 11 && yard) return 'It scrapes a hoof before it charges. Step aside or jump over it.'
  return ''
}

function routine({ p, hero, world }) {
  // Which hogs are still standing, in the order they are listed.
  const standing = () => foes.map((_, n) => world.enemies.some(f => f.id === hogbackLedge.id + '-' + n && f.hp && !f.fall))
  const tell = () => { hero.hint = hint(p, standing()) }
  tell()
  return {
    // The ends are walled off, and an unrailed lip is open.
    floor: (x, s) => s >= 0.5 && s <= length - 0.5 && !path.guarded(p, x, s),
    settle: tell,
  }
}

// Look up the climb, or back down it.
function camera(camera, p, hero, dt) {
  const ahead = p.entrance === 'slateStair' ? -2.4 : 4.2
  const x = p.x * 0.65 + section(p.s + ahead)[1] * 0.35, y = elevation(p.x, p.s), s = p.s + ahead
  const eye = hero.eye ??= { x, s, y }, rate = 1 - Math.exp(-9 * dt)
  eye.x += (x - eye.x) * rate
  eye.s += (s - eye.s) * rate
  eye.y += (y - eye.y) * rate
  camera.position.set(eye.x, eye.y + 16, 13.5 - eye.s)
  camera.rotation.x = -0.87
}

export const hogbackLedge = {
  id: 52,
  kind: 'diorama',
  name: 'Hogback Ledge',
  title: 'The ridge trail',
  goal: 'Climb past the Shovehogs to the slate stairs',
  objective(p) {
    return [this.title, p.entrance === 'slateStair' ? 'Climb down to Quarry Camp' : this.goal, null]
  },
  width: 16, sky: 'sunset',
  ...path, entrances, points, foes, motion, routine, camera, exposed: true,
  light: { haze: '#e0a08c', near: 24, far: 74, sun: [-10, 20, -22], target: [2, 6, -36], span: 44, reach: 115 },
}
