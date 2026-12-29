import * as T from 'three'
import { Cut, group, TAU, random, dispose, cream } from './paper.js'
import { zones, points, foes, center, aboveHole } from './story.js'
import { scenery } from './world.js'
import { sky } from './backdrop.js'
import { makeItem, moveItem } from './items.js'
import { skies } from './skies.js'
import { knight } from './actors/knight.js'
import { makeEnemy } from './looks/index.js'
import { faceKnight, swoosh } from './looks/shared.js'
import { shots as shotModels } from './looks/shots.js'
import { silk } from './looks/spider.js'
import { tuning, enemyHealth } from './tuning.js'
import { swordDesign } from './sword.js'
import { icons } from './icons.js'
import { villageCoins } from './villageLayout.js'
const canvas = document.querySelector('#scene')
if (!canvas.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' })) {
  document.querySelector('#loading span').textContent = 'Enable WebGL 2 in your browser to play.'
  throw new Error('WebGL 2 unavailable')
}
export const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFShadowMap
export const camera = new T.PerspectiveCamera(44, 1, 0.055, 88)
const targets = document.querySelector('#targets')
export function flashHurt() {
  const hurt = document.querySelector('#hurt')
  hurt.style.opacity = 1
  setTimeout(() => (hurt.style.opacity = 0), 220)
}
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const vec = new T.Vector3()
const context = renderer.getContext()
const debug = context.getExtension('WEBGL_debug_renderer_info')
const software =
  debug && /swiftshader|llvmpipe|software/i.test(context.getParameter(debug.UNMASKED_RENDERER_WEBGL))
if (software) renderer.shadowMap.enabled = false
function size() {
  camera.aspect = innerWidth / innerHeight
  camera.fov = camera.aspect < 1 ? 57 : 44
  camera.updateProjectionMatrix()
  const budget = software ? 850000 : 2240000
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65, Math.sqrt(budget / (innerWidth * innerHeight))))
  renderer.setSize(innerWidth, innerHeight, false)
}
size()
window.addEventListener('resize', size)

function fallingLeaves(parent, sky) {
  const r = random(54),
    m = new Cut()
  const { leaf, dust } = skies[sky]
  if (dust) m.blade([0, -0.048, 0], [0, 0.048, 0], 0.035, dust)
  else m.blade([0, -0.091, 0], [0, 0.174, 0], 0.069, leaf)
  const first = m.mesh(parent, 0, 0, 0, undefined, false)
  const leaves = []
  for (let j = 0; j < 64; j++) {
    const leaf = first.clone()
    leaf.userData.shared = true
    leaf.position.set(r() * 19 - 9.5, r() * 9, -r() * 26 + 4)
    leaf.scale.setScalar(0.4 + r() * 0.9)
    leaf.rotation.set(r() * 6, r() * 6, r() * 6)
    leaves.push(leaf)
    parent.add(leaf)
  }
  first.visible = false
  return (dt, t) => {
    if (reduce) return
    for (const [j, l] of leaves.entries()) {
      l.rotation.x += dt * 2
      l.rotation.z += dt * 1.3
      l.position.x += dt * (0.52 + Math.cos(t + j * 2))
      l.position.y -= dt * (0.55 + Math.sin(t + j) * 0.21)
      if (l.position.y < 0) {
        l.position.y = 8 + r() * 4
        l.position.x = r() * 19 - 11.5
      }
    }
  }
}
function marker(bar = false) {
  const el = document.createElement('div')
  el.className = bar ? 'bar' : 'marker'
  el.innerHTML = bar ? '<i></i>' : icons.marker
  targets.append(el)
  return el
}
function project(el, x, y, s, inset = 0, keepAtEdge = false) {
  vec.set(x, y, -s).project(camera)
  el.hidden = vec.z > 1 || vec.z < 0 || (!keepAtEdge && Math.abs(vec.x) > 1) || Math.abs(vec.y) > 1
  if (!el.hidden)
    el.style.transform =
      'translate(' +
      T.MathUtils.clamp(((vec.x + 1) * innerWidth) / 2, inset, innerWidth - inset) +
      'px,' +
      ((1 - vec.y) * innerHeight) / 2 +
      'px) translate(-50%,-50%)'
}

