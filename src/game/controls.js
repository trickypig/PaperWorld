import { unlock } from '../audio.js'
import { $ } from './dom.js'

const stick = $('#stick'),
  knob = $('#stick i')
const held = new Set()
let touchX = 0,
  touchS = 0,
  attacking = false

export function clearControls() {
  held.clear()
  touchX = touchS = 0
  attacking = false
  knob.style.transform = ''
}

export const swinging = () => held.has('KeyJ') || attacking
export const jumping = () => held.has('Space') || held.has('touchJump')
// The direction to walk in, from the keyboard and the joystick.
export function movement() {
  let x =
    touchX +
    (held.has('KeyD') || held.has('ArrowRight') ? 1 : 0) -
    (held.has('KeyA') || held.has('ArrowLeft') ? 1 : 0)
  let s =
    touchS +
    (held.has('KeyW') || held.has('ArrowUp') ? 1 : 0) -
    (held.has('KeyS') || held.has('ArrowDown') ? 1 : 0)
  const len = Math.max(1, Math.hypot(x, s))
  return [x / len, s / len]
}

function joystick(e) {
  const b = stick.getBoundingClientRect(),
    x = e.clientX - b.x - b.width / 2,
    y = e.clientY - b.y - b.height / 2
  const d = Math.max(35, Math.hypot(x, y))
  touchX = x / d
  touchS = -y / d
  knob.style.transform = 'translate(' + touchX * 34 + 'px,' + -touchS * 34 + 'px)'
}

// `intercept(code)` returns true for keys that a menu used. `press(code)` handles the rest.
export function bindControls({ intercept, press, paused, attack, dodge, jump }) {
  window.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return
    unlock()
    const code = e.code
    if (code === 'Tab') return
    if ((code === 'Space' || code === 'Enter') && e.target.tagName === 'BUTTON' && !e.repeat) return
    if (code === 'Space' || code.startsWith('Arrow') || code === 'Enter') e.preventDefault()
    if (e.repeat || intercept(code)) return
    held.add(code)
    press(code)
  })
  window.addEventListener('keyup', (e) => held.delete(e.code))
  window.addEventListener('pointerdown', unlock)
  for (const el of [$('#scene'), $('#hit')]) {
    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || paused()) return
      e.preventDefault()
      el.setPointerCapture(e.pointerId)
      attacking = true
      attack()
    })
    el.addEventListener('lostpointercapture', () => (attacking = false))
  }
  $('#roll').onpointerdown = (e) => {
    e.preventDefault()
    dodge()
  }
  if (jump) {
    const button = $('#jump')
    button.onpointerdown = (e) => {
      e.preventDefault()
      button.setPointerCapture(e.pointerId)
      held.add('touchJump')
      jump()
    }
    button.onlostpointercapture = () => held.delete('touchJump')
  }
  stick.onpointerdown = (e) => {
    stick.setPointerCapture(e.pointerId)
    joystick(e)
  }
  stick.onpointermove = (e) => {
    if (stick.hasPointerCapture(e.pointerId)) joystick(e)
  }
  stick.onlostpointercapture = () => {
    touchX = touchS = 0
    knob.style.transform = ''
  }
}
