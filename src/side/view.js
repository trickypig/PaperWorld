import * as T from 'three'
import { renderer, camera, clearTargets, flashHurt, marker, project, reduce } from '../view.js'
import { sky } from '../backdrop.js'
import { group, glow, clamp, dispose } from '../paper.js'
import { knight } from '../actors/knight.js'
import { makeItem } from '../items.js'
import { questLantern } from '../village.js'
import { tuning } from '../tuning.js'
import { dodgeTime } from '../dodge.js'
import { hazardView } from './hazards.js'
import { sceneries } from './levels/scenery.js'
import { opening } from './vista.js'

// Draw any side-scrolling area. Everything particular to one comes from its level and scenery.
export function sideView(name, run, knightState, direction = 1) {
  const { player: p, coins, level } = run
  const { bell, backdrop } = level
  const scene = new T.Scene()
  const light = sky(scene, knightState.zone)
  const stage = group(scene)
  stage.scale.x = direction
  const animate = sceneries[name](stage, run)
  const drawHazards = hazardView(stage, run, {
    make: () => marker(true),
    place(bar, x, y, share) {
      bar.hidden = true
      if (!share) return
      project(bar, direction * x, y, 0)
      bar.firstChild.style.width = share * 100 + '%'
    },
  })
  const hero = knight(scene)
  let blade
  const lamps = level.ledges.filter(l => l.checkpoint).map(l => ({ x: l.x, light: questLantern(group(stage, l.x, l.y, -0.65)) }))
  if (!bell.built) {
    const goal = makeItem(stage, { type: 'bell', x: bell.x, s: 0.75 })
    goal.position.y = bell.y
    goal.scale.setScalar(1.32)
    glow(goal, 0, 1.36, 0.32, 2.45)
  }
  // Open, it is gone, as it is beside the roads.
  const chest = level.chest && makeItem(stage, { type: 'chest', x: level.chest.x, s: 0.55 })
  if (chest) {
    chest.name = 'chest'
    chest.position.y = level.chest.y
    glow(chest, 0, 0.7, 0.3, 2.2)
  }
  const pieces = coins.map(({ x, y }) => {
    const coin = makeItem(stage, { type: 'coin', x, s: 0 })
    coin.position.y = y
    coin.scale.setScalar(1.44)
    glow(coin, 0, 0, 0, 1.08)
    return coin
  })
  // Where a level runs both ways, look toward whichever end the knight faces.
  let look = level.twoWay ? p.facing : 1
  let camX, open = opening(level.vista, p.x), height = p.y, pace = 0, runWeight = 0, airborne = 0, depth = 0
  function draw(dt, dir) {
    if (blade !== knightState.damage) {
      blade = knightState.damage
      hero.equip(blade)
    }
    const t = p.time
    // Follow the deck, not the apex of each jump. Leave room ahead to plan takeoff.
    open += (opening(level.vista, p.x) - open) * (1 - Math.exp(-dt * 3))
    const { wide = 1, rise = 0 } = level.vista ?? {}
    const span = Math.max(10.7, 9.4 / camera.aspect) * (level.wide ?? 1) * (1 + (wide - 1) * open)
    const lead = Math.min(3.6, span * camera.aspect * 0.18)
    const returning = run.plank && p.won && p.facing < 0
    if (level.twoWay) look += (p.facing - look) * (1 - Math.exp(-dt * 2.5))
    const target = direction * (returning ? Math.max(p.x - lead, 0) : Math.max(0, Math.min(p.x + lead * look, level.end ?? bell.x)))
    camX ??= target
    camX += (target - camX) * (1 - Math.exp(-dt * 8))
    if (p.floor) height += (p.y - height) * (1 - Math.exp(-dt * 4))
    const distance = span / (2 * Math.tan(camera.fov * Math.PI / 360))
    const tilt = 0.17
    camera.position.set(camX, span * 0.2 + height * (level.follow ?? 0.61) + rise * open + distance * Math.sin(tilt), distance * Math.cos(tilt))
    camera.rotation.x = -tilt
    light.update(camX, -4, camera.aspect)
    scene.fog.near = distance + 1
    scene.fog.far = distance + 21
    // The sky images are 2.4 times as wide as they are tall.
    const tall = Math.min(backdrop.height, backdrop.width * 2.4 / camera.aspect)
    const across = tall * camera.aspect / 2.4
    scene.background.repeat.set(across, tall)
    scene.background.offset.set((1 - across) * backdrop.left + camX * backdrop.drift, 1 - backdrop.top - tall)

    animate(dt, reduce, camera)
    camera.updateMatrixWorld()
    drawHazards(dt, t, reduce)
    for (const lamp of lamps) lamp.light(level.twoWay ? p.check === lamp.x : p.check >= lamp.x, t, reduce)
    if (chest) chest.visible = !knightState.flags[knightState.zone + 'chest']
    pieces.forEach((coin, i) => {
      coin.visible = !coins[i].taken
      if (!reduce) {
        coin.rotation.y = Math.sin(t * 2.7 - i) * 1.06
        coin.position.y = coins[i].y + 0.08 * Math.sin(t * 3 + i)
      }
    })
    hero.root.visible = !p.fall
    const onBridge = run.plank && p.floor === run.plank
    depth += ((onBridge ? 1.4 : p.floor?.depth ?? 0) - depth) * (1 - Math.exp(-dt * 14))
    hero.root.position.set(direction * p.x, p.y, depth)
    hero.pivot.rotation.y = direction * p.facing * 1.15
    const deck = run.below()
    hero.shadePatch.visible = !!deck
    if (deck) {
      const scale = clamp(1 - (p.y - deck.y) * 0.12, 0.42, 1)
      hero.shadePatch.position.y = deck.y - p.y + 0.035
      hero.shadePatch.scale.set(scale * 1.72, scale * 1.32, 1)
    }
    const blend = 1 - Math.exp(-dt * 18)
    runWeight += (Math.abs(dir) - runWeight) * blend
    airborne += ((p.floor ? 0 : 1) - airborne) * blend
    pace += dt * runWeight * 13
    const attack = p.swing ? 1 - p.swing / tuning.knight.swingTime : 0
    const dodge = p.roll ? 1 - p.roll / dodgeTime : 0
    hero.animate(t, pace, runWeight, attack, dodge, 'roll', 0, reduce, airborne)
    renderer.render(scene, camera)
  }
  return {
    draw,
    hurt: flashHurt,
    spark: () => reduce || drawHazards.burst(p.x, p.y + 0.9, 20),
    dispose() {
      light.dispose()
      dispose(scene)
      clearTargets()
    },
  }
}
