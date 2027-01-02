import { motion } from '../cuttingFloor/layout.js'
import { entrances, floor, foes, points, stages } from './layout.js'
import { ride } from './ride.js'

const title = 'One way down'

// Behind the punt and a little above it, looking down the channel. It keeps with the punt, and leans toward the
// knight. On a tall screen it stands further back, so that two punts side by side still fit.
function camera(camera, p, hero, dt, reduce) {
  const { part, decks, on } = hero.punt, deck = (part === 1 || part === 3) && decks[on]
  const tall = Math.max(0, Math.min(1, (1.25 - camera.aspect) / 0.7)), mix = (a, b) => a + (b - a) * tall
  const goal = deck ? { x: deck.x + (p.x - deck.x) * 0.3, s: deck.s + (p.s - deck.s) * 0.5 - 0.3 } : { x: p.x * 0.62, s: p.s + 0.6 }
  const eye = hero.eye ??= { ...goal }
  for (const key in goal) eye[key] += (goal[key] - eye[key]) * (1 - Math.exp(-dt * 7))
  camera.position.set(eye.x, mix(5.6, 11.4), -eye.s + mix(10, 13.4))
  camera.rotation.x = -mix(0.335, 0.6)
}

export const longPunt = {
  id: 62,
  kind: 'diorama',
  name: 'The Long Punt',
  title,
  goal: 'Take a punt down the channel',
  objective({ s, flags }) {
    const [, far, , deep] = stages.south
    if (s > far - deep - 7) return [title, flags['62met'] ? 'South to the Blotting Beds · Withy can tow you back' : 'See who’s at the end of the rope', 'withy']
    if (s < 14) return [title, this.goal, 'mooring']
    return s > 131 && s < 149 ? [title, 'Halfway · Take the next punt', 'mooring'] : [title, 'Keep the ink off the punt', null]
  },
  // Nobody casts off from the bank, or twice.
  withheld: (p, hero) => hero?.punt?.ready() ? [] : ['mooring'],
  width: 14,
  length: 356,
  sky: 'reeds',
  // There's water on every side. See ride.js.
  exposed: true,
  floor, entrances, points, foes, motion, camera,
  elevation: () => 0,
  routine: ride,
  light: { haze: '#c4d8c2', near: 30, far: 74, sun: [-9, 17, -13], target: [0, 0, -5], span: 21, reach: 150, follow: true },
}
