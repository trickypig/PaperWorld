import * as T from 'three'
import { dispose, paper } from '../../paper.js'
import { knight } from '../../actors/knight.js'
import { scenery } from './scenery.js'
import { danger, gaps, height, pitch, broken } from './visit.js'

export function message(run) {
  const { p } = run, sign = run.turned ? -1 : 1
  const gap = gaps.some(s => (s - p.s) * sign > 1 && (s - p.s) * sign < 6)
  return run.exit ? (run.exit === 'oldQuarry' ? 'Quarry Camp' : 'The Cutting Floor')
    : run.hit ? (p.hp ? 'Boulder hit!  -' + run.hit.damage + ' hearts' : 'Knocked out! Back to the start')
    : run.fall ? 'Mind the gap!' : run.safe ? 'Back on solid ground'
    : run.machines.some(m => m.blocked && m.lane - p.s < 3) ? 'Watch the chute'
    : run.debris ? 'The stone cleared the way!'
    : gap ? 'Jump the broken rails'
    : run.machines.some(m => !m.demo && danger(m) && (m.lane - p.s) * sign > 0 && (m.lane - p.s) * sign < 7) ? 'Wait for green' : ''
}

export function boulderView(renderer, damage, flags) {
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(47, 1, 0.1, 95)
  const clipping = renderer.localClippingEnabled
  renderer.localClippingEnabled = true
  scene.background = new T.Color('#ffd59a')
  scene.fog = new T.Fog('#ffc791', 17, 49)
  const sun = new T.DirectionalLight('#ffe1af', 2.2)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.025
  sun.shadow.bias = -0.0004
  Object.assign(sun.shadow.camera, { left: -18, right: 18, bottom: -18, top: 18, near: 0.5, far: 55 })
  scene.add(sun, sun.target, new T.HemisphereLight('#fffaff', '#ffb49c', 1.9))
  const draw = scenery(scene, flags), hero = knight(scene)
  hero.equip(damage)
  // The scenery shares the paper material. Light only the knight on contact.
  const armor = paper.clone()
  armor.emissive.set('#fff4de')
  armor.emissiveIntensity = 0
  hero.root.traverse(part => {
    if (part.material === paper) part.material = armor
  })
  let pace = 0
  function render(run, time, reduce) {
    const { p } = run, sign = run.turned ? -1 : 1
    const aspect = innerWidth / innerHeight
    if (camera.aspect !== aspect) {
      camera.aspect = aspect
      camera.updateProjectionMatrix()
    }
    const ground = height(p.s)
    hero.root.position.set(p.x, ground + p.y + 0.11, -p.s)
    hero.pivot.rotation.y = p.angle
    hero.shadePatch.visible = !run.fall && !broken(p.s)
    hero.shadePatch.rotation.x = -Math.PI / 2 + pitch(p.s)
    hero.shadePatch.position.y = 0.05 - p.y
    hero.animate(time, p.pace, Number(pace !== p.pace), 0, 0, 0, 0, reduce, Math.max(0, p.y / 1.4))
    const flash = run.hit ? Math.max(0, 1 - run.hit.age / 0.48) : 0
    armor.emissiveIntensity = flash * (reduce ? 0.5 : 1.6)
    draw(run, reduce, time)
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
    pace = p.pace
    renderer.render(scene, camera)
  }
  return {
    render,
    dispose() {
      renderer.localClippingEnabled = clipping
      sun.shadow.dispose()
      armor.dispose()
      dispose(scene)
    },
  }
}
