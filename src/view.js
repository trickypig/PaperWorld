import * as T from 'three'
import { Cut, group, TAU, random, dispose, cream } from './paper.js'
import { zones, points, foes, center, aboveHole, gone, ground, incline, roadCoins, turned } from './story.js'
import { scenery } from './world.js'
import { sky } from './backdrop.js'
import { makeItem, moveItem } from './items.js'
import { skies } from './skies.js'
import { knight } from './actors/knight.js'
import { makeEnemy } from './looks/index.js'
import { faceKnight, swoosh } from './looks/shared.js'
import { sunk } from './behaviors/shared.js'
import { shots as shotModels } from './looks/shots.js'
import { iceShell } from './looks/ice.js'
import { silk } from './looks/spider.js'
import { tuning, enemyHealth } from './tuning.js'
import { swordDesign } from './sword.js'
import { icons } from './icons.js'
import { layFlat, drape } from './slopes.js'
import { lookoutCamera } from './clearings/camera.js'
import { villageCoins, villageElevation } from './villageLayout.js'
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
export function marker(bar = false) {
  const el = document.createElement('div')
  el.className = bar ? 'bar' : 'marker'
  el.innerHTML = bar ? '<i></i>' : icons.marker
  targets.append(el)
  return el
}
export const clearTargets = () => targets.replaceChildren()
export function project(el, x, y, s) {
  vec.set(x, y, -s).project(camera)
  el.hidden = vec.z > 1 || vec.z < 0 || Math.abs(vec.x) > 1 || Math.abs(vec.y) > 1
  if (!el.hidden)
    el.style.transform =
      'translate(' +
      ((vec.x + 1) * innerWidth) / 2 +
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
    land = scenery(world, i, turned(i, p.origin)),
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
  const items = points(i, p.origin),
    enemies = [],
    pin = marker()
  const climbs = !!(z.passage?.climb || z.passage?.dips)
  const elevation = i === 0 ? villageElevation :
    z.clearing?.elevation ?? (climbs ? (x, s) => ground(i, s, p.origin) : () => 0)
  // Where a warning lies, which is on top of any water.
  const flood = z.passage?.water
  const surface = flood === undefined ? elevation : (x, s) => Math.max(flood + 0.04, elevation(x, s))
  if (z.diorama) {
    hero.root.scale.setScalar(1.2)
    if (i === 0) items.push(...villageCoins())
  } else items.push(...roadCoins(i, p.origin))
  for (const o of items) {
    // Items bob and flutter relative to the ground they stand on.
    o.model = makeItem(group(world, 0, elevation(o.x, o.s), 0), o, i)
    if (z.diorama && ['bram', 'pip', 'page', 'chest'].includes(o.type)) o.model.scale.setScalar(1.2)
  }
  for (const f of foes(i, p.origin)) {
    if (gone(p, f)) continue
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
  let bindings, ice
  function shot(kind) {
    if (!shots[kind]) {
      shots[kind] = shotModels[kind](world)
      shots[kind].visible = false
      if (kind === 'web') bindings = silk(hero.root, true)
      if (kind === 'ice') ice = iceShell(hero.root)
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
  const lookout = z.clearing?.outlook && lookoutCamera(z.clearing, p.x, p.s)
  camera.rotation.order = lookout ? 'YXZ' : 'XYZ'
  camera.rotation.set(0, 0, 0)
  camera.far = z.clearing?.light?.reach ?? 88
  camera.updateProjectionMatrix()
  // Where the camera stands on a hill. It leans with the slope, but not all the way, so that
  // going up looks up and going down looks out over the road below.
  function footing() {
    const here = ground(i, camS, p.origin), behind = ground(i, camS - 7, p.origin)
    const pitch = Math.atan(incline(i, camS + 2, p.origin))
    return { y: here + (behind - here) * (behind > here ? 0.85 : 0.3), pitch: pitch * (pitch > 0 ? 0.62 : 1.1) }
  }
  let stand = { y: 0, pitch: 0 }
  function roadCamera(player) {
    const narrow = camera.aspect < 1
    stand = footing()
    const lift = z.holes ? Math.max(0.31 * T.MathUtils.smoothstep(camS, 1, 8), player.combat) : player.combat
    camera.position.set(
      camX,
      2.64 + lift * 4.76 + stand.y,
      -camS + (narrow ? 6.44 : 6.94) + lift * 1.46,
    )
    camera.rotation.x = -0.127 - lift * 0.473 + stand.pitch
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
    if (z.clearing?.camera) z.clearing.camera(camera, p, player, dt, reduce)
    else if (lookout) lookout.follow(camera, p.x, p.s, dt)
    else if (z.diorama) {
      const distance = camera.aspect < 1 ? 22 : 21.5
      const tilt = 0.75
      const ahead = z.clearing ? 0.7 : T.MathUtils.clamp(3.9 - camS * 0.32, 0, 3.9)
      const at = z.clearing?.focus, focus = typeof at === 'function' ? at(camX, camS) : at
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
    if (climbs) {
      const tilt = Math.atan(incline(i, p.s, p.origin))
      layFlat(hero.shadePatch, tilt)
      ward.rotation.x = tilt - Math.PI / 2
    }
    hero.root.rotation.z = reduce ? 0 : plunge * 0.68
    hero.pivot.rotation.y = player.angle
    ward.visible = player.safe > 0.01
    ward.scale.setScalar(1 + 0.072 * Math.sin(t * 13))
    if (bindings) {
      bindings.visible = player.webbed > 0
      bindings.scale.y = reduce ? 1 : Math.min(1, player.webbed * 5)
    }
    ice?.(player.frozen, reduce)
    if (swordTier !== p.damage) {
      swordTier = p.damage
      hero.equip(swordTier)
      slash.material.color.set(swordDesign(swordTier).trail)
    }
    if (!player.frozen) hero.animate(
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
    land(p.s, dt, p.x, reduce, player, p)
    const rise = climbs ? ground(i, camS, p.origin) : 0
    skybox.update(camX, p.s, camera.aspect, rise, stand.pitch)
    air.position.set(camX, rise, -camS)
    leaves(dt, t)
    pin.hidden = true
    for (const o of items) {
      const height = moveItem(o, { p, z, t, dt, reduce, spark })
      // Ways out show themselves in the scene. The quest text points to them.
      if (o.type !== 'path' && o === target && o.model.visible) project(pin, o.x, height + elevation(o.x, o.s), o.s)
    }
    for (const f of enemies) {
      const { look, ring } = f
      const active = inView(f)
      f.root.visible = active
      if (ring) ring.visible = false
      f.bar.hidden = true
      if (!active) continue
      const floor = elevation(f.x, f.s)
      f.root.position.set(f.x, floor - sunk(f), -f.s)
      if (z.holes) f.shadePatch.visible = !aboveHole(z, f.x, f.s)
      else if (f.home) f.shadePatch.visible = !f.fall
      const returning = f.post && !z.clearing.defends(p.x, p.s) && Math.hypot(f.x - f.post.x, f.s - f.post.s) > 0.05
      f.root.rotation.y = f.angle ?? (look.face ?? faceKnight)(f, returning ? f.post : p)
      if (climbs) layFlat(f.shadePatch, Math.atan(incline(i, f.s, p.origin)), f.root.rotation.y)
      f.walk(f, dt, t, reduce)
      if (ring) {
        ring.position.set(f.x, 0.087 + surface(f.x, f.s), -f.s)
        ring.visible = look.placeWarning ? look.placeWarning(f, ring, i) : f.wind > 0
        if ((climbs || z.clearing?.foes) && ring.visible) drape(ring, surface)
      }
      if (!f.boss && f.s - p.s < 12 && f.hp < f.max) {
        project(f.bar, f.x, (look.barHeight?.(f) ?? 2.2) + floor, f.s)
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
    elevation,
    // How far the camera has turned from north toward the east.
    get yaw() { return lookout?.yaw ?? 0 },
    draw,
    spark,
    shot,
    hurt: flashHurt,
    dispose() {
      // Side-scrolling areas share this camera and expect it facing north.
      camera.rotation.set(0, 0, 0, 'XYZ')
      camera.far = 88
      camera.updateProjectionMatrix()
      skybox.dispose()
      slash.material.dispose()
      dispose(world)
      clearTargets()
    },
  }
}
