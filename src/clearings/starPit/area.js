import { cache, clamp, elevation, entrances, floor } from './layout.js'
import { descent } from './descent.js'
import { motion } from '../cuttingFloor/layout.js'

// Look across the cut at the next landing, then lower the view to look
// into the tunnel. Keep north at the top of the screen on the way back.
function camera(camera, p, hero, dt) {
  const mouth = clamp((p.s - 32) / 8)
  const wide = camera.aspect >= 1
  const x = p.x * (1 - (wide ? 0.34 : 0.09) * (1 - mouth) * clamp((16 - p.x) / 7))
  const s = p.s + 2.5 - 1.5 * mouth
  const y = elevation(p.x, p.s) + 0.6
  const eye = hero.eye ??= { x, s, y }
  const follow = 1 - Math.exp(-8 * dt)
  eye.x += (x - eye.x) * follow
  eye.s += (s - eye.s) * follow
  eye.y += (y - eye.y) * follow
  const distance = (wide ? 22 : 20) - 6 * mouth
  // Look down over the projecting wall as the knight crosses to the cache.
  const tilt = 0.9 - 0.36 * mouth + 0.4 * clamp((eye.x - 12) / 4) * clamp((24 - eye.s) / 2)
  camera.position.set(eye.x, eye.y + distance * Math.sin(tilt), distance * Math.cos(tilt) - eye.s)
  camera.rotation.x = -tilt
}

export const starPit = {
  id: 46,
  kind: 'diorama',
  name: 'The Star Pit',
  title: 'The last tunnel',
  goal: 'Descend the terraces to Glowcap Grotto',
  objective(p) {
    return [this.title, p.entrance === 'grottoMouth' ? 'Climb the terraces to the Shaded Cut' : this.goal, null]
  },
  width: 22, length: entrances.grottoMouth.s, sky: 'starPit',
  entrances, floor, elevation, camera, motion, exposed: true, routine: descent,
  points: [
    ['coin', -4, 4], ['coin', 0, 4], ['coin', 4, 4],
    ['coin', 9, 10], ['coin', 4, 18], ['coin', 0, 18], ['coin', -4, 18],
    ['coin', -9, 25], ['coin', -4, 32], ['coin', 0, 32], ['coin', 4, 32],
    ['chest', cache.x, cache.s],
  ],
  light: { haze: '#09091b', near: 26, far: 66, sun: [-10, 21, -13], target: [0, -6, -21], span: 32, reach: 105 },
}
