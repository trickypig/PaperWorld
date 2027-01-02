import { round } from './round.js'

// Everything across the road is measured from the middle of it, and `s` from the landing end.
const nest = (x, s, rush) => ['wasps', x, s, { rush }]

// What Mr. Dace has painted on his milestones, from the landing to the Ford.
export const milestones = [
  '“Lantern Wood by the post road, one mile. Mind the puddle. — D., Post.”',
  '“Three quarters. No letter has ever been lost on this road. Several have been damp. — D.”',
  '“Half. It is NOT a puddle. I have written to the Crown about the puddle. I have written to the Crown about the Crown. — D.”',
  '“A quarter. The wasps don’t mind a person who walks. I have been walking for forty years. — D.”',
  '“You can see the Ford from here. I do this twice a day. Well done. — D.”',
]

export const soddenMile = {
  id: 59,
  kind: 'road',
  path: 'soddenMile',
  name: 'The Sodden Mile',
  title: 'Mind the puddle',
  goal: 'Follow the post road through the marsh',
  length: 112,
  width: 4.3,
  waves: 2,
  sky: 'reeds',
  // Darker than the sky's own, so what's far off sinks into the painted water instead of standing out white.
  fog: '#98c0ab',
  // The gate up into the Apple Orchard.
  spur: 58,
  surfaces: ['cart', 'trail'],
  // [from, to, depth]. Where the road goes under. Nobody can wade fast enough to bother a wasp.
  dips: [[19, 38, 0.62], [67, 88, 0.62]],
  water: -0.2,
  scenery: 'sodden',
  // The first nest hangs over water, the second over dry road with a rush before it. Then water with somebody else
  // standing in it, and the last one guards the chest. Their order is part of the save IDs.
  foes: [
    nest(2.6, 29), nest(-2.6, 48, '59rush0'), ['bittern', -2.4, 75, {}], nest(2.6, 82), nest(-2.6, 99, '59rush1'),
  ],
  // Saves number these in order.
  points: [
    ['rush', 3.2, 41], ['rush', 3.2, 92.3],
    ['milestone', -3.2, 11], ['milestone', -3.2, 40.2], ['milestone', 3.2, 62], ['milestone', -3.2, 90.5], ['milestone', -3.2, 107],
    ['chest', 2.5, 105],
  ],
  // What's said when a rush catches.
  caught: () => 'The smoke goes up into the nest, and the humming drops an octave',
  // Said at the far end, where there's a hurdle across the road until Postman's Ford is built.
  shut: 'The way to the Ford isn’t open yet',
  routine: o => round(o, soddenMile),
  houses: [], trees: [], lamps: [], fence: [],
}
