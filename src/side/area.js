import { fx } from '../audio.js'
import { jumping } from '../game/controls.js'
import { save } from '../game/session.js'
import { toast } from '../game/toast.js'
import { cutSash, freed, repaired } from '../millRepair.js'
import { points, zones } from '../story.js'
import { tuning } from '../tuning.js'
import { enlist } from './enlist.js'
import { levels, tuned } from './levels/index.js'
import { onSpillway } from './levels/river/area.js'
import { returnPlank } from './levels/river/level.js'
import { startRun } from './run.js'
import { sideView } from './view.js'

// Use the same controls, clock, menus and save as the roads. Distance along the trail (s) is
// horizontal here, and only the run simulates height.
export function sideArea(p, onDown, onWin) {
  const name = zones[p.zone].sideView
  const level = tuned(levels[name], p.difficulty)
  const items = points(p.zone)
  const district = onSpillway(p)
  const bell = items.find(o => o.type === 'bell')
  if (district) bell.id = 'spillwayPlank'
  const bellId = bell.id
  const coinId = id => p.zone + 'coin' + id, kilnId = id => p.zone + 'kiln' + id
  const strike = hearts => {
    p.hp = Math.max(0, p.hp - hearts)
    fx('hurt')
    view.hurt()
  }
  const run = startRun(level, {
    sound: fx,
    foes: enlist(p),
    victory: onWin,
    strength: p.damage,
    boots: !!p.flags.foremanBoots,
    // The Moon clasp softens a heavy blow, as it does on the roads.
    hurt: hearts => strike(p.flags['Moon clasp'] ? Math.max(1, hearts - tuning.relics.claspBlock) : hearts),
    plank: district ? returnPlank : null,
    check: p.check,
    won: !!p.flags[bellId],
    repaired: repaired(p),
    facing: items.find(o => o.path === p.entrance)?.ds > 0 ? -1 : 1,
    taken: id => !!p.flags[coinId(id)],
    collect(id) {
      p.flags[coinId(id)] = true
      p.coins += tuning.rewards.coin
    },
    burning: id => !!p.flags[kilnId(id)],
    kindle(id) {
      p.flags[kilnId(id)] = true
      toast('Kiln lit · Its sheets stay dry')
      save()
    },
    cut() {
      cutSash(p)
      toast(freed)
      save()
    },
    fell() {
      if (!level.safeFalls) strike(tuning.hazards.fallDamage)
    },
  })
  // Keep saved distances measured from the pond, even when west is screen-left.
  const direction = district ? -1 : 1
  const view = sideView(name, run, p, direction)
  const hero = run.player
  let dir = 0
  p.s = hero.x

  function tick(dt, x, _forward, swinging) {
    dir = direction * x
    const { check, won, collected, fall } = hero
    const steps = Math.ceil(dt * 120)
    for (let i = 0; i < steps && p.hp; i++) run.step(dt / steps, dir, jumping(), swinging)
    p.s = hero.x
    p.check = hero.check
    // Wake at the end the knight last reached, even if they set out from the other one. A lantern
    // or an end that isn't open yet keeps the way in.
    if (level.twoWay && check !== hero.check) p.entrance = items.find(o => o.arrival?.s === hero.check)?.path ?? p.entrance
    if (!won && hero.won) {
      p.flags[bellId] = true
      if (district) toast('The return plank drops')
      else if (level.rung) toast(level.rung)
      fx('triumph')
    } else if (check !== hero.check && (!level.twoWay || hero.floor?.checkpoint)) toast('Lantern lit · Checkpoint')
    if (!p.hp) onDown()
    else if (check !== hero.check || won !== hero.won || collected !== hero.collected || (fall && !hero.fall)) save()
  }

  return {
    battle: { hero, tick, attack: run.attack, dodge: x => run.dodge(direction * x), jump: run.jump, nearBell: run.nearBell, nearChest: run.nearChest, nearKiln: run.nearKiln },
    // `behind` points back toward the start on the screen.
    world: { behind: direction < 0 ? '→' : '←', items, enemies: run.foes, hint: run.sign, draw: dt => view.draw(dt, dir), dispose: view.dispose, spark: view.spark, coins: run.coins },
  }
}
