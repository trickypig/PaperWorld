import { fx } from '../audio.js'
import { startBattle } from '../battle.js'
import { setDifficulty } from '../difficulty.js'
import { center, maxHP, zones } from '../story.js'
import { tuning } from '../tuning.js'
import { makeView } from '../view.js'
import { clearControls } from './controls.js'
import { $ } from './dom.js'
import { refresh } from './hud.js'
import { close, showGame } from './panel.js'
import { save, session } from './session.js'

// What happens when an enemy or the knight falls. game.js fills these in, because the
// victory and defeat panels need to travel too.
export const outcomes = { win() {}, down() {} }

// Build the area the knight is in.
export function enterArea() {
  const { p } = session
  session.world?.dispose()
  setDifficulty(p.difficulty)
  session.near = session.target = null
  session.world = makeView(p)
  session.battle = startBattle(p, session.world, outcomes.win, outcomes.down)
  $('h1').textContent = zones[p.zone].name
  showGame()
  clearControls()
  refresh()
}

export function travel(i, s = 0) {
  const { p } = session
  close()
  p.zone = i
  p.s = s
  p.x = center(i, s)
  if (zones[i].from !== undefined || zones[i].cave || zones[i].cloud) p.marks[i] = true
  else p.unlocked = Math.max(p.unlocked, i)
  p.check = s
  p.hp = maxHP(p)
  if (s === 0) p.potions = Math.max(tuning.shop.entranceTonics, p.potions)
  enterArea()
  fx('save')
  save()
}
