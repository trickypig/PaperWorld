import { DoubleSide, MeshBasicMaterial } from 'three'
import { Cut, gold, cream, shade, TAU } from '../paper.js'
import { stride, boneLength, pawStep, legAngles, pawSwipe } from '../gait.js'
import { tuning } from '../tuning.js'

// Keep the brief slash marks readable when the hero overlaps the attacking paw.
const slashMaterial = new MeshBasicMaterial({
  vertexColors: true,
  side: DoubleSide,
  transparent: true,
  depthWrite: false,
  depthTest: false,
})
function swipeClaws(parent) {
  const claws = new Cut(),
    streaks = new Cut()
  for (const n of [-1, 0, 1]) {
    const x = n * 0.067,
      tip = 0.36 - Math.abs(n) * 0.055
    claws.beam([x, 0, 0.09], [x * 1.6, -0.04, tip], 0.042, cream, 4, 0.002)
    const edge = (t, side) => {
      const width = side * 0.03 * Math.sin(t * Math.PI)
      return [
        t * (1.04 - Math.abs(n) * 0.12),
        0.63 * t + n * 0.12 + width,
        0.29 - 0.52 * t * t + n * 0.095 + width,
      ]
    }
    for (let j = 0; j < 8; j++) {
      const a = j / 8,
        b = (j + 1) / 8
      streaks.quad(edge(a, -1), edge(a, 1), edge(b, 1), edge(b, -1), n ? gold : cream)
    }
  }
  return {
    claws: claws.mesh(parent, 0, 0, 0, 'light'),
    streaks: streaks.mesh(parent, 0, 0, 0, slashMaterial, false),
  }
}

// Four legs, a tail and a paw swipe for foxes, stone guards, the Hart and boars.
export function walkingBeast(root, body, main, trim, boar = false) {
  const legs = []
  for (const side of [-1, 1]) {
    for (const front of [true, false]) {
      const direction = front ? 1 : -1
      const x = side * (front ? 0.31 : 0.28)
      const thigh = new Cut(),
        shin = new Cut(),
        foot = new Cut()
      thigh.tube(0, -boneLength - 0.03, 0, 0.094, boneLength + 0.125, main, 5, 0.15)
      shin.tube(0, -boneLength, 0, 0.067, boneLength + 0.048, shade(main, 0.77), 5, 0.097)
      shin.tube(0, -boneLength + 0.052, 0, 0.081, 0.032, trim, 5, 0.084)
      foot.rings(
        0,
        0,
        0,
        [
          [-0.085, 0.103, 0.144, 0, 0.043],
          [-0.024, 0.113, 0.152, 0, 0.041],
          [0.05, 0.076, 0.09],
        ],
        6,
        [shade(main, 0.55), main],
      )
      const upper = thigh.mesh(root, x, 0, direction * 0.39)
      upper.rotation.order = 'YXZ'
      const lower = shin.mesh(upper, 0, -boneLength, 0)
      const paw = foot.mesh(root, x)
      legs.push({ upper, lower, paw, front, direction, side, offset: side === direction ? 0 : 0.5 })
    }
  }
  const plume = new Cut()
  plume.blade([0, 0, 0], [0, 0.753, -0.85], 0.226, trim, [0, 0.02, 0], [1, 0, 0])
  const tail = plume.mesh(body, 0, 0.47, -0.42)
  if (boar) tail.scale.setScalar(0.56)
  const { claws, streaks } = swipeClaws(root)
  let lastDistance = 0,
    weight = 0
  return (enemy, dt, t, reducedMotion) => {
    const { walked: distance, swipeSide = 0, wind, swipeAge } = enemy
    // The paw takes 0.6 seconds to rise and strike. Hurry it along when the warning is shorter.
    const hurry = Math.max(1, 0.6 / tuning.enemies[enemy.type].windup)
    const swipe = pawSwipe(!boar && wind > 0 ? -wind * hurry : (swipeAge ?? Infinity))
    const charge = enemy.charge
    const ready = charge && wind > 0 ? 1 - wind / tuning.enemies[enemy.type].windup : 0
    const scrape = reducedMotion ? 0 : ready * TAU * 2
    const thrust = swipe.amount * swipe.sweep
    claws.visible = swipe.amount > 0
    streaks.visible = !reducedMotion && swipe.trail > 0
    const phase = (distance / (stride * root.scale.x)) % 1
    const angle = phase * TAU
    // Blend into pursuit and settle onto all four paws during windups and stuns.
    weight = distance > lastDistance ? Math.min(1, weight + dt * 12) : Math.max(0, weight - dt * 8)
    lastDistance = distance
    const sway = reducedMotion ? 0 : weight
    const idle = reducedMotion ? 0 : Math.sin(t * 3) * (1 - weight)
    const bob = -0.038 * Math.cos(2 * angle) * sway + 0.014 * idle
    body.rotation.x = 0.038 * Math.sin(2 * angle) * sway + 0.018 * idle - 0.25 * swipe.amount + 0.34 * thrust
    body.rotation.y = swipeSide * (0.22 * swipe.amount - 0.52 * thrust)
    body.rotation.z =
      enemy.flash > 0 ? 0.31 : 0.065 * Math.sin(angle) * sway + swipeSide * 0.12 * swipe.amount
    if (charge) {
      body.rotation.x += charge.rest ? 0.12 : wind > 0 ? ready * 0.28 : 0.22
      if (charge.rest && !reducedMotion) body.rotation.z += Math.sin(charge.rest * 8) * 0.1
    }
    // Pivot around the chest so leaning into an attack doesn't pull the body off the legs.
    body.position.set(0, -0.65, 0).applyEuler(body.rotation)
    body.position.y += 0.65 + bob
    body.position.z += 0.15 * thrust
    tail.rotation.y = 0.32 * Math.cos(angle) * sway + 0.11 * idle
    tail.rotation.x = 0.12 * Math.sin(2 * angle) * sway
    for (const { upper, lower, paw, front, direction, side, offset } of legs) {
      const step = pawStep((phase + offset) % 1)
      const hip = upper.position
      hip.y = 0.61 + bob + 0.018 * side * Math.sin(angle) * sway
      const striking = front && side === swipeSide
      const blend = striking ? swipe.amount : 0
      const yaw = side * swipe.yaw * blend
      const pawing = front && side === 1 && ready > 0
      const reach = pawing ? 0.08 - 0.26 * Math.sin(scrape)
        : (direction * 0.1 + step.reach * weight) * (1 - blend) + swipe.radius * blend
      hip.z = direction * 0.39 + (striking ? 0.21 * thrust : 0)
      paw.position.set(
        hip.x + Math.sin(yaw) * reach,
        0.12 + (pawing ? 0.13 * (1 - Math.cos(scrape)) : step.lift * weight * (1 - blend) + swipe.lift * blend),
        hip.z + Math.cos(yaw) * reach,
      )
      paw.rotation.y = yaw * 0.5
      paw.scale.setScalar(1 + 0.32 * blend)
      // Turn the joint plane with the paw so the elbow stays attached through the arc.
      const pose = legAngles(hip.y - paw.position.y, reach, front)
      upper.rotation.y = yaw
      upper.rotation.x = pose.shoulder
      lower.rotation.x = pose.knee
      if (striking && blend > 0) {
        claws.position.copy(paw.position)
        claws.rotation.y = paw.rotation.y
        claws.scale.setScalar(blend)
        streaks.position.copy(paw.position)
        streaks.scale.set(side * swipe.trail, swipe.trail, 1)
      }
    }
  }
}
