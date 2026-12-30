import * as T from 'three'
import '@fontsource/alegreya/latin-700.css'
import '@fontsource/alegreya-sans/latin-700.css'
import { fx, unlock } from '../../audio.js'
import { visit } from './visit.js'
import { boulderView, message } from './view.js'

const canvas = document.querySelector('canvas')
const notice = document.querySelector('output')
const turn = document.querySelector('#turn')
const hp = document.querySelector('#hp')
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const renderer = new T.WebGLRenderer({ canvas, antialias: true })
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFShadowMap
const view = boulderView(renderer, 1)
function resize() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6))
  renderer.setSize(innerWidth, innerHeight, false)
}
resize()
window.addEventListener('resize', resize)

let run, drag, sign = 1, time = 0, last
const keys = new Set()
function reset() {
  keys.clear()
  drag = null
  run = visit(sign < 0, fx)
  turn.textContent = sign > 0 ? 'Start at Cutting Floor' : 'Start at Quarry Camp'
}
reset()
turn.onclick = () => { sign *= -1; reset() }
document.querySelector('#restart').onclick = reset
document.querySelector('#jump').onpointerdown = () => { unlock(); run.jump() }
window.addEventListener('keydown', e => {
  if (e.ctrlKey || e.altKey || e.metaKey || e.repeat) return
  unlock()
  keys.add(e.code)
  if (e.code === 'Space') { e.preventDefault(); run.jump() }
  if (e.code === 'KeyR') reset()
})
window.addEventListener('keyup', e => keys.delete(e.code))
window.addEventListener('blur', () => { keys.clear(); drag = null })
canvas.onpointerdown = e => {
  unlock()
  canvas.setPointerCapture(e.pointerId)
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, ds: 0 }
}
canvas.onpointermove = e => {
  if (drag?.id !== e.pointerId) return
  drag.dx = (e.clientX - drag.x) / 42
  drag.ds = (drag.y - e.clientY) / 42
}
canvas.onlostpointercapture = () => { drag = null }
const held = (a, b) => Number(keys.has(a) || keys.has(b))
function frame(now) {
  const dt = Math.min(0.05, (now - (last ?? now)) / 1000)
  last = now
  time += dt
  const { p } = run
  const dx = held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft') + (drag?.dx ?? 0)
  const ds = held('KeyW', 'ArrowUp') - held('KeyS', 'ArrowDown') + (drag?.ds ?? 0)
  run.tick(dt, sign * dx, sign * ds)
  document.body.classList.toggle('hurt', !!run.hit)
  view.render(run, time, reduce.matches)
  const msg = message(run)
  if (notice.textContent !== msg) {
    notice.textContent = msg
    notice.hidden = !msg
  }
  const hearts = '\u2665'.repeat(p.hp)
  if (hp.textContent !== hearts) hp.textContent = hearts
}
renderer.setAnimationLoop(frame)
