import { dispose } from '../paper.js'
import { equipSword } from '../sword.js'
import { dodgePose } from '../dodge.js'
import { jog } from '../gait.js'
import { knightModel } from './knightModel.js'

// The heights the knight bends and turns over at.
const waist = 0.6,
  middle = 0.8

// Blend a dodge over the running or attacking pose.
function applyDodge({ tumble, body, head, legs, arms, sword, tails }, pose, attack) {
  const w = pose.weight
  const mix = (vector, axis, value) => (vector[axis] += (value - vector[axis]) * w)
  mix(body.rotation, 'x', pose.bend)
  if (!attack) mix(body.rotation, 'y', 0)
  // Fold at the waist rather than at the boots.
  body.position.y += (waist * (1 - Math.cos(pose.bend)) - pose.drop) * w
  body.position.z = -waist * Math.sin(pose.bend) * w
  mix(head.rotation, 'x', pose.head)
  // Fold the hood's long point down so the knight turns over as a compact bundle.
  head.scale.set(1, 1 - 0.3 * pose.tuck, 1 - 0.4 * pose.tuck)
  legs.forEach(({ leg, knee }, i) => {
    mix(leg.rotation, 'x', pose.hips[i])
    mix(leg.rotation, 'z', pose.splay[i])
    mix(leg.position, 'y', 0.61 - pose.drop)
    mix(knee.rotation, 'x', pose.knees[i])
  })
  if (!attack) {
    arms.forEach(({ arm, elbow }, i) => {
      mix(arm.rotation, 'x', pose.arm)
      mix(arm.rotation, 'z', (i ? 1 : -1) * pose.spread)
      mix(elbow.rotation, 'x', pose.elbow)
    })
    // Lift the point clear of the ground in a crouch.
    mix(sword.rotation, 'x', 1.4 - pose.elbow)
    // Hold the blade out to the side so it clears the ground as the knight turns over.
    sword.rotation.z += (1.45 - sword.rotation.z) * pose.tuck
  }
  tumble.rotation.set(pose.spin, 0, pose.lean * w)
  tumble.position.y = middle * (1 - Math.cos(pose.spin)) + pose.lift
  tumble.position.z = -middle * Math.sin(pose.spin)
  // Let the scarf stream behind instead of whipping around with the body.
  for (const tail of tails) tail[0].parent.rotation.x = -pose.spin
}

// `pace` is how far through a stride the knight is, and `running` blends from standing to running.
function poseLegsAndScarf({ legs, tails }, t, pace, running) {
  for (let i = 0; i < 2; i++) {
    const { leg, knee } = legs[i]
    const step = jog(pace + i * Math.PI)
    leg.rotation.x = step.hip * running
    leg.position.y = 0.61 + step.lift * running
    knee.rotation.x = step.knee * running
    tails[i].forEach((piece, j) => {
      piece.rotation.x =
        (j === 0 ? (i ? -0.44 : 0.08) : 0) +
        0.15 * Math.sin(t * 4 - j * 0.87 + i * 0.75) +
        0.023 * running
      piece.rotation.y = (j === 0 ? -0.51 * running : 0.055 * Math.sin(t * 2 + j)) + (i ? 0.04 : 0)
    })
  }
}

// `attack` runs from 0 to 1 through a strike. Returns the sword arm's bend at the elbow.
function poseBody({ body, head, arms: [swordArm, offArm] }, t, pace, running, attack, upgraded) {
  body.position.y = Math.sin(t * 3) * 0.018 + Math.abs(Math.sin(pace)) * 0.064 * running
  const right = jog(pace),
    left = jog(pace + Math.PI)
  const twist = 0.1 * Math.sin(pace) * running
  const idle = 0.03 * Math.sin(t * 2) * (1 - running)
  // Keep the hood facing the road while the shoulders turn with the arms.
  head.rotation.y = attack ? 0 : -twist
  head.rotation.x = Math.cos(t * 2) * 0.038 - 0.04 * running
  body.rotation.x = running * 0.13
  body.rotation.y = attack ? Math.sin(attack * Math.PI * 1.4) * 0.8 : twist
  offArm.arm.rotation.x = left.shoulder * 0.62 * running + idle
  offArm.elbow.rotation.x = -0.25 * (1 - running) + (left.elbow - 0.15) * running - idle
  // Attacks straighten the elbow so the blade keeps its full sweep.
  const bend = attack ? 0 : -0.2 * (1 - running) + right.elbow * 0.7 * running
  swordArm.arm.rotation.x = attack
    ? -1.16 * Math.sin(attack * Math.PI)
    : right.shoulder * (upgraded ? 0.22 : 0.39) * running - idle
  swordArm.arm.rotation.y = attack ? (attack - 0.53) * 4.3 : 0
  swordArm.elbow.rotation.x = bend
  return bend
}

// Undo the last dodge, so that each frame starts from an upright knight.
function standUp({ tumble, body, head, legs, arms, tails }) {
  tumble.rotation.set(0, 0, 0)
  tumble.position.set(0, 0, 0)
  body.position.z = 0
  head.scale.setScalar(1)
  for (const { leg } of legs) leg.rotation.z = 0
  for (const { arm } of arms) arm.rotation.z = 0
  for (const tail of tails) tail[0].parent.rotation.x = 0
}

export function knight(parent) {
  const model = knightModel(parent)
  const { root, pivot, sword } = model
  let blade,
    upgraded,
    carry = 0,
    lastTime = 0
  function poseSword(t, running, attack, bend) {
    // Hold the blade up while running. Drop it at once to strike, then ease it back up.
    const dt = Math.max(0, Math.min(0.05, t - lastTime))
    lastTime = t
    carry = attack ? 0 : carry + (running - carry) * (1 - Math.exp(-dt * 12))
    const rest = upgraded ? 1.79 : 2.02
    // Cancel the elbow's pitch so the blade stays steady.
    sword.rotation.x = (attack ? 2.16 : rest + (0.85 - rest) * carry) - bend
    // Turn the tip in across the body while running.
    const tilt = upgraded ? 0.68 : 0.32
    sword.rotation.z = attack ? 0 : tilt + (-0.3 - tilt) * carry
  }
  return {
    root,
    pivot,
    shadePatch: model.shadePatch,
    equip(damage) {
      if (blade) dispose(blade)
      blade = equipSword(sword, damage)
      upgraded = damage > 1
    },
    animate(t, pace, running, attack, dodge, move, side, reduce, airborne = 0) {
      poseLegsAndScarf(model, t, pace, running)
      const bend = poseBody(model, t, pace, running, attack, upgraded)
      poseSword(t, running, attack, bend)
      standUp(model)
      if (airborne) {
        // Draw up the leading knee and let the other boot trail behind.
        model.legs.forEach(({ leg, knee }, i) => {
          leg.rotation.x += ((i ? 0.28 : -1.17) - leg.rotation.x) * airborne
          knee.rotation.x += ((i ? 0.72 : 1.32) - knee.rotation.x) * airborne
        })
        model.arms[1].arm.rotation.z = 0.68 * airborne
        model.head.rotation.x -= 0.12 * airborne
      }
      if (dodge) applyDodge(model, dodgePose(move, side, dodge, reduce), attack)
    },
  }
}
