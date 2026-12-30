import { fx } from '../../audio.js'
import { clearControls } from '../../game/controls.js'
import { points } from '../../story.js'
import { flashHurt, reduce, renderer } from '../../view.js'
import { boulderRun } from './area.js'
import { boulderView, message } from './view.js'
import { visit } from './visit.js'

export function boulderArea(p, onDown) {
  const view = boulderView(renderer, p.damage)
  const items = points(p.zone, p.origin)
  let run
  function start(uphill) {
    run = visit(uphill, fx, true)
    run.p.hp = p.hp
    p.x = run.p.x
    p.s = run.p.s
  }
  start(false)

  function tick(dt, x, s) {
    // Tonics and upgrades belong to the campaign. Keep the local animation
    // state out of its save and use its usual defeat panel on the last heart.
    run.p.hp = p.hp
    const sign = run.turned ? -1 : 1
    run.tick(dt, sign * x, sign * s)
    if (run.p.hp < p.hp) flashHurt()
    p.hp = run.p.hp
    p.x = run.p.x
    p.s = run.p.s
    if (!p.hp && !run.hit) onDown()
  }

  function turnBack() {
    // The Cutting Floor is still closed. Keep camp as the save checkpoint
    // while walking back from the landing.
    p.paths[boulderRun.path] = true
    clearControls()
    start(true)
  }

  return {
    battle: {
      tick, turnBack, jump: () => run.jump(),
      get hero() { return { angle: run.p.angle, fall: run.fall } },
    },
    world: {
      items, enemies: [], dispose: view.dispose,
      draw: (_, time) => view.render(run, time, reduce),
      hint: () => message(run) || (run.turned ? 'Return to Quarry Camp' : 'Follow the rails to the lower gate'),
    },
  }
}
