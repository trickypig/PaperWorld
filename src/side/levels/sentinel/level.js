// The guardian breathes in and out once every `cycle` seconds. His chest swells for the first
// half, then sinks as he snores.
const cycle = 4.8
export const swell = time => (1 - Math.cos(time / cycle * Math.PI * 2)) / 2
export function snore(time) {
  const out = (time / cycle % 1 - 0.5) * 2
  return out > 0 ? Math.min(1, 1.7 * Math.sin(out * Math.PI)) : 0
}

const bell = { x: 75, y: 4.2 }
// `part` picks the piece of the guardian that scenery.js builds under each ledge.
export const ledges = [
  { part: 'hill', x: -2, y: 0, width: 11 },
  { part: 'finger', x: 6.2, y: 0.4, width: 1.8 },
  { part: 'finger', x: 9.3, y: 1.2, width: 1.7 },
  { part: 'finger', x: 12.4, y: 1.7, width: 1.7 },
  { part: 'finger', x: 15.4, y: 1.2, width: 1.7 },
  { part: 'hand', x: 20.2, y: 2, width: 5, checkpoint: true },
  { part: 'shoulder', x: 39, y: 5.9, width: 4.6, checkpoint: true },
  { part: 'helm', x: 44.2, y: 7.2, width: 3.2 },
  { part: 'hilt', x: 57, y: 6.2, width: 5.2 },
  { part: 'guard', x: 69.1, y: 5.2, width: 2.6 },
  { part: 'hill', x: 75.5, y: bell.y, width: 8 },
]
// Breath reaches each plate a moment after the one before it.
export const plates = [[25.9, 2.1], [29.9, 2.6], [33.9, 3.1]].map(([x, y], i) => ({
  width: 2.7,
  path: time => [x, y + 1.9 * swell(time - i * 0.4)],
}))
export const wind = { from: 45.6, to: 68, push: 4.5, lift: 6, strength: snore }

export const sentinel = {
  bell,
  ledges,
  movers: plates,
  winds: [wind],
  bottom: -3,
  coins: [
    [4.4, 2.3], [7.75, 2.9], [10.85, 3.5], [13.9, 3.6], [16.6, 3.2],
    [24, 4.6], [27.9, 5.4], [31.9, 5.9], [35.9, 7.2], [42, 8.6],
    [48.5, 9.4], [50.2, 9.7], [51.9, 9.6], [62.5, 8.5], [64.2, 8.7], [65.9, 8.3], [72, 6.6],
  ],
  backdrop: { width: 0.4, height: 0.5, left: 0.05, top: 0.1, drift: 0.0005 },
  directions: 'Head right. Jump from his armor as each breath lifts it. Leap from the helm as a snore blows and it will carry you over. Falling costs a heart. The lanterns mark your checkpoints.',
  hint: 'Jump from the armor plates as a breath lifts them. Leap from the helm as a snore blows. Falling costs a heart and returns you to the last lantern.',
}
