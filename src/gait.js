import { tuning } from './tuning.js'

// One complete cycle, in the animal's local units. The second diagonal is half a cycle behind.
export const stride = 1.24
export const boneLength = 0.35
export const heronStride = 2.32

export function pawStep(phase, length = stride, height = 0.21) {
  // Move backwards at ground speed during stance to keep this paw planted.
  if (phase < 0.5) return { reach: length * (0.25 - phase), lift: 0 }

  // Match that velocity at takeoff and touchdown, with a smooth arc between them.
  const swing = (phase - 0.5) * 2
  return {
    reach: length * (swing / 2 - 0.25 - Math.sin(2 * Math.PI * swing) / (2 * Math.PI)),
    lift: height * Math.sin(Math.PI * swing) ** 2,
  }
}

// Both segments point down at rest. Forelegs and hind legs fold in opposite directions.
export function legAngles(drop, reach, front, length = boneLength) {
  const axis = Math.atan2(-reach, drop)
  const fold = Math.acos(Math.min(1, Math.hypot(drop, reach) / (2 * length)))
  const bend = front ? fold : -fold
  return { shoulder: axis + bend, knee: -2 * bend }
}

// The knight's leg and the arm on the same side. Negative angles point hips, shoulders and elbows forward.
export function jog(pace) {
  const swing = Math.sin(pace)
  const recover = Math.max(0, -Math.cos(pace)) ** 2
  return {
    hip: 0.75 * swing,
    knee: 0.08 + 0.95 * recover,
    lift: 0.07 * recover,
    shoulder: -swing,
    elbow: -0.4 - 0.3 * swing,
  }
}

// Counts landings, so the sound follows the legs at any speed.
export const footfalls = (pace) => Math.floor(pace / Math.PI + 0.5)

function smooth(start, end, t) {
  const x = Math.max(0, Math.min(1, (t - start) / (end - start)))
  return x * x * (3 - 2 * x)
}

// The beak reaches full extension on the frame the boss releases its bolts.
export function heronStrike(t) {
  const thrust = smooth(-0.19, 0, t)
  return {
    coil: smooth(-tuning.enemies.heron.windup, -0.24, t) * (1 - thrust),
    lunge: thrust * (1 - smooth(0.085, 0.56, t)),
  }
}

// Seconds relative to the damage check. A paused windup also pauses the raised paw.
export function pawSwipe(t) {
  const amount = smooth(-0.6, -0.24, t) * (1 - smooth(0.08, 0.34, t))
  const sweep = smooth(-0.18, 0.09, t)
  const arc = Math.sin(Math.PI * sweep)
  const yaw = 1.16 - 2.02 * sweep
  const radius = 0.48 + 0.18 * arc
  return {
    amount,
    sweep,
    yaw,
    radius,
    lift: 0.84 - 0.56 * sweep,
    trail: smooth(-0.15, -0.035, t) * (1 - smooth(0.07, 0.2, t)),
  }
}
