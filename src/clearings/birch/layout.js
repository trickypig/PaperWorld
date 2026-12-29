// The deck crosses the river at road level. A short landing doubles back below
// the south rail. Leave a gap wider than a roll's longest simulation step.
export const landing = -2.45
export const water = -3.05
export const trees = [
  [-10.8, 12.7], [-7.4, 17.4], [-3.75, 16.9], [-11.6, 2.4], [-8.8, 3.4],
  [5, 15], [6.1, 16.5], [9.5, 13.4], [11.5, 2.3], [7.5, 3.1],
]
// The trail up the bank to Boar Run.
export const uphill = { x: -5.3, s: 18, dx: 0, ds: 1 }
export const cart = { x: -8.25, s: 14.4 }
export const angler = { x: -3.5, s: 13.5 }
export const guard = { type: 'fox', x: 2.5, s: 9 }

export function bank(side, s) {
  const bend = Math.min(1, Math.max(0, (Math.abs(s - 9) - 2.2) / 3))
  return side * (3.65 + bend * (0.63 * Math.sin(s * 0.68 + side) + 0.27 * Math.sin(s * 1.52)))
}

export function elevation(x, s) {
  if (s >= 7) return 0
  if (Math.abs(x) < 2.5 || s <= 3.8) return landing
  return landing * (7 - s) / 3.2
}

export function bridgeFloor(x, s) {
  if (Math.abs(x) > 12.5 || s < -0.5 || s > 18.5) return false
  if (Math.abs(s - 9) <= 1.6) return true
  if (x >= -4.6 && x <= -0.4 && s >= 2.65 && s <= 3.8) return true
  if (x >= -1.65 && x <= -0.4 && s >= 3 && s <= 6.5) return true
  if (s > 3.8 && s < 7.32 && (Math.abs(x + 6.38) < 0.28 || Math.abs(x + 4.06) < 0.28)) return false
  const side = Math.sign(x)
  if (Math.abs(x) < Math.abs(bank(side, s)) + 0.32) return false
  if (Math.abs(x - cart.x) < 1.88 && Math.abs(s - cart.s) < 1.45) return false
  if (Math.hypot(x - angler.x, s - angler.s) < 1) return false
  return trees.every(([u, v]) => Math.hypot(x - u, s - v) > 0.69)
}

export const birch = {
  name: 'Birch Bridge',
  goal: 'East to Lantern Wood · South to the pool · North up the bank',
  focus: { x: 0, s: 8 },
  floor: bridgeFloor,
  elevation,
  guards: [guard],
  // The fox defends the crossing but won't chase the knight down the steps.
  defends: (x, s) => Math.abs(s - 9) <= 2 && Math.abs(x) < 7.25,
  points: [['coin', -1.5, 9], ['coin', 0, 9], ['coin', 1.5, 9], ['chest', -1, 6.5]],
}
