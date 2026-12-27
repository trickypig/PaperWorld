import * as T from 'three'
import { Cut, group, TAU, random, dispose, gold, cream } from './paper.js'
import { zones, points, foes, center, aboveHole } from './story.js'
import { prop, sky, scenery } from './world.js'
import { knight, beast } from './actors.js'
import { silk } from './spider.js'
import { chargeRadius, plungeTime } from './battle.js'
import { rockfallView } from './rockfall.js'
import { swordDesign } from './sword.js'
import { gateProgress } from './gate.js'
import { icons } from './icons.js'
const canvas = document.querySelector('#scene')
if (!canvas.getContext('webgl2', { antialias: true, powerPreference: 'high-performance' })) {
  document.querySelector('#loading span').textContent = 'Enable WebGL 2 in your browser to play.'
  throw new Error('WebGL 2 unavailable')
}
const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
renderer.shadowMap.enabled = true
renderer.shadowMap.type = T.PCFShadowMap
const camera = new T.PerspectiveCamera(44, 1, 0.055, 88)
const targets = document.querySelector('#targets')
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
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
  if (sky === 'cave') m.blade([0, -0.048, 0], [0, 0.048, 0], 0.035, '#89fff5')
  else m.blade([0, -0.091, 0], [0, 0.174, 0], 0.069, sky === 'clouds' ? '#fffbe1' : sky === 'chapel' ? '#ffbe54' : '#f33726')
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
function project(el, x, y, s) {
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
const warning = new T.MeshBasicMaterial({
  color: 0xfc4924,
  opacity: 0.65,
  transparent: true,
  side: T.DoubleSide,
  depthWrite: false,
})
const swoosh = new T.MeshBasicMaterial({
  color: 0xffdd84,
  opacity: 0.79,
  transparent: true,
  side: T.DoubleSide,
  depthWrite: false,
})
const chargePaint = new T.MeshBasicMaterial({
  vertexColors: true,
  transparent: true,
  opacity: 0.72,
  side: T.DoubleSide,
  depthWrite: false,
})
function chargePath(parent) {
  const strip = new Cut()
  const r = chargeRadius
  strip.quad([-r, 0, 0], [r, 0, 0], [r, 0, 1], [-r, 0, 1], '#cc1424')
  for (const side of [-1, 1]) {
    const x = side * r, edge = side * (r - 0.06)
    strip.quad([x, 0, 0], [edge, 0, 0], [edge, 0, 1], [x, 0, 1], '#ff8642')
    for (const z of [0.27, 0.51, 0.75]) {
      const tip = side * 0.46
      strip.quad([tip, 0, z], [0, 0, z + 0.06], [0, 0, z + 0.09], [tip, 0, z + 0.03], '#ffdd87')
    }
  }
  return strip.mesh(parent, 0, 0.09, 0, chargePaint, false)
}
function circle(parent, r) {
  const m = new T.Mesh(new T.RingGeometry(r - 0.095, r, 42), warning)
  parent.add(m)
  m.rotation.x = -Math.PI / 2
  m.position.y = 0.081
  m.visible = false
  return m
}
function lightning(parent) {
  const m = new Cut()
  const path = [[0, 0, 0], [-0.39, 1.34, 0], [0.23, 1.16, 0], [-0.24, 2.8, 0], [0.5, 2.47, 0], [0, 6, 0]]
  for (let j = 1; j < path.length; j++) {
    m.beam(path[j - 1], path[j], 0.12, '#53d9ff', 4)
    m.beam(path[j - 1].with(2, 0.1), path[j].with(2, 0.1), 0.06, '#ffffd2', 4)
  }
  const bolt = m.mesh(parent, 0, 0, 0, 'light', false)
  bolt.visible = false
  return bolt
}
function windRings(parent) {
  const trail = group(parent)
  for (let j = 0; j < 3; j++) {
    const ring = new T.Mesh(new T.RingGeometry(0.88, 1, 32, 2, j * 2, 5.3), swoosh)
    trail.add(ring)
  }
  return (blast, range) => {
    trail.visible = !!blast && !reduce
    if (!trail.visible) return
    trail.position.set(blast.x, 1, -blast.s)
    trail.rotation.y = blast.angle
    trail.children.forEach((ring, j) => {
      const q = (blast.age - j * 0.05) / 0.26
      ring.visible = q > 0 && q < 1
      ring.position.z = q * range
      ring.scale.setScalar(0.38 + q * 0.59)
      ring.rotation.z = q * 3
    })
  }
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
  for (let j = 0; j < z.length / 9; j++) {
    const s = 10 + j * 9
    if ((!i && s < 23) || s >= z.length - 3) continue
    for (let q = 0; q < 3; q++) {
      const x = center(i, s + q) + Math.sin(j * 2.15 + q * 0.22) * 2.7
      if (aboveHole(z, x, s + q, 0.8)) continue
      items.push({ type: 'coin', s: s + q, x, id: i + 'coin' + j + '-' + q })
    }
  }
  for (const o of items) o.model = prop(world, o, i)
  for (const f of foes(i)) {
    if (p.cleared[f.id]) continue
    const actor = beast(world, f.type)
    const hp = {
      fox: 3, stone: 6, moth: 2, bat: 1, spider: 3, boar: 8, stag: 35, heron: 84,
      cap: 8, crab: 18, king: 112,
      swift: 6, jelly: 9, ram: 15, roc: 132,
    }[f.type] + Math.floor(i / 2)
    const range = { crab: 2.85, king: 4.1, stone: 2.18, ram: 5.5, roc: 6, jelly: 1.65 }[f.type] ?? (actor.boss ? 3.42 : 1.63)
    const ring = ['boar', 'bat', 'ram', 'roc', 'swift'].includes(f.type) ? chargePath(world) : circle(world, range)
    enemies.push({
      ...f,
      ...actor,
      hp,
      max: hp,
      range,
      ring,
      bolt: f.type === 'jelly' ? lightning(world) : null,
      drawWind: f.type === 'ram' || f.type === 'roc' ? windRings(world) : null,
      bar: marker(true),
      walked: 0,
      cd: 0.4,
      stun: 0,
      wind: 0,
      flash: 0,
    })
  }
  const heron = enemies.find((f) => f.type === 'heron')
  const king = enemies.find((f) => f.type === 'king')
  const drawRockfall = king && rockfallView(world)
  const sparks = [],
    piece = new Cut()
  piece.blade([-0.039, -0.088, 0], [0.045, 0.083, 0], 0.045, cream)
  const base = piece.mesh(world, 0, 0, 0, 'light', false)
  base.visible = false
  const spark = (x, s, y = 0.68, n = 10) => {
    if (reduce) return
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
  const gem = new Cut()
  gem.rings(
    0,
    0,
    0,
    [
      [-0.26, 0.01],
      [0, 0.186],
      [0.26, 0.01],
    ],
    5,
    ['#fc3729', gold],
  )
  const bolt = gem.mesh(world, 0, 0, 0, 'light', false)
  bolt.visible = false
  const shots = { bolt }
  let bindings
  function shot(kind) {
    if (kind === 'web' && !shots.web) {
      shots.web = silk(world)
      shots.web.visible = false
      shots.web.rotation.x = -0.6
      bindings = silk(hero.root, true)
    }
    if (!shots[kind]) {
      const m = new Cut()
      if (kind === 'feather') {
        m.blade([0, -0.43, 0], [0, 0.46, 0], 0.19, '#632bcf')
        m.beam([0, -0.45, 0.04], [0, 0.37, 0.04], 0.045, gold)
      } else if (kind === 'spore') {
        m.rings(0, 0, 0, [[-0.23, 0.07], [0, 0.24], [0.23, 0.07]], 7, ['#ff4c27', gold])
        for (let j = 0; j < 6; j++)
          m.blade([0, 0, 0], [0.37 * Math.sin(j * TAU / 6), 0.37 * Math.cos(j * TAU / 6), 0], 0.07, cream)
      } else {
        m.rings(0, 0, 0, [[-0.43, 0.01], [0, 0.18], [0.43, 0.01]], 5, ['#ed59e2', '#fff3ff'])
      }
      shots[kind] = m.mesh(world, 0, 0, 0, 'light', false)
      shots[kind].visible = false
    }
    const obj = shots[kind].clone()
    obj.visible = true
    obj.userData.shared = true
    world.add(obj)
    return obj
  }
  let camX = p.x * 0.59 + center(i, p.s) * 0.41,
    camS = p.s
  function draw(dt, t, player, target) {
    const follow = 1 - Math.exp(-dt * 10)
    camX += (p.x * 0.61 + center(i, p.s) * 0.39 - camX) * follow
    camS += (p.s - camS) * follow
    const narrow = camera.aspect < 1
    const lift = z.cloud ? Math.max(0.31 * T.MathUtils.smoothstep(camS, 1, 8), player.combat) : player.combat
    camera.position.set(
      camX,
      2.64 + lift * 4.76,
      -camS + (narrow ? 6.44 : 6.94) + lift * 1.46,
    )
    camera.rotation.x = -0.127 - lift * 0.473
    // Keep the approaching crown below the boss bar as the combat camera rises.
    if (heron?.hp) {
      const gap = heron.s - p.s
      const framing = T.MathUtils.smoothstep(gap, 2, 8) * (1 - T.MathUtils.smoothstep(gap, 10, 14))
      camera.rotation.x += 0.12 * player.combat * framing
    }
    // The elevated combat camera rises into the maple canopy on woodland trails.
    const wooded = z.kind === 'wood' || z.kind === 'hollow'
    const near = wooded ? 0.055 + 5.25 * player.combat : 0.055
    if (camera.near !== near) {
      camera.near = near
      camera.updateProjectionMatrix()
    }
    if (king) drawRockfall(king.rockfall, camera, reduce)
    camera.updateMatrixWorld()
    const plunge = player.fall ? 1 - player.fall / plungeTime : 0
    hero.root.position.set(p.x, -6 * plunge ** 2, -p.s)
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
    )
    slash.visible = !!player.attack
    slash.rotation.set(Math.PI / 2 - 0.19, player.attack * 2.6 - 2.75, 0, 'YXZ')
    land(p.s, dt)
    skybox.update(camX, p.s, camera.aspect)
    air.position.set(camX, 0, -camS)
    leaves(dt, t)
    pin.hidden = true
    for (const o of items) {
      const model = o.model
      model.visible =
        o.s > p.s - 3.65 &&
        o.s - p.s < 35 &&
        (!p.flags[o.id] || ['well', 'bram', 'pip', 'bell', 'chime', 'lamp'].includes(o.type))
      if (o.s < p.s - 1 && Math.abs(o.x - p.x) < 1.45 && ['well', 'bell', 'lamp', 'chime'].includes(o.type))
        model.visible = false
      if (!model.visible) continue
      if (o.type === 'gate') {
        const open = gateProgress(o, p, dt, reduce)
        if (open !== o.open) {
          if (o.open < 0.18 && open >= 0.18) spark(o.x, o.s - 0.5, 2.28, 24)
          o.open = open
          o.animateGate(open)
        }
        if (o === target) project(pin, o.x, 3.6 - 1.7 * open, o.s)
        continue
      }
      if (['letter', 'page', 'coin'].includes(o.type)) {
        model.position.y = 0.94 + Math.sin(t * 3 + o.s) * 0.105
        model.rotation.y = o.type === 'coin' ? t * 2 + o.s : Math.sin(t) * 0.5
      }
      if (o.type === 'pip' || o.type === 'bram') model.rotation.z = Math.sin(t * 2 + o.s) * 0.025
      if (o.type === 'chime') model.scale.y = p.flags[o.id] ? 0.51 : 1
      if (o.type === 'lamp') {
        const lit = i === 6 ? !p.flags[o.id] : !!p.flags[o.id]
        const height = o.animateLamp(lit, t, reduce)
        if (o === target) project(pin, o.x, height + 0.44, o.s)
        continue
      }
      if (o === target)
        project(
          pin,
          o.x,
          o.type === 'bram' || o.type === 'ember' ? 2.1 : o.type === 'letter' ? 1.68 : 2.94,
          o.s,
        )
    }
    for (const f of enemies) {
      const active = f.hp > 0 && f.s - p.s < 38 && (f.s > p.s - 5 || !!f.charge || !!f.gust || !!f.strike || !!f.lightning)
      f.root.visible = active
      f.drawWind?.(f.hp && f.blast, f.range)
      if (f.bolt) f.bolt.visible = active && !!f.lightning
      f.ring.visible = false
      f.bar.hidden = true
      if (!active) continue
      f.root.position.set(f.x, 0, -f.s)
      if (z.cloud) f.shadePatch.visible = !aboveHole(z, f.x, f.s)
      const bat = f.type === 'bat'
      if (!bat) {
        const path = f.gust || f.charge
        if (path) f.root.rotation.y = Math.atan2(path.x, -path.s)
        else if ((f.type === 'cap' || f.volley) && f.wind > 0) f.root.rotation.y = Math.PI - f.aim
        else f.root.rotation.y = Math.atan2(p.x - f.x, f.s - p.s)
      }
      if (f.walk) {
        f.walk(f, dt, t, reduce)
      } else {
        f.shape.rotation.x = f.wind > 0 ? -0.25 : Math.sin(t * 4) * 0.025
        f.shape.rotation.z = f.flash > 0 ? 0.31 : 0
        f.shape.position.y = (f.type === 'moth' ? 0.34 : 0) + Math.sin(t * 4 + f.x) * 0.069
      }
      f.wings.forEach((w, n) => (w.rotation.z = (n ? 1 : -1) * Math.sin(t * 13) * 0.77))
      if (bat) {
        f.ring.visible = f.wind > 0 || (f.flight > 0 && f.flight < 0.8 && !f.spent)
        f.ring.position.set(center(i, f.s) + f.side * f.span, 0.087, -f.s)
        f.ring.rotation.y = -f.side * Math.PI / 2
        f.ring.scale.z = f.span * 2
      } else if (f.strike) {
        f.ring.visible = true
        f.ring.position.set(f.strike.x, 0.087, -f.strike.s)
        f.bolt.position.copy(f.ring.position)
      } else if (f.wind > 0 && f !== king && f.type !== 'moth' && f.type !== 'cap' && !f.spitting && !f.volley) {
        f.ring.visible = true
        f.ring.position.set(f.x, 0.087, -f.s)
        if (f.charge || f.gust) {
          f.ring.rotation.y = f.root.rotation.y
          f.ring.scale.z = f.gust ? f.range : f.charge.length + 1.2
        }
      }
      if (!f.boss && f.s - p.s < 12 && f.hp < f.max) {
        project(f.bar, f.x, bat ? f.y + 0.93 : 2.2, f.s)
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
    hurt() {
      const hurt = document.querySelector('#hurt')
      hurt.style.opacity = 1
      setTimeout(() => (hurt.style.opacity = 0), 220)
    },
    dispose() {
      skybox.dispose()
      slash.material.dispose()
      dispose(world)
      targets.replaceChildren()
    },
  }
}
