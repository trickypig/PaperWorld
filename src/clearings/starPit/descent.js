import { fx } from '../../audio.js'
import { footfalls } from '../../gait.js'
import { cache, clamp, crossing, elevation, print } from './layout.js'

// Something on the other side of the rock picks up the knight's rhythm.
// Keep taps on the game clock so the last one can land after the knight stops.
export function descent({ p, hero, pathOpen }, play = fx) {
  const pit = hero.pit = { time: 0, pulse: 0, mite: 0, locked: !pathOpen(p, 'grottoMouth') }
  let steps = 0, ratchet = 0, answer = 0, echo = 0, wait = 0, stride = 0, copy = 0
  function settle(dt) {
    pit.time += dt
    pit.pulse = Math.max(0, pit.pulse - dt * 1.35)
    copy = Math.max(0, copy - dt)
    const depth = -elevation(p.x, p.s)
    const volume = clamp(1 - depth / 5.2)
    const deep = clamp((depth - 6) / 6)
    if (volume && (ratchet -= dt) <= 0) {
      play('ratchet', volume)
      ratchet = 0.62
    }
    wait = Math.max(0, wait - dt)
    const count = footfalls(hero.pace)
    if (count > steps && !hero.height && deep) {
      stride = 0.38
      if (!wait) {
        answer = 0.61
        wait = 1.45
      }
    } else if (stride > 0 && (stride -= dt) <= 0 && !answer) {
      // Give the last few steps a reply even if they fell between beats.
      answer = 0.35
    }
    steps = count
    if (answer > 0 && (answer -= dt) <= 0) {
      answer = 0
      if (deep) {
        play('pick', deep)
        pit.pulse = deep
        if (stride <= 0) copy = 2.4
        echo = 0.21
      }
    }
    if (echo > 0 && (echo -= dt) <= 0 && deep) play('echo', deep)

    const atSpur = p.x > 6 && Math.abs(p.s - cache.s) < 5
    if (atSpur) pit.mite = Math.min(1, pit.mite + dt / 2.6)
    else pit.mite = 0
    const uphill = p.entrance === 'grottoMouth'
    if (p.s > 40 && pit.locked) hero.hint = 'The cave is sealed · Defeat the Heron to enter'
    else if (atSpur && p.x >= 14.8) hero.hint = 'Jump back across the split to the left'
    else if (atSpur && !p.flags['46chest']) hero.hint = 'A Star Mite! Jump right from the striped edge'
    else if (Math.hypot(p.x - print.x, p.s - print.s) < 3.1) hero.hint = 'One footprint. Where’s the other one?'
    else if (deep && copy) hero.hint = 'Tap… tap… Someone’s digging back.'
    else if (!uphill && p.s > 24 && p.s < 32) hero.hint = 'Stop for a moment. Listen.'
    else hero.hint = ''
  }
  return { floor: crossing, settle }
}
