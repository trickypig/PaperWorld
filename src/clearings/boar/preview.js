import * as T from 'three'
import '@fontsource/alegreya/latin-700.css'
import '@fontsource/alegreya-sans/latin-700.css'
import { knight } from '../../actors/knight.js'
import { fx, unlock } from '../../audio.js'
import { tuning } from '../../tuning.js'
import { elevation, gap, hollow, log } from './layout.js'
import { boarRun } from './diorama.js'
import { visit } from './visit.js'

const canvas = document.querySelector('canvas')
const zoom = document.querySelector('#zoom')
const notice = document.querySelector('#notice')
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const scene = new T.Scene(), camera = new T.PerspectiveCamera(42, 1, 0.1, 88)
const renderer = new T.WebGLRenderer({ canvas, antialias: true })
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFShadowMap
const sun = new T.DirectionalLight('#ffe1af', 2.36)
sun.position.set(-10, 20, -17)
sun.target.position.set(0, 0, -9)
sun.castShadow = true
Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 20, bottom: -20, near: 0.5, far: 54 })
sun.shadow.mapSize.set(2048, 2048)
sun.shadow.normalBias = 0.024
sun.shadow.bias = -0.0003
const fill = new T.DirectionalLight('#fff0d7', 0.94)
fill.position.set(4, 5, 6)
scene.add(sun, sun.target, fill, new T.HemisphereLight('#fffaff', '#ffb49c', 1.66))
scene.background = new T.Color('#ffc486')
scene.fog = new T.Fog('#ffbc87', 25, 47)
const draw = boarRun(scene), player = knight(scene)
player.equip(1)
player.root.scale.setScalar(1.13)
function size() {
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6, Math.sqrt(2100000 / (innerWidth * innerHeight))))
  renderer.setSize(innerWidth, innerHeight, false)
}
size()
window.addEventListener('resize', size)

let run = visit(fx), close = false, drag
const keys = new Set()
const held = (a, b) => Number(keys.has(a) || keys.has(b))
const direction = () => [
  held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft') + (drag?.dx ?? 0),
  held('KeyW', 'ArrowUp') - held('KeyS', 'ArrowDown') + (drag?.ds ?? 0),
]
function toggle() {
  close = !close
  zoom.setAttribute('aria-pressed', close)
}
function restart() {
  run = visit(fx)
  keys.clear()
  drag = null
}
function dodge() {
  unlock()
  run.dodge(...direction())
}
zoom.onclick = toggle
document.querySelector('#restart').onclick = restart
document.querySelector('#dodge').onclick = dodge
window.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return
  unlock()
  keys.add(e.code)
  if (e.code === 'KeyK' || e.code === 'Space') {
    e.preventDefault()
    dodge()
  }
  if (e.code === 'KeyC') toggle()
  if (e.code === 'KeyR') restart()
})
window.addEventListener('keyup', e => keys.delete(e.code))
window.addEventListener('blur', () => {
  keys.clear()
  drag = null
})
canvas.onpointerdown = e => {
  unlock()
  canvas.setPointerCapture(e.pointerId)
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, ds: 0 }
}
canvas.onpointermove = e => {
  if (drag?.id !== e.pointerId) return
  drag.dx = (e.clientX - drag.x) / 42
  drag.ds = (drag.y - e.clientY) / 42
  if (Math.hypot(drag.dx, drag.ds) < 0.14) drag.dx = drag.ds = 0
}
canvas.onlostpointercapture = e => {
  if (drag?.id === e.pointerId) drag = null
}

let hp, gold
function hud({ p, impact }) {
  if (hp !== p.hp || gold !== p.gold) {
    hp = p.hp
    gold = p.gold
    document.querySelector('#hearts').innerHTML = '♥'.repeat(hp) + '<span>' + '♥'.repeat(tuning.knight.hearts - hp) + '</span>'
    document.querySelector('#gold').textContent = gold
    if (gold) fx('pickup')
  }
  let msg = ''
  if (impact?.broken) msg = 'Hollow stump  ·  +' + gold + ' gold'
  else if (p.s < gap.s - 0.5) msg = 'Down to Birch Bridge'
  else if (p.x < -9.4) msg = 'Lookout Oak'
  else if (p.x > log.east - 1) msg = 'Old Post'
  else if (!gold && hollow(p.x, p.s) < 3.3) msg = 'Something rattles inside the stump…'
  if (msg !== notice.textContent) {
    notice.textContent = msg
    notice.hidden = !msg
  }
}

let time = 0, last, stride = 0
const aim = new T.Vector3(), target = new T.Vector3()
function frame(now) {
  const dt = Math.min(0.05, (now - (last ?? now)) / 1000)
  last = now
  time += dt
  const { p, f, hero } = run
  const moving = run.tick(dt, ...direction())
  stride += (Number(moving) - stride) * (1 - Math.exp(-dt * 18))
  const y = elevation(p.x, p.s) + (p.x > log.west - 0.5 && p.x < log.east + 0.6 ? 0.19 : 0.04)
  player.root.position.set(p.x, y, -p.s)
  player.pivot.rotation.y = p.angle
  player.animate(time, p.pace, stride, 0, hero.dodge, hero.move, hero.side, reduce.matches)
  draw(run, dt, reduce.matches)
  hud(run)

  const wide = Math.min(1, camera.aspect / 1.4)
  const charge = f.charge && !f.charge.rest && !reduce.matches
  const follow = close ? 1 : 0.53 - 0.15 * wide
  let x = 1 + (p.x - 1) * follow, s = 10 + (p.s - 10) * follow
  if (p.s < gap.s && !close) {
    const descent = (gap.s - p.s) / 4
    s += (-2.1 - s) * descent
    x += (2.6 * wide - x) * descent
  }
  const edge = 2 + 5 * wide
  if (Math.abs(p.x) > edge) x += (p.x - Math.sign(p.x) * edge) * (1 - follow)
  if (charge) {
    x = (p.x + f.x) / 2
    s = (p.s + f.s) / 2
  }
  let distance = close ? 12 : (charge ? 17.6 : 20) + 10 * (1 - wide)
  if (charge) distance = Math.max(distance, (Math.abs(p.x - f.x) + 3) / (0.72 * camera.aspect))
  const tilt = 0.77
  target.set(x, distance * Math.sin(tilt), distance * Math.cos(tilt) - s)
  aim.lerp(target, reduce.matches || !dt ? 1 : 1 - Math.exp(-dt * 6))
  camera.position.copy(aim)
  camera.rotation.x = -tilt
  renderer.render(scene, camera)
}
renderer.setAnimationLoop(frame)
