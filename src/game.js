import './style.css'
import { icons } from './icons.js'
import { bindControls, clearControls, movement, swinging } from './game/controls.js'
import { $ } from './game/dom.js'
import { hidePrompt, refresh } from './game/hud.js'
import { collectCoins, interactWith } from './game/interactions.js'
import { enterArea, outcomes } from './game/journey.js'
import { bindMenus, drinkTonic, menu, menuKey } from './game/menus.js'
import { paused } from './game/panel.js'
import { down, win } from './game/rewards.js'
import { millPractice, practice } from './game/save.js'
import { save, session } from './game/session.js'
import { toast } from './game/toast.js'
import { startMill } from './mill/game.js'

for (const el of document.querySelectorAll('[data-icon]')) el.innerHTML = icons[el.dataset.icon]
const attack = () => session.battle.attack()
const dodge = () => session.battle.dodge(...movement())
const interact = () => interactWith(session.near)
const keys = { KeyK: dodge, KeyJ: attack, KeyH: drinkTonic, KeyE: interact, Enter: interact }

function startAdventure() {
  Object.assign(outcomes, { win, down })
  bindMenus()
  bindControls({ intercept: menuKey, press: (code) => keys[code]?.(), paused, attack, dodge })
  $('#interact').onclick = (e) => {
    e.currentTarget.blur()
    interact()
  }
  window.addEventListener('blur', () => {
    clearControls()
    save()
  })
  window.addEventListener('pagehide', save)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearControls()
      save()
      if (!paused()) menu()
    }
  })
  enterArea()
  if (practice) toast('Practice · Move forward to challenge the Geode King')
  requestAnimationFrame(loop)
}

function simulate(dt) {
  const { battle } = session
  battle.tick(dt, ...movement(), swinging())
  if (paused()) return
  if (battle.hero.fall) {
    hidePrompt()
    return
  }
  collectCoins()
  refresh()
  if (session.time - session.lastSave > 2.2) save()
}

function loop(now) {
  const elapsed = Math.min(0.15, Math.max(0, (now - session.clock) / 1000))
  session.clock = now
  if (!paused()) {
    session.time += elapsed
    let remaining = elapsed
    while (remaining > 0 && !paused()) {
      const step = Math.min(0.033, remaining)
      simulate(step)
      remaining -= step
    }
    session.world.draw(elapsed, session.time, session.battle.hero, session.target)
    $('#loading').hidden = true
  }
  requestAnimationFrame(loop)
}
if (millPractice) startMill()
else startAdventure()
