import * as T from 'three'
import '@fontsource/alegreya/latin-700.css'
import '@fontsource/alegreya-sans/latin-700.css'
import { knight } from '../../actors/knight.js'
import { frogPond, heartPiece, moveHeart } from './diorama.js'
import { heart } from './layout.js'
import { visit } from './visit.js'

const canvas = document.querySelector('canvas')
const notice = document.querySelector('#notice')
const closeView = document.querySelector('#zoom')
const key = 'frog-pond-preview-heart'
let found = false
try { found = localStorage.getItem(key) === '1' } catch { /* Storage is optional. */ }
const { p, move, jump } = visit(found)
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const scene = new T.Scene(), camera = new T.PerspectiveCamera(42, 1, 0.1, 85)
const renderer = new T.WebGLRenderer({ canvas, antialias: true })
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFShadowMap
const sun = new T.DirectionalLight('#ffe2ae', 2.36)
sun.position.set(-10, 20, -17)
sun.target.position.set(0, 0, -9)
sun.castShadow = true
Object.assign(sun.shadow.camera, { left: -19, right: 19, top: 17, bottom: -17, near: 0.5, far: 52 })
sun.shadow.mapSize.set(2048, 2048)
sun.shadow.normalBias = 0.024
sun.shadow.bias = -0.0003
const fill = new T.DirectionalLight('#fff2d9', 0.99)
fill.position.set(4, 5, 6)
scene.add(sun, sun.target, fill, new T.HemisphereLight('#fffaff', '#ffb49c', 1.66))
scene.background = new T.Color('#ffd191')
scene.fog = new T.Fog('#ffd69d', 24, 46)
const draw = frogPond(scene, croak), hero = knight(scene), gem = heartPiece(scene)
gem.position.set(heart.x, 0, -heart.s)
hero.equip(1)
hero.root.scale.setScalar(1.19)
function size() {
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6, Math.sqrt(2100000 / (innerWidth * innerHeight))))
  renderer.setSize(innerWidth, innerHeight, false)
}
size()
window.addEventListener('resize', size)

let close = false, drag, audio
const keys = new Set()
function toggleView() {
  close = !close
  closeView.setAttribute('aria-pressed', close)
  document.querySelector('#plus').style.display = close ? 'none' : ''
}
closeView.onclick = toggleView
function listen() {
  if (window.AudioContext) audio ??= new AudioContext()
  if (audio?.state === 'suspended') audio.resume()
}
function croak(hz) {
  if (!audio || document.hidden) return
  for (let j = 0; j < 5; j++) {
    const start = audio.currentTime + j * 0.047
    const voice = audio.createOscillator(), gain = audio.createGain()
    voice.type = 'triangle'
    voice.frequency.setValueAtTime(hz * (1.3 - j * 0.07), start)
    voice.frequency.exponentialRampToValueAtTime(hz * 0.77, start + 0.064)
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(0.037, start + 0.012)
    gain.gain.linearRampToValueAtTime(0, start + 0.067)
    voice.connect(gain).connect(audio.destination)
    voice.start(start)
    voice.stop(start + 0.07)
  }
}
window.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return
  listen()
  keys.add(e.code)
  if (e.code === 'Space') {
    e.preventDefault()
    jump()
  }
  if (e.code === 'KeyC') toggleView()
})
window.addEventListener('keyup', e => keys.delete(e.code))
window.addEventListener('blur', () => {
  keys.clear()
  drag = null
})
canvas.onpointerdown = e => {
  listen()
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
document.querySelector('#jump').onpointerdown = jump

const held = (a, b) => Number(keys.has(a) || keys.has(b))
let t = 0, last, run = 0, camX = 0, camS = 9, distance = 18
let messageUntil = 0
function frame(now) {
  const dt = Math.min(0.05, (now - (last ?? now)) / 1000)
  last = now
  t += dt
  const dx = held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft') + (drag?.dx ?? 0)
  const ds = held('KeyW', 'ArrowUp') - held('KeyS', 'ArrowDown') + (drag?.ds ?? 0)
  const moving = move(dt, dx, ds)
  if (p.claimed && !found) {
    found = true
    try { localStorage.setItem(key, '1') } catch { /* Keep it for this visit. */ }
    notice.textContent = 'Heart piece found!'
    messageUntil = t + 3
  }
  notice.hidden = t >= messageUntil
  run += (Number(moving) - run) * (1 - Math.exp(-dt * 18))
  hero.root.position.set(p.x, p.height, -p.s)
  hero.shadePatch.position.y = 0.055 / hero.root.scale.y - p.height / hero.root.scale.y
  hero.pivot.rotation.y = p.angle
  hero.animate(t, p.pace, run, 0, 0, 0, 0, reduce.matches, p.height / 1.2)
  draw(p.s, dt, p.x, reduce.matches, p)
  gem.visible = !p.claimed
  moveHeart(gem, p, reduce.matches ? 0 : t)
  const follow = reduce.matches || t === 0 ? 1 : 1 - Math.exp(-dt * 7)
  const wide = Math.min(1, camera.aspect / 1.45)
  const pull = close ? 0 : 0.47 * wide
  camX += (p.x * (1 - pull) + 2 * pull - camX) * follow
  camS += (p.s + (9 - p.s) * pull - camS) * follow
  distance += ((close ? 11 : 20 + 5 * (1 - wide)) - distance) * follow
  const tilt = 0.735
  const ahead = T.MathUtils.smoothstep(distance, 11, 20) * 1.35
  camera.position.set(camX, distance * Math.sin(tilt), distance * Math.cos(tilt) - camS - ahead)
  camera.rotation.x = -tilt
  renderer.render(scene, camera)
}
renderer.setAnimationLoop(frame)
