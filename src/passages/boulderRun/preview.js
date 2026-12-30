import * as T from 'three'
import '@fontsource/alegreya/latin-700.css'
import '@fontsource/alegreya-sans/latin-700.css'
import { paper } from '../../paper.js'
import { knight } from '../../actors/knight.js'
import { fx, unlock } from '../../audio.js'
import { scenery } from './scenery.js'
import { visit, danger, gaps, height, pitch, broken } from './visit.js'

const canvas = document.querySelector('canvas')
const notice = document.querySelector('output')
const turn = document.querySelector('#turn')
const hp = document.querySelector('#hp')
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const scene = new T.Scene(), camera = new T.PerspectiveCamera(47, 1, 0.1, 95)
const renderer = new T.WebGLRenderer({ canvas, antialias: true })
renderer.localClippingEnabled = true
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFShadowMap
scene.background = new T.Color('#ffd59a')
scene.fog = new T.Fog('#ffc791', 17, 49)
const sun = new T.DirectionalLight('#ffe1af', 2.2)
sun.castShadow = true
sun.shadow.mapSize.set(2048, 2048)
sun.shadow.normalBias = 0.025
sun.shadow.bias = -0.0004
Object.assign(sun.shadow.camera, { left: -18, right: 18, bottom: -18, top: 18, near: 0.5, far: 55 })
scene.add(sun, sun.target, new T.HemisphereLight('#fffaff', '#ffb49c', 1.9))
const draw = scenery(scene), hero = knight(scene)
hero.equip(1)
// The scenery shares the paper material. Light only the knight on contact.
const armor = paper.clone()
armor.emissive.set('#fff4de')
armor.emissiveIntensity = 0
hero.root.traverse(part => {
  if (part.material === paper) part.material = armor
})
function resize() {
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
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
  const { p } = run, pace = p.pace
  const dx = held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft') + (drag?.dx ?? 0)
  const ds = held('KeyW', 'ArrowUp') - held('KeyS', 'ArrowDown') + (drag?.ds ?? 0)
  run.tick(dt, sign * dx, sign * ds)
  if (sign < 0 && !run.turned) {
    sign = 1
    turn.textContent = 'Start at Cutting Floor'
  }
  const ground = height(p.s)
  hero.root.position.set(p.x, ground + p.y + 0.11, -p.s)
  hero.pivot.rotation.y = p.angle
  hero.shadePatch.visible = !run.fall && !broken(p.s)
  hero.shadePatch.rotation.x = -Math.PI / 2 + pitch(p.s)
  hero.shadePatch.position.y = 0.05 - p.y
  hero.animate(time, p.pace, Number(pace !== p.pace), 0, 0, 0, 0, reduce.matches, Math.max(0, p.y / 1.4))
  const flash = run.hit ? Math.max(0, 1 - run.hit.age / 0.48) : 0
  armor.emissiveIntensity = flash * (reduce.matches ? 0.5 : 1.6)
  document.body.classList.toggle('hurt', !!run.hit)
  draw(run, reduce.matches)
  const zoom = Math.max(1.27, 1.42 / camera.aspect)
  // Keep the same clear viewing distance beyond the knight on narrow screens.
  const pullback = (zoom - 1.27) * Math.hypot(sign > 0 ? 9.5 : 6.8, 6.6)
  scene.fog.near = 17 + pullback
  scene.fog.far = 49 + pullback
  const aside = sign > 0 ? Math.min(2.5, p.s * 0.3) * Math.min(1, camera.aspect) : 0
  camera.position.set(p.x * 0.35 - aside, ground + (sign > 0 ? 9.5 : 6.8) * zoom, -p.s + sign * 6.6 * zoom)
  const ahead = p.s + (sign > 0 ? 3.4 : -1.9)
  camera.lookAt(p.x * 0.22, height(ahead) + 0.4, -ahead)
  sun.position.set(-8, ground + 19, -p.s - 9)
  sun.target.position.set(0, ground, -p.s)
  const gap = gaps.some(s => (s - p.s) * sign > 1 && (s - p.s) * sign < 6)
  const msg = run.exit ? (run.exit === 'oldQuarry' ? 'Quarry Camp' : 'The Cutting Floor')
    : run.hit ? (p.hp ? 'Boulder hit!  -' + run.hit.damage + ' hearts' : 'Knocked out! Back to camp')
    : run.fall ? 'Mind the gap!' : run.safe ? 'Back on solid ground'
    : run.machines.some(m => m.blocked && m.lane - p.s < 3) ? 'Watch the chute'
    : run.debris ? 'The stone cleared the way!'
    : gap ? 'Jump the broken rails'
    : run.machines.some(m => !m.demo && danger(m) && (m.lane - p.s) * sign > 0 && (m.lane - p.s) * sign < 7) ? 'Wait for green' : ''
  if (notice.textContent !== msg) {
    notice.textContent = msg
    notice.hidden = !msg
  }
  const hearts = '\u2665'.repeat(p.hp)
  if (hp.textContent !== hearts) hp.textContent = hearts
  renderer.render(scene, camera)
}
renderer.setAnimationLoop(frame)
