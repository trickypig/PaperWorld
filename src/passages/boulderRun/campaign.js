import { fx } from '../../audio.js'
import { points, turned } from '../../story.js'
import { flashHurt, reduce, renderer } from '../../view.js'
import { boulderRun } from './area.js'
import { boulderView, message } from './view.js'
import { visit } from './visit.js'

export function boulderArea(p, onDown) {
  const view = boulderView(renderer, p.damage, p.flags)
  const items = points(p.zone, p.origin)
  const run = visit(turned(p.zone, p.origin), fx, true)
  const sign = run.turned ? -1 : 1
  // The simulation measures downhill from camp. Passage exits always
  // measure forward from whichever landing the knight set out from.
  function sync() {
    p.x = sign * run.p.x
    p.s = run.turned ? boulderRun.length - run.p.s : run.p.s
  }
  run.p.hp = p.hp
  sync()

  function tick(dt, x, s) {
    // Tonics and upgrades belong to the campaign. Keep the local animation
    // state out of its save and use its usual defeat panel on the last heart.
    run.p.hp = p.hp
    run.tick(dt, sign * x, sign * s)
    if (run.p.hp < p.hp) flashHurt()
    p.hp = run.p.hp
    sync()
    if (!p.hp && !run.hit) onDown()
  }

  return {
    battle: {
      tick, jump: () => run.jump(),
      get hero() { return { angle: run.p.angle + (run.turned ? Math.PI : 0), fall: run.fall } },
    },
    world: {
      items, enemies: [], dispose: view.dispose,
      draw: (_, time) => view.render(run, time, reduce),
      hint: () => message(run) || (run.turned ? 'Return to Quarry Camp' : 'Follow the rails to the lower gate'),
    },
  }
}
