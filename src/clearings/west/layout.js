// Positive s runs uphill. The irrigation ditch and millrace can only be crossed on their decks.
export const ditch = { s: 4, half: 0.9, crossing: 3, span: 1.2 }
export const race = { s: 9, half: 1.7, crossing: 6, span: 1.65 }
export const lane = x => 9 + 0.9 * Math.sin(x * Math.PI / 15)
// A side track leaves the lane for the windmill, passing to its right.
export const hillTrack = s => 0.5 + 0.05 * Math.max(0, s - 17)
export const plank = -11.5
export const pond = { x: -1, s: 0.7, width: 4.6, depth: 2.15 }
export const pondDistance = (x, s) => Math.hypot((x - pond.x) / pond.width, (s - pond.s) / pond.depth)
const onDeck = (x, channel) => Math.abs(x - channel.crossing) < channel.span - 0.18 ||
  (channel === race && Math.abs(x - plank) < 0.63)
export const besideWater = (s, channel) => Math.abs(s - channel.s) > channel.half + 0.22

export function ground(channel, obstacles) {
  return (x, s) => Math.abs(x) <= 15.4 && s >= 0.3 && s <= 17.7 &&
    (besideWater(s, channel) || onDeck(x, channel)) &&
    (channel !== race || pondDistance(x, s) > 1.09) &&
    !obstacles.some(([a, b, w, d]) => Math.abs(x - a) < w && Math.abs(s - b) < d)
}
// The ducks swim a figure eight, one behind another, keeping to the water below the fountain.
export const duckGap = 0.5
export const swim = u => ({
  x: pond.x + 3.1 * Math.sin(u),
  s: pond.s - 0.3 + 0.8 * Math.sin(2 * u),
  angle: Math.atan2(1.6 * Math.cos(2 * u), 3.1 * Math.cos(u)),
})
