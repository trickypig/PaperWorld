// Grey herons that circle over a gap too wide to jump. Her wings hold up whoever is in the air while she
// goes over. Each bird follows a fixed loop over time, as the pikes and boulders do, so that tests can time
// them: along the front over the gap, around, and back along the far side.

// How many seconds her call runs ahead of the lift.
export const ahead = 1
// How far past the gap a loop goes before it turns, and how wide it turns.
const beyond = 5, radius = 3
// The lift comes up, and dies away, over this many metres of her flight.
const ease = 0.8
const clamp = v => Math.max(0, Math.min(1, v))

// A level loop around `mid`, straight for `half` metres either side of it. Returns where a bird is after `d`
// metres, with `turn` the way she faces, from 0 for right, and whether she is on the `front` of it.
export function loop(mid, half, round) {
  const long = 4 * half + 2 * Math.PI * round
  return {
    long,
    at(d) {
      const u = (d % long + long) % long, bend = Math.PI * round
      if (u < 2 * half) return { x: mid - half + u, z: 0, turn: 0, front: true }
      if (u < 2 * half + bend) {
        const a = (u - 2 * half) / round
        return { x: mid + half + round * Math.sin(a), z: round * (Math.cos(a) - 1), turn: a }
      }
      if (u < 4 * half + bend) return { x: mid + half - (u - 2 * half - bend), z: -2 * round, turn: Math.PI }
      const a = (u - 4 * half - bend) / round
      return { x: mid - half - round * Math.sin(a), z: -round * (Math.cos(a) + 1), turn: Math.PI + a }
    },
  }
}

// For a level's `winds`. The gap is `from` one x `to` another. She flies at a height of y[0] on the left of it
// and y[1] on the right, at `speed`, and the lift lasts for `linger` seconds after she has gone over.
export function wake({ from, to, y: [low, high], speed, linger, birds = 2, lift = 12 }) {
  const mid = (from + to) / 2, half = (to - from) / 2 + beyond, course = loop(mid, half, radius)
  const at = (t, n) => course.at(t * speed + n * course.long / birds)
  const over = ({ x, front }) => front ? clamp((x - from + ease) / ease) * clamp((to + ease + linger * speed - x) / ease) : 0
  const strength = t => {
    let most = 0
    for (let n = 0; n < birds; n++) most = Math.max(most, over(at(t, n)))
    return most
  }
  return {
    // A jump is caught a little before it leaves the boards behind.
    from: from - 0.8, to: to + 0.8, push: 0, lift, strength, birds,
    every: course.long / birds / speed,
    gap: [from, to],
    // Where bird `n` is.
    bird(t, n) {
      const o = at(t, n)
      return { ...o, y: low + (high - low) * clamp((o.x - from) / (to - from)), over: over(o) }
    },
    // Whether one is about to come over, even if the last has only just gone.
    due(t) {
      for (let n = 0; n < birds; n++) if (!over(at(t, n)) && over(at(t + ahead, n))) return true
      return false
    },
  }
}
