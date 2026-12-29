import * as T from 'three'
import '@fontsource/alegreya/latin-700.css'
import '@fontsource/alegreya-sans/latin-700.css'
import { knight } from '../../actors/knight.js'
import { fx, unlock } from '../../audio.js'
import { makeItem, moveItem } from '../../items.js'
import { lookoutOak } from './diorama.js'
import { climbed, elevation, oak, oakFloor, outlook } from './layout.js'

// Walk around Lookout Oak on its own, before it joins the journey. Nothing here is saved.
// Start somewhere else with ?x=7&s=12.
const canvas = document.querySelector('canvas'), notice = document.querySelector('#notice')
const at = new URLSearchParams(location.search)
const p = { x: 0, s: 0.4, angle: Math.PI, pace: 0, flags: {} }
const start = { x: Number(at.get('x') ?? NaN), s: Number(at.get('s') ?? NaN) }
if (oakFloor(start.x, start.s)) Object.assign(p, start)
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const scene = new T.Scene(), camera = new T.PerspectiveCamera(44, 1, 0.1, 150)
const renderer = new T.WebGLRenderer({ canvas, antialias: true })
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFShadowMap
const sun = new T.DirectionalLight('#ffe2ae', 2.36)
sun.position.set(-11, 23, 5)
sun.target.position.set(1, 0, -7)
sun.castShadow = true
Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 22, bottom: -22, near: 0.5, far: 60 })
sun.shadow.mapSize.set(2048, 2048)
sun.shadow.normalBias = 0.03
sun.shadow.bias = -0.0003
const fill = new T.DirectionalLight('#fff2d9', 0.99)
fill.position.set(4, 5, 6)
scene.add(sun, sun.target, fill, new T.HemisphereLight('#fffaff', '#ffb49c', 1.66))
const haze = '#f3b088'
scene.background = new T.Color(haze)
scene.fog = new T.Fog(haze, 30, 120)

const sounds = { owl: () => fx('cup', 294), birds: () => fx('gust'), leaves: () => fx('roll') }
const draw = lookoutOak(scene, kind => sounds[kind]()), hero = knight(scene)
hero.equip(1)
hero.root.scale.setScalar(1.2)
const items = oak.points.map(([type, x, s], i) => {
  const o = { type, x, s, id: 'oak' + type + i }, lift = elevation(x, s), stand = new T.Group()
  stand.position.y = lift
  scene.add(stand)
  o.model = makeItem(stand, o, 0)
  if (type === 'chest') {
    o.model.scale.setScalar(1.1)
    o.model.rotation.y = -1.1
  }
  return o
})

function size() {
  camera.aspect = innerWidth / innerHeight
  camera.fov = camera.aspect < 1 ? 57 : 44
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65, Math.sqrt(2240000 / (innerWidth * innerHeight))))
  renderer.setSize(innerWidth, innerHeight, false)
}
size()
window.addEventListener('resize', size)

const keys = new Set()
let drag
window.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return
  unlock()
  if (e.code.startsWith('Arrow')) e.preventDefault()
  keys.add(e.code)
})
window.addEventListener('keyup', e => keys.delete(e.code))
window.addEventListener('blur', () => {
  keys.clear()
  drag = null
})
canvas.onpointerdown = e => {
  unlock()
  canvas.setPointerCapture(e.pointerId)
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, across: 0, up: 0 }
}
canvas.onpointermove = e => {
  if (drag?.id !== e.pointerId) return
  drag.across = (e.clientX - drag.x) / 42
  drag.up = (drag.y - e.clientY) / 42
  if (Math.hypot(drag.across, drag.up) < 0.14) drag.across = drag.up = 0
}
canvas.onlostpointercapture = e => {
  if (drag?.id === e.pointerId) drag = null
}

function walk(dt, across, up, yaw) {
  const length = Math.max(1, Math.hypot(across, up)), distance = (5.4 * dt) / length
  // The keys follow the screen, even as the camera turns.
  const dx = across * Math.cos(yaw) + up * Math.sin(yaw), ds = up * Math.cos(yaw) - across * Math.sin(yaw)
  if (!dx && !ds) return false
  p.angle = Math.atan2(dx, -ds)
  const { x, s } = p
  if (oakFloor(x + dx * distance, p.s)) p.x = x + dx * distance
  if (oakFloor(p.x, s + ds * distance)) p.s = s + ds * distance
  const step = Math.hypot(p.x - x, p.s - s)
  p.pace += step * 2.4
  return step > 0
}

const held = (a, b) => Number(keys.has(a) || keys.has(b))
let t = 0, last, run = 0, until = 0, facing = p.angle
const eye = { x: p.x, s: p.s, y: elevation(p.x, p.s), ...outlook(p.x, p.s) }
function frame(now) {
  const dt = Math.min(0.05, (now - (last ?? now)) / 1000)
  last = now
  t += dt
  const moving = walk(dt,
    held('KeyD', 'ArrowRight') - held('KeyA', 'ArrowLeft') + (drag?.across ?? 0),
    held('KeyW', 'ArrowUp') - held('KeyS', 'ArrowDown') + (drag?.up ?? 0), eye.yaw)
  for (const o of items) {
    if (!p.flags[o.id] && Math.hypot(o.x - p.x, o.s - p.s) < (o.type === 'coin' ? 0.8 : 1.15)) {
      p.flags[o.id] = true
      fx(o.type === 'coin' ? 'pickup' : 'triumph')
      if (o.type === 'chest') {
        notice.textContent = 'Someone has been saving more than acorns.'
        until = t + 4.5
      }
    }
    moveItem(o, { p, z: { diorama: true }, t, dt, reduce: reduce.matches })
  }
  notice.hidden = t >= until
  run += (Number(moving) - run) * (1 - Math.exp(-dt * 18))
  const turn = p.angle - facing
  facing += Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 16))
  const y = elevation(p.x, p.s)
  hero.root.position.set(p.x, y, -p.s)
  hero.pivot.rotation.y = facing
  hero.animate(t, p.pace, run, 0, 0, 0, 0, reduce.matches, 0)
  draw(p.s, dt, p.x, reduce.matches)

  const goal = { x: p.x, s: p.s, y, ...outlook(p.x, p.s) }
  for (const key in goal) eye[key] += (goal[key] - eye[key]) * (1 - Math.exp(-dt * (key in p ? 9 : 3.2)))
  const narrow = camera.aspect < 1 ? 0.35 : 1, sin = Math.sin(eye.yaw), cos = Math.cos(eye.yaw)
  const aside = eye.aside * narrow
  const lookX = eye.x + sin * eye.ahead + cos * aside, lookS = eye.s + cos * eye.ahead - sin * aside
  const back = eye.distance * Math.cos(eye.tilt)
  camera.position.set(lookX - sin * back, eye.y * 0.85 + eye.distance * Math.sin(eye.tilt), -(lookS - cos * back))
  camera.rotation.set(-eye.tilt, -eye.yaw, 0, 'YXZ')
  const view = climbed(p.x, p.s)
  document.body.dataset.climbed = view.toFixed(2)
  renderer.render(scene, camera)
}
renderer.setAnimationLoop(frame)
