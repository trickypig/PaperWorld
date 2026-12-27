// The slide itself is short. The landing plays on after the player has control again.
export const dodgeTravel = 0.248
export const dodgeTime = 0.42

export function dodgeMove(x, s) {
  if (Math.abs(s) < Math.abs(x) * 0.5) return 'side'
  return s < 0 ? 'hop' : 'roll'
}

function smooth(start, end, t) {
  const x = Math.max(0, Math.min(1, (t - start) / (end - start)))
  return x * x * (3 - 2 * x)
}
const pulse = (a, b, c, d, t) => smooth(a, b, t) * (1 - smooth(c, d, t))
const arc = (a, b, t) => (t > a && t < b ? Math.sin((Math.PI * (t - a)) / (b - a)) : 0)

// Joint angles for progress q, from 0 to 1. `side` is 1 when stepping to the right of the screen.
// `weight` blends the pose with the usual walk and idle poses. Paired values run right leg, left leg.
export function dodgePose(move, side, q, reduce = false) {
  const pose = {
    weight: pulse(0, 0.1, 0.76, 1, q),
    spin: 0,
    lift: 0,
    lean: 0,
    bend: 0,
    head: 0,
    hips: [0, 0],
    knees: [0, 0],
    splay: [0, 0],
    drop: 0,
    arm: 0,
    elbow: -0.3,
    spread: 0,
    tuck: 0,
  }
  if (reduce) {
    const ease = pulse(0, 0.3, 0.5, 1, q)
    if (move === 'side') pose.lean = 0.16 * side * ease
    else pose.bend = (move === 'roll' ? 0.3 : -0.14) * ease
    return pose
  }
  // Bend hips and knees equally so that the shins stay upright and the boots stay flat.
  const crouch = (amount) => {
    pose.hips = [-amount, -amount]
    pose.knees = [amount, amount]
    pose.drop = 0.24 * (1 - Math.cos(amount))
  }
  if (move === 'roll') {
    const tuck = pulse(0, 0.2, 0.52, 0.74, q)
    crouch(1.2 * pulse(0.45, 0.7, 0.74, 1, q))
    pose.spin = Math.PI * 2 * smooth(0.02, 0.72, q)
    pose.tuck = tuck
    // Vault over the hood, then drop onto the back and rock up onto the boots.
    pose.lift = 0.66 * pulse(0.1, 0.26, 0.29, 0.42, q) - 0.42 * pulse(0.33, 0.43, 0.5, 0.72, q)
    pose.bend = 1.15 * tuck + 0.3 * pulse(0.5, 0.7, 0.72, 1, q)
    pose.head = 0.55 * tuck
    pose.hips = pose.hips.map((a) => a * (1 - tuck) - 1.05 * tuck)
    pose.knees = pose.knees.map((a) => a * (1 - tuck) + 1.5 * tuck)
    pose.drop *= 1 - tuck
    pose.arm = -0.85 * tuck
    pose.elbow = -0.3 - 0.6 * tuck
  } else if (move === 'hop') {
    const air = arc(0.08, 0.6, q)
    crouch(0.8 * pulse(0, 0.06, 0.08, 0.2, q) + 1.2 * pulse(0.54, 0.66, 0.7, 1, q))
    pose.lift = 0.52 * air
    // Lean away from danger on takeoff, then fold forward to absorb the landing.
    pose.bend = -0.28 * pulse(0, 0.16, 0.24, 0.5, q) + 0.42 * pulse(0.4, 0.64, 0.7, 1, q)
    pose.head = -pose.bend * 0.6
    pose.hips = pose.hips.map((a, i) => a - (i ? 1.25 : 0.95) * air)
    pose.knees = pose.knees.map((a, i) => a + (i ? 1.35 : 1.5) * air)
    pose.arm = -0.6 * air
    pose.spread = 0.75 * air + 0.3 * pulse(0.5, 0.64, 0.7, 1, q)
  } else {
    crouch(0.95 * pulse(0, 0.14, 0.72, 1, q))
    pose.lift = 0.13 * arc(0.02, 0.58, q)
    pose.lean = side * (0.34 * pulse(0, 0.16, 0.3, 0.56, q) - 0.13 * pulse(0.46, 0.64, 0.7, 1, q))
    pose.bend = 0.22 * pulse(0, 0.16, 0.7, 1, q)
    pose.head = -pose.bend * 0.6
    // The knight faces away from the camera, so the right leg leads to the right of the screen.
    const lead = side > 0 ? 0 : 1
    pose.splay[lead] = -side * 1.02 * pulse(0, 0.18, 0.44, 0.74, q)
    pose.splay[1 - lead] = side * (0.24 * pulse(0, 0.14, 0.28, 0.46, q) - 0.16 * pulse(0.4, 0.56, 0.6, 0.86, q))
    pose.spread = 0.55 * pulse(0, 0.2, 0.55, 1, q)
  }
  return pose
}
