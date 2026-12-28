import * as T from 'three'
import { renderer, camera, reduce } from '../view.js'
import { sky } from '../backdrop.js'
import { group, glow, clamp, dispose } from '../paper.js'
import { knight } from '../actors/knight.js'
import { makeItem } from '../items.js'
import { questLantern } from '../village.js'
import { tuning } from '../tuning.js'
import { dodgeTime } from '../dodge.js'
import { lanternBank, bell } from './level.js'
import { scenery } from './scenery.js'

export function millView(run, knightState) {
  const { player: p, coins, paddles } = run
  const scene = new T.Scene()
  const light = sky(scene, knightState.zone)
  const animate = scenery(scene, paddles)
  const hero = knight(scene)
  let blade
  const lamp = questLantern(group(scene, lanternBank.x, lanternBank.y, -0.65))
  const goal = makeItem(scene, { type: 'bell', x: bell.x, s: 0.75 })
  goal.position.y = bell.y
  goal.scale.setScalar(1.32)
  glow(goal, 0, 1.36, 0.32, 2.45)
  const pieces = coins.map(({ x, y }) => {
    const coin = makeItem(scene, { type: 'coin', x, s: 0 })
    coin.position.y = y
    coin.scale.setScalar(1.44)
    glow(coin, 0, 0, 0, 1.08)
    return coin
  })
  let camX, height = 0, pace = 0, runWeight = 0, airborne = 0
  function draw(dt, dir) {
    if (blade !== knightState.damage) {
      blade = knightState.damage
      hero.equip(blade)
    }
    const t = p.time
    // Follow the deck, not the apex of each jump. Leave room ahead to plan takeoff.
    const span = Math.max(10.7, 9.4 / camera.aspect)
    const lead = Math.min(3.6, span * camera.aspect * 0.18)
    const target = Math.min(p.x + lead, bell.x)
    camX ??= target
    camX += (target - camX) * (1 - Math.exp(-dt * 8))
    if (p.floor) height += (p.y - height) * (1 - Math.exp(-dt * 4))
    const distance = span / (2 * Math.tan(camera.fov * Math.PI / 360))
    const tilt = 0.17
    camera.position.set(camX, span * 0.2 + height * 0.61 + distance * Math.sin(tilt), distance * Math.cos(tilt))
    camera.rotation.x = -tilt
    light.update(camX, -4, camera.aspect)
    scene.fog.near = distance + 1
    scene.fog.far = distance + 21
    const crop = Math.min(0.85, camera.aspect * 0.39)
    scene.background.repeat.set(crop, Math.min(0.94, 2.05 / camera.aspect))
    scene.background.offset.set((1 - crop) * 0.3 + camX * 0.0017, 1 - scene.background.repeat.y)

    animate(t, dt, reduce)
    lamp(p.lit, t, reduce)
    pieces.forEach((coin, i) => {
      coin.visible = !coins[i].taken
      if (!reduce) {
        coin.rotation.y = Math.sin(t * 2.7 - i) * 1.06
        coin.position.y = coins[i].y + 0.08 * Math.sin(t * 3 + i)
      }
    })
    hero.root.visible = !p.fall
    hero.root.position.set(p.x, p.y, 0)
    hero.pivot.rotation.y = p.facing * 1.15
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
    dispose() {
      light.dispose()
      dispose(scene)
    },
  }
}
