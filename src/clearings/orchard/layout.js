import { orchardFloor, treasures, trees } from './grove.js'

export const orchard = {
  name: 'Apple Orchard',
  goal: 'North to Cider Gate · East to the pool · South to the marsh',
  width: 19,
  floor: orchardFloor,
  trees: trees.map(({ x, s }) => [x, s]),
  points: [...treasures, ['coin', -5.5, 12], ['coin', -5, 10.5], ['coin', -4.5, 9]],
}
