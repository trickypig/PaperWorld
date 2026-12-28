import { fx } from '../audio.js'
import { icons } from '../icons.js'
import { bindControls, clearControls, jumping, movement, swinging } from '../game/controls.js'
import { $ } from '../game/dom.js'
import { button, close, modal, paused, row } from '../game/panel.js'
import { toast } from '../game/toast.js'
import { millRun } from './level.js'
import { millView } from './view.js'

export function startMill() {
  const run = millRun(fx)
  const p = run.player
  const draw = millView(run)
  const title = 'Mosswater Mill'
  document.title = 'Paperworld · ' + title
  $('h1').textContent = title
  $('#scene').ariaLabel = 'Move with A and D or arrows. Space to jump, K to dodge, J to swing.'
  for (const id of ['#life', '#level', '[data-panel="map"]', '[data-panel="bag"]']) $(id).hidden = true
  $('#quest').ariaLabel = 'Mill controls'
  $('#quest b').textContent = 'Across the paddles'
  $('#quest small').textContent = 'Strike the bell on the far bank'
  $('#guide').innerHTML = '<span><kbd>A D</kbd> Move</span><span><kbd>Space</kbd> Jump</span>' +
    '<span><kbd>K</kbd> Dodge</span><span><kbd>J</kbd> Attack</span>'
  $('#touch').insertAdjacentHTML('beforeend',
    '<button id="jump" aria-label="Jump">' + icons.jump + '</button>')
  const score = () => p.collected + ' / ' + run.coins.length
  $('#coins').textContent = score()
  const restart = () => location.reload()
  function menu() {
    modal(title,
      row('Move', 'A / D or ← / →') + row('Jump higher', 'Hold Space') +
      row('Dodge', 'K') + row('Strike the bell', 'J or click') +
      '<p class="hint">Ride the paddles over the water. The lantern marks your checkpoint. Mill coins stay here and your adventure save is unchanged.</p>')
    button('Resume', close)
    button('Restart crossing', restart)
    button('Return to adventure', () => location.assign(location.pathname))
  }
  $('#quest').onclick = $('[data-panel="menu"]').onclick = menu
  const dodge = () => run.dodge(movement()[0])
  const keys = { Space: run.jump, KeyK: dodge, KeyJ: run.attack }
  bindControls({
    paused, attack: run.attack, dodge, jump: run.jump,
    press: code => keys[code]?.(),
    intercept(code) {
      if (code === 'Escape') {
        if (paused()) close()
        else menu()
        return true
      }
      return paused()
    },
  })
  window.addEventListener('blur', clearControls)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !paused()) menu()
  })

  let clock = performance.now()
  function loop(now) {
    const dt = Math.min(0.1, Math.max(0, (now - clock) / 1000))
    clock = now
    if (!paused()) {
      const dir = movement()[0]
      const { collected, lit, won } = p
      const steps = Math.ceil(dt * 120)
      for (let i = 0; i < steps; i++) run.step(dt / steps, dir, jumping(), swinging())
      draw(dt, dir)
      $('#loading').hidden = true
      if (collected !== p.collected) $('#coins').textContent = score()
      if (!lit && p.lit) toast('Lantern lit · Checkpoint')
      const prompt = $('#interact')
      prompt.hidden = !run.nearBell()
      if (!won && p.won) {
        fx('level')
        $('#quest b').textContent = 'The mill bell rings'
        $('#quest small').textContent = 'Crossing complete'
        prompt.textContent = 'Cross again'
        prompt.onclick = restart
      }
    }
    requestAnimationFrame(loop)
  }
  $('#interact').textContent = 'Strike the bell'
  $('#interact').onclick = run.attack
  requestAnimationFrame(loop)
}
