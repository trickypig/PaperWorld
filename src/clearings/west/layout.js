// Positive s runs uphill. The irrigation ditch and millrace can only be crossed on their decks.
export const ditch = { s: 4, half: 0.9, crossing: 3, span: 1.2 }
export const race = { s: 9, half: 1.7, crossing: 6, span: 1.65 }
export const lane = x => 9 + 0.9 * Math.sin(x * Math.PI / 15)
export const plank = -11.5
export const pond = { x: -1, s: 0.7, width: 4.6, depth: 2.15 }
export const pondDistance = (x, s) => Math.hypot((x - pond.x) / pond.width, (s - pond.s) / pond.depth)
const onDeck = (x, channel) => Math.abs(x - channel.crossing) < channel.span - 0.18 ||
  (channel === race && Math.abs(x - plank) < 0.63)
export const besideWater = (s, channel) => Math.abs(s - channel.s) > channel.half + 0.22

function ground(channel, obstacles) {
  return (x, s) => Math.abs(x) <= 15.4 && s >= 0.3 && s <= 17.7 &&
    (besideWater(s, channel) || onDeck(x, channel)) &&
    (channel !== race || pondDistance(x, s) > 1.09) &&
    !obstacles.some(([a, b, w, d]) => Math.abs(x - a) < w && Math.abs(s - b) < d)
}

export const wheatfields = {
  name: 'Wheatfields',
  title: 'The western road',
  goal: 'West to the mill · East to the village',
  width: 16,
  focus: { x: 0, s: 9 },
  floor: ground(ditch, [
    [6, 17, 3, 3], [-5, 12, 0.55, 0.5], [-10, 6, 1.45, 0.88],
    [9, 6.7, 1.5, 0.95], [-8, 15, 1.5, 1.1],
  ]),
  points: [['coin', 3, 6.2], ['coin', 3, 4], ['coin', 3, 1.8], ['chest', -11, 1.8]],
}

export const millYard = {
  name: 'Mill Yard',
  title: 'Mosswater Mill',
  goal: 'Find the miller by the loading dock',
  width: 16,
  focus: { x: 1, s: 9 },
  floor: ground(race, [
    [-3, 16, 6.4, 5.2], [12, 17, 2.7, 3.5],
    [-9, 5, 1.6, 0.9], [11, 2, 1.4, 0.85],
  ]),
  points: [['miller', 4.2, 13], ['coin', 6, 11.5], ['coin', 6, 9], ['coin', 6, 6.5], ['chest', -12, 14]],
}
