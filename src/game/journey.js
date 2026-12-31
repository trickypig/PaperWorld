import { fx } from '../audio.js'
import { startBattle } from '../battle.js'
import { setDifficulty } from '../difficulty.js'
import { arrive, crossPath, maxHP, zones } from '../story.js'
import { boulderRun } from '../passages/boulderRun/area.js'
import { boulderArea } from '../passages/boulderRun/campaign.js'
import { sideArea } from '../side/area.js'
import { tuning } from '../tuning.js'
import { makeView } from '../view.js'
import { clearControls } from './controls.js'
import { $ } from './dom.js'
import { refresh } from './hud.js'
import { close, showGame } from './panel.js'
import { save, session } from './session.js'

// What happens when an enemy or the knight falls, or a fight turns up treasure. game.js fills these in, because the
// victory and defeat panels need to travel too.
export const outcomes = { win() {}, down() {}, found() {} }

// Build the area the knight is in.
export function enterArea() {
  const { p } = session
  session.world?.dispose()
  setDifficulty(p.difficulty)
  session.near = session.target = null
  const side = !!zones[p.zone].sideView
  if (p.zone === boulderRun.id) Object.assign(session, boulderArea(p, () => outcomes.down()))
  else if (side) Object.assign(session, sideArea(p, () => outcomes.down(), f => outcomes.win(f)))
  else {
    session.world = makeView(p)
    session.battle = startBattle(p, session.world, outcomes.win, outcomes.down, outcomes.found)
  }
  for (const id of ['#hit', '#roll', '#attack-guide', '#dodge-guide'])
    $(id).hidden = !session.battle.attack
  $('#move-keys').textContent = side ? 'A D' : 'WASD'
  $('#jump-guide').hidden = $('#jump').hidden = !session.battle.jump
  $('#scene').ariaLabel = side
    ? 'Move with A and D or arrows. Space to jump, K to dodge, J to swing.'
    : '3D adventure. Move with WASD or arrows. Press Escape for controls.'
  $('h1').textContent = zones[p.zone].name
  showGame()
  clearControls()
  refresh()
}

function finishTravel() {
  enterArea()
  fx('save')
  save()
}

export function followPath(exit) {
  close()
  crossPath(session.p, exit)
  finishTravel()
}

export function travel(i, s = 0, entrance = null) {
  const { p } = session
  close()
  arrive(p, i, s, entrance)
  p.hp = maxHP(p)
  if (s === 0) p.potions = Math.max(tuning.shop.entranceTonics, p.potions)
  finishTravel()
}
