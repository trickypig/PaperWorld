import { fx } from '../audio.js'
import { icons } from '../icons.js'
import { swordPreview } from '../sword.js'
import { clearControls } from './controls.js'
import { $ } from './dom.js'
import { session } from './session.js'

const panel = $('#panel'),
  overlay = $('#overlay'),
  hud = $('#hud')
// The name of the open panel, and what E or Enter does in it.
let shown = '',
  action = null

export const paused = () => !overlay.hidden
export const isShown = (name) => paused() && shown === name
export const onContinue = (fn) => (action = fn)
export const continuePanel = () => action?.()

export function showGame() {
  overlay.hidden = true
  hud.hidden = false
}

export function close() {
  // A fallen knight has to choose a checkpoint.
  if (session.p.hp === 0) return
  showGame()
  shown = ''
  action = null
  clearControls()
  document.activeElement?.blur()
  session.clock = performance.now()
}
overlay.addEventListener('click', (e) => {
  if (e.target === overlay) close()
})

export const row = (name, value) => '<div class="row"><span>' + name + '</span><b>' + value + '</b></div>'
export const para = (t) => '<p>' + t + '</p>'
export const append = (html) => panel.insertAdjacentHTML('beforeend', html)
export function button(label, fn, container = panel, disabled = false) {
  const el = document.createElement('button')
  el.textContent = label
  el.disabled = disabled
  el.onclick = () => {
    fx('click')
    fn()
  }
  container.append(el)
  return el
}

export function modal(title, content, name = 'conversation', closable = true) {
  clearControls()
  shown = name
  action = null
  overlay.hidden = false
  hud.hidden = true
  const emblem = name === 'bag' ? swordPreview(session.p.damage) : '<div class="medal">' + icons.leaf + '</div>'
  panel.innerHTML = emblem + '<h2 id="caption">' + title + '</h2>' + content
  if (closable) button('×', close).className = 'close'
  panel.scrollTop = 0
  const cross = panel.querySelector('.close')
  cross?.setAttribute('aria-label', 'Close')
}

export function dialogue(title, text, label = 'Continue', fn = close) {
  modal(title, para(text))
  onContinue(fn)
  button(label, fn).focus({ preventScroll: true })
}