export function makeView(p) {
  const i = p.zone,
    z = zones[i],
    scene = new T.Scene(),
    world = group(scene),
    hero = knight(world)
  const skybox = sky(scene, i),
    land = scenery(world, i),
    air = group(world),
    leaves = fallingLeaves(air, z.sky)
  let swordTier
  const slash = new T.Mesh(new T.RingGeometry(1.74, 1.872, 32, 1, -1.35, 2.7), swoosh.clone())
  hero.pivot.add(slash)
  slash.position.y = 0.86
  slash.rotation.order = 'YXZ'
  if (p.flags['Gale feather']) slash.scale.setScalar(1.6)
  const ward = new T.Mesh(new T.RingGeometry(0.685, 0.755, 32), swoosh)
  hero.root.add(ward)
  ward.rotation.x = -Math.PI / 2
  ward.position.y = 0.084
  const items = points(i),
    enemies = [],
    pin = marker()
  const elevation = z.clearing?.elevation ?? (() => 0)
  if (z.diorama) {
    hero.root.scale.setScalar(1.2)
    if (i === 0) items.push(...villageCoins())
  } else {
    for (let j = 0; j < z.length / 9; j++) {
      const s = 10 + j * 9
      if (s >= z.length - 3) continue
      for (let q = 0; q < 3; q++) {
        const x = center(i, s + q) + Math.sin(j * 2.15 + q * 0.22) * 2.7
        if (aboveHole(z, x, s + q, 0.8)) continue
        items.push({ type: 'coin', s: s + q, x, id: i + 'coin' + j + '-' + q })
      }
    }
  }
  for (const o of items) {
    o.model = makeItem(world, o, i)
    o.model.position.y += elevation(o.x, o.s)
    if (o.type === 'path') {
      o.label = document.createElement('div')
      o.label.className = 'path-label'
      // A narrow road camera can crop the return sign just after arrival.
      const name = zones[o.to].name
      o.label.textContent = z.diorama ? name : o.dx < 0 ? '← ' + name : name + ' →'
      targets.append(o.label)
    }
    if (z.diorama && ['bram', 'pip', 'page', 'chest'].includes(o.type)) o.model.scale.setScalar(1.2)
  }
  for (const f of foes(i)) {
    if (p.cleared[f.id]) continue
    const hp = enemyHealth(f.type, z.healthArea ?? i)
    const { range } = tuning.enemies[f.type]
    enemies.push({
      ...f,
      ...makeEnemy(world, f.type, range),
      boss: f.type === z.boss,
      hp,
      max: hp,
      range,
      bar: marker(true),
      walked: 0,
      cd: 0.4,
      stun: 0,
      wind: 0,
      flash: 0,
    })
  }
  const tall = enemies.find((f) => f.look.tall)
  const sparks = [],
    piece = new Cut()
  piece.blade([-0.039, -0.088, 0], [0.045, 0.083, 0], 0.045, cream)
  const base = piece.mesh(world, 0, 0, 0, 'light', false)
  base.visible = false
  const spark = (x, s, y = 0.68, n = 10) => {
    if (reduce) return
    y += elevation(x, s)
    for (let j = 0; j < n; j++) {
      const m = base.clone()
      m.userData.shared = true
      m.visible = true
      m.position.set(x, y, -s)
      world.add(m)
      const a = Math.random() * TAU,
        d = 1 + Math.random() * 3
      sparks.push({ m, vx: Math.sin(a) * d, vy: Math.random() * 4, vz: Math.cos(a) * d, age: 0 })
    }
  }
  const shots = { bolt: shotModels.bolt(world) }
  shots.bolt.visible = false
  let bindings
  function shot(kind) {
    if (!shots[kind]) {
      shots[kind] = shotModels[kind](world)
      shots[kind].visible = false
      if (kind === 'web') bindings = silk(hero.root, true)
    }
    const obj = shots[kind].clone()
    obj.visible = true
    obj.userData.shared = true
    world.add(obj)
    return obj
  }
  let camX = z.diorama ? p.x : p.x * 0.59 + center(i, p.s) * 0.41,
    camS = p.s
  const inView = (f) => f.hp > 0 && (z.diorama || (f.s - p.s < 38 && (f.s > p.s - 5 || !!f.look.lingers?.(f))))
  function roadCamera(player) {
    const narrow = camera.aspect < 1
    const lift = z.holes ? Math.max(0.31 * T.MathUtils.smoothstep(camS, 1, 8), player.combat) : player.combat
    camera.position.set(
      camX,
      2.64 + lift * 4.76,
      -camS + (narrow ? 6.44 : 6.94) + lift * 1.46,
    )
    camera.rotation.x = -0.127 - lift * 0.473
    // Keep the approaching crown below the boss bar as the combat camera rises.
    if (tall?.hp) {
      const gap = tall.s - p.s
      const framing = T.MathUtils.smoothstep(gap, 2, 8) * (1 - T.MathUtils.smoothstep(gap, 10, 14))
      camera.rotation.x += 0.12 * player.combat * framing
    }
  }
  function draw(dt, t, player, target) {
    const follow = 1 - Math.exp(-dt * 10)
    const focusX = z.diorama ? p.x : p.x * 0.61 + center(i, p.s) * 0.39
    camX += (focusX - camX) * follow
    camS += (p.s - camS) * follow
    if (z.diorama) {
      const distance = camera.aspect < 1 ? 22 : 21.5
      const tilt = 0.75
      const ahead = z.clearing ? 0.7 : T.MathUtils.clamp(3.9 - camS * 0.32, 0, 3.9)
      const focus = z.clearing?.focus
      const pull = 0.46 * Math.min(1, camera.aspect / 1.45)
      const x = focus ? T.MathUtils.lerp(camX, focus.x, pull) : camX
      const s = focus ? T.MathUtils.lerp(camS, focus.s, pull) : camS
      camera.position.set(x, Math.sin(tilt) * distance, Math.cos(tilt) * distance - s - ahead)
      camera.rotation.x = -tilt
    } else roadCamera(player)
    // The elevated combat camera rises into the maple canopy on woodland trails.
    const near = z.canopy ? 0.055 + 5.25 * player.combat : 0.055
    if (camera.near !== near) {
      camera.near = near
      camera.updateProjectionMatrix()
    }
    // Effects can shake the camera, so draw them before anything is projected onto the screen.
    for (const f of enemies) f.drawEffects?.(f, { active: inView(f), camera, reduce })
    camera.updateMatrixWorld()
    const plunge = player.fall ? 1 - player.fall / tuning.hazards.plungeTime : 0
    const height = player.height ?? 0
    hero.root.position.set(p.x, elevation(p.x, p.s) + height - 6 * plunge ** 2, -p.s)
    if (z.clearing?.motion) hero.shadePatch.position.y = (0.055 - height) / hero.root.scale.y
    hero.root.rotation.z = reduce ? 0 : plunge * 0.68
    hero.pivot.rotation.y = player.angle
    ward.visible = player.safe > 0.01
    ward.scale.setScalar(1 + 0.072 * Math.sin(t * 13))
    if (bindings) {
      bindings.visible = player.webbed > 0
      bindings.scale.y = reduce ? 1 : Math.min(1, player.webbed * 5)
    }
    if (swordTier !== p.damage) {
      swordTier = p.damage
      hero.equip(swordTier)
      slash.material.color.set(swordDesign(swordTier).trail)
    }
    hero.animate(
      t,
      player.pace,
      player.run,
      player.attack,
      player.dodge,
      player.move,
      player.side,
      reduce,
      height / 1.2,
    )
    slash.visible = !!player.attack
    slash.rotation.set(Math.PI / 2 - 0.19, player.attack * 2.6 - 2.75, 0, 'YXZ')
    land(p.s, dt, p.x, reduce, player)
    skybox.update(camX, p.s, camera.aspect)
    air.position.set(camX, 0, -camS)
    leaves(dt, t)
    pin.hidden = true
    for (const o of items) {
      const height = moveItem(o, { p, z, t, dt, reduce, spark })
      if (o.label) {
        const gap = Math.abs(o.s - p.s)
        if (o.model.visible && (z.diorama || gap < 9)) project(o.label, o.x, 2.85 + elevation(o.x, o.s), o.s, 68, !z.diorama && gap < 3)
        else o.label.hidden = true
      } else if (o === target && o.model.visible) project(pin, o.x, height, o.s)
    }
    for (const f of enemies) {
      const { look, ring } = f
      const active = inView(f)
      f.root.visible = active
      if (ring) ring.visible = false
      f.bar.hidden = true
      if (!active) continue
      f.root.position.set(f.x, 0, -f.s)
      if (z.holes) f.shadePatch.visible = !aboveHole(z, f.x, f.s)
      const returning = f.post && !z.clearing.defends(p.x, p.s) && Math.hypot(f.x - f.post.x, f.s - f.post.s) > 0.05
      f.root.rotation.y = (look.face ?? faceKnight)(f, returning ? f.post : p)
      f.walk(f, dt, t, reduce)
      if (ring) {
        ring.position.set(f.x, 0.087, -f.s)
        ring.visible = look.placeWarning ? look.placeWarning(f, ring, i) : f.wind > 0
      }
      if (!f.boss && f.s - p.s < 12 && f.hp < f.max) {
        project(f.bar, f.x, look.barHeight?.(f) ?? 2.2, f.s)
        f.bar.firstChild.style.width = (f.hp / f.max) * 100 + '%'
      }
    }
    for (let j = sparks.length - 1; j >= 0; j--) {
      const a = sparks[j]
      a.age += dt
      a.vy -= dt * 12
      a.m.position.x += a.vx * dt
      a.m.position.z += a.vz * dt
      a.m.position.y += a.vy * dt
      a.m.rotation.set(t * 5, j + t * 8, t * 6)
      if (a.age > 0.63) {
        a.m.removeFromParent()
        sparks.splice(j, 1)
      }
    }
    renderer.render(scene, camera)
  }
  return {
    items,
    gate: items.find((o) => o.type === 'gate'),
    enemies,
    draw,
    spark,
    shot,
    hurt: flashHurt,
    dispose() {
      skybox.dispose()
      slash.material.dispose()
      dispose(world)
      targets.replaceChildren()
    },
  }
}
