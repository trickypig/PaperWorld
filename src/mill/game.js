import { fx } from '../audio.js'
import { jumping } from '../game/controls.js'
import { save } from '../game/session.js'
import { toast } from '../game/toast.js'
import { points } from '../story.js'
import { tuning } from '../tuning.js'
import { bell, lanternBank, millRun } from './level.js'
import { millView } from './view.js'

// Use the same controls, clock, menus and save as the roads. Distance along
// this trail (s) is horizontal, and only the crossing simulates height.
export function riverArea(p) {
  const items = points(p.zone)
  const bellId = items.find(o => o.type === 'bell').id
  const coinId = id => p.zone + 'coin' + id
  const run = millRun(fx, {
    check: p.check,
    won: !!p.flags[bellId],
    taken: id => !!p.flags[coinId(id)],
    collect(id) {
      p.flags[coinId(id)] = true
      p.coins += tuning.rewards.coin
    },
  })
  const view = millView(run, p)
  const hero = run.player
  let dir = 0
  p.s = hero.x

  function tick(dt, x, _forward, swinging) {
    dir = x
    const { lit, won, collected } = hero
    const steps = Math.ceil(dt * 120)
    for (let i = 0; i < steps; i++) run.step(dt / steps, dir, jumping(), swinging)
    p.s = hero.x
    if (!lit && hero.lit) {
      p.check = lanternBank.x
      toast('Lantern lit · Checkpoint')
    }
    if (!won && hero.won) {
      p.flags[bellId] = true
      p.check = bell.x
      fx('level')
    }
    if (lit !== hero.lit || won !== hero.won || collected !== hero.collected) save()
  }

  return {
    battle: { hero, tick, attack: run.attack, dodge: run.dodge, jump: run.jump, nearBell: run.nearBell },
    world: { items, enemies: [], draw: dt => view.draw(dt, dir), dispose: view.dispose, coins: run.coins },
  }
}
