import { ditch } from '../west/layout.js'

// The miller's apologies, folded from flour bills. They hint at the trouble without explaining it.
export const letters = [
  'I only meant to celebrate. I’m so sorry about the wind.',
  'To the baker. Your prize is quite safe. It is also very, very stuck.',
  'It was only supposed to hang from the window. It had other ideas.',
  'Have you noticed how quiet it is? That’s my fault.',
  'Sorry about the bread. There would be flour, if only something would turn.',
  'I pulled. It pulled back. It is stronger than I am, and a good deal redder.',
  'The gold stitches still say FIRST. I can’t see the rest of it any more.',
  'One good snip would do it. I can’t reach, and I’m too ashamed to ask.',
  'It goes in at the top, twice around the middle and down to where the crabs live. Don’t ask me how.',
  'The ducks have forgiven me. I hope that you will too.',
  'A whole river pushing, and it can’t budge one ribbon.',
  'If this reaches the village, tell the baker that the pie was worth it.',
]

const lap = 48, count = 3
// Where the boats are after `time` seconds, leaving out any under the footbridge. `pass` counts a
// boat's trips down the ditch, since each one is a new boat.
export function afloat(time) {
  return Array.from({ length: count }, (_, n) => {
    const sailed = time * 0.93 + n * 16 + 2
    return { type: 'boat', n, pass: Math.floor(sailed / lap), x: sailed % lap - 24, s: ditch.s - 0.2 * Math.sin(time + n) }
  }).filter(o => Math.abs(o.x - ditch.crossing) > 0.99)
}

// The letter in a boat. A new boat holds one the knight hasn't read, until they have read them all.
export function open(p, hero, { n, pass }, random = Math.random) {
  const boat = n + '-' + pass, opened = hero.opened ??= {}
  if (opened[boat] === undefined) {
    const all = letters.map((_, i) => i), unread = all.filter(i => !p.flags['apology' + i])
    const pool = unread.length ? unread : all
    opened[boat] = pool[Math.floor(random() * pool.length)]
    p.flags['apology' + opened[boat]] = true
  }
  return letters[opened[boat]]
}
