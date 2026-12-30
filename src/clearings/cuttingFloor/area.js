import { clamp, elevation, entrances, floor, foot, motion, seat } from './layout.js'
import { shift } from './shift.js'

// Keep both ends of the delivery in frame. Follow the climb, then come
// down to eye level for the Foreman's last few seconds on the clock.
function camera(camera, p, hero, dt, reduce) {
  const f = hero.shift
  const climb = clamp((p.s - foot) / 4) * Number(p.x < 0)
  const finale = f.phase === 'ending'
  const portrait = camera.aspect < 1
  const zoom = Math.max(1, (portrait ? 0.89 : 1.14) / camera.aspect)
  const focus = finale ? clamp((f.age - 0.5) / 1.1) * clamp((9.4 - f.age) / 0.95) : 0
  const mix = (a, b) => a + (b - a) * focus
  const x = mix(p.x * (0.26 + 0.68 * climb), seat.x)
  const s = mix(7.7 + (p.s - 6) * 0.23 + climb * 5.5, seat.s)
  const y = mix(1.75 + climb * 2.8, 2.45 - clamp((f.age - 5.25) * 2) * 0.85)
  const delivery = f.phase === 'pull' || f.phase === 'roll'
  const distance = mix(23.4 - climb * 11 + (delivery ? 2.7 : 0), 9.3) * zoom
  const tilt = mix(f.phase === 'idle' ? 0.42 : delivery ? 0.8 : 0.61 - climb * 0.23, 0.13)
  const eye = f.eye ??= { x, s, y, distance, tilt }
  const goal = { x, s, y, distance, tilt }
  for (const key in goal) eye[key] += (goal[key] - eye[key]) * (1 - Math.exp(-dt * 6))
  const shake = reduce ? 0 : Math.max(0, f.dust - 0.68) * 0.45 * Math.sin(f.time * 69)
  camera.position.set(eye.x, eye.y + eye.distance * Math.sin(eye.tilt) + shake, eye.distance * Math.cos(eye.tilt) - eye.s)
  camera.rotation.x = -eye.tilt
}

export const cuttingFloor = {
  id: 44,
  kind: 'diorama',
  name: 'The Cutting Floor',
  title: 'The Last Foreman',
  goal: 'End his shift · Ring the bell on the hill',
  objective(p) {
    return [this.title, p.flags.foremanResting ? 'The shift is over · Take the lift down to the Star Pit' : this.goal, null]
  },
  restart: p => !p.flags.foremanResting,
  width: 13, points: [], entrances, floor, elevation, motion, camera, routine: shift,
  light: { haze: '#ffd4a0', near: 33, far: 78, sun: [-9, 21, 4], target: [0, 0, -8], span: 19, reach: 110 },
}
