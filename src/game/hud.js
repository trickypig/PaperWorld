import { dist } from '../battle.js'
import { heart } from '../icons.js'
import { maxHP, progress, zones } from '../story.js'
import { $ } from './dom.js'
import { findNear, findTarget, villageBearing } from './quest.js'
import { session } from './session.js'
import { sidePractice } from './save.js'

const interact = $('#interact')

function setText(el, value) {
  if (el.textContent !== String(value)) el.textContent = value
}

export const hidePrompt = () => (interact.hidden = true)

// Bring the quest marker, status, boss bar and prompt up to date.
export function refresh() {
  findTarget()
  const { p, world, target, battle: { hero } } = session
  $('#hud').classList.toggle('cinematic', !!hero.cinematic)
  $('#hud').classList.toggle('speaking', !!hero.caption)
  const [name, goal, type] = progress(p)
  setText($('#quest b'), name)
  let hint = ''
  if (target && zones[p.zone].diorama) {
    if (dist(p, target) > 2.55) hint = ' ' + villageBearing(p, target, world.yaw)
  } else if (target && target.s < p.s - 2.2) hint = '  ·  ' + (world.behind ?? '↓') + ' ' + Math.round(p.s - target.s) + ' m'
  if (!target && type === 'bram') hint = '  ·  Map'
  const crossed = sidePractice && type !== 'bell'
  setText($('#quest small'), !crossed && hero.hint || world.hint?.() || (crossed ? zones[p.zone].onward ?? 'Crossing complete' : goal + hint))
  setText($('#coins'), sidePractice ? session.battle.hero.collected + ' / ' + world.coins.length : p.coins)
  const hearts = $('#hearts'),
    max = maxHP(p)
  if (hearts.childElementCount !== max) hearts.innerHTML = heart.repeat(max)
  Array.from(hearts.children).forEach((el, j) => el.classList.toggle('lost', j >= p.hp))
  const boss = world.enemies.find((f) => f.boss && f.hp && dist(f, p) < 14)
  $('#boss').hidden = !boss
  $('#location').hidden = !!boss
  // Leave the ground clear while the knight is choosing a safe landing.
  $('#quest').hidden = !!boss?.rockfall
  $('#guide').hidden = !!boss?.rockfall
  if (boss) {
    setText($('#boss span'), zones[p.zone].bossName)
    $('#boss i').style.width = (boss.hp / boss.max) * 100 + '%'
  }
  const prompt = findNear()
  interact.hidden = !prompt
  if (prompt && interact.dataset.action !== prompt) {
    interact.dataset.action = prompt
    interact.innerHTML = '<kbd>E</kbd> ' + prompt
  }
}
