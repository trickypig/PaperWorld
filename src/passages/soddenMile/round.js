import { fx } from '../../audio.js'

// Mr. Dace's round. He has never needed to hurry it.
//
// How much of the knight's speed is left when the water is over their boots, and how far below the road's usual
// height that starts and finishes happening.
export const drag = 0.55
const shallow = 0.18, deep = 0.42
const clamp = v => Math.max(0, Math.min(1, v))
// From 0 on dry road to 1 in the middle of a dip. `height` is the height of the road.
export const wading = height => clamp((-height - shallow) / (deep - shallow))

const nearest = (list, p) => list.reduce((best, f) => {
  const d = Math.hypot(p.x - f.home.x, p.s - f.home.s)
  return !best || d < best.d ? { f, d } : best
}, null)

export function hint({ p, hero, world }, { length, shut }) {
  const live = world.enemies.filter(f => f.hp), wet = hero.mile.wet > 0.5
  const out = live.find(f => f.type === 'wasps' && f.awake)
  if (out) return 'Stop running, and they’ll lose interest'
  const bird = live.find(f => f.type === 'bittern' && Math.hypot(p.x - f.x, p.s - f.s) < 8)
  if (bird?.rest > 0) return 'Its beak is stuck fast'
  if (bird?.wind > 0) return 'Hold still, or get out of the way'
  const close = nearest(live.filter(f => f.type === 'wasps'), p)
  // Whichever of them is nearer, unless the wasps are already stirring.
  const reed = bird && (!close || Math.hypot(p.x - bird.x, p.s - bird.s) < close.d)
  if (close?.d < 9 && (!reed || close.f.alarm > 0.35)) {
    const { f } = close
    if (f.dozy) return 'Smoke makes them drowsy. Go as fast as you like'
    if (f.alarm > 0.35) return 'They can hear you. Slow down!'
    if (wet) return 'Wading is slow enough. They don’t mind'
    return f.rush ? 'Wasps come for whoever runs. There’s a rush to light' : 'Wasps come for whoever runs'
  }
  if (bird) return 'One of those reeds has an eye'
  return shut && p.s > length - 4.5 ? shut : ''
}

export function round({ p, hero, world }, area, play = fx) {
  const state = hero.mile = { wet: 0, splash: 0, nests: [] }
  const tell = () => {
    state.nests = world.enemies.filter(f => f.type === 'wasps').map(({ id, alarm = 0, awake, dozy, hp }) => ({ id, alarm, awake, dozy, hp }))
    hero.hint = hint({ p, hero, world }, area)
  }
  tell()
  return {
    // What is left of the knight's speed on a road at this height.
    pace(height) {
      state.wet = wading(height)
      return 1 - (1 - drag) * state.wet
    },
    advance(dt) {
      // A splash for every stride.
      const speed = Math.hypot(hero.vx, hero.vs)
      if (state.wet > 0.3 && speed > 0.5) {
        state.splash += speed * dt
        if (state.splash > 1.5) {
          state.splash = 0
          play('splash', 0.35)
        }
      }
      tell()
    },
  }
}
