import { entrances, floor, foes, points, slide } from './layout.js'
import { round, stage } from './round.js'

const title = 'The evening round'
const smooth = t => Math.max(0, Math.min(1, t)) ** 2 * (3 - 2 * Math.max(0, Math.min(1, t)))
// What the quest line says at each stage of the round, and what it points to.
const goals = [
  ['See who’s in at the post office', 'dace'],
  ['First call: the Bittern, third reed from the left', 'dace'],
  ['Get the Bittern to sign for its post', null],
  ['Next call: the snail, wherever it’s got to', 'dace'],
  ['Follow the silver trail to the snail', 'snail'],
  ['Last call: the water’s edge', 'dace'],
  ['See what Mr. Dace wants', 'dace'],
  ['Light the rush at the water’s edge', 'rush'],
  ['Follow Mr. Dace back to the post office', 'dace'],
  ['Read the ledger on the counter', 'ledger'],
  ['Talk to Mr. Dace', 'dace'],
  ['South to the Heronry · East to Lantern Wood', null],
]

export const postmansFord = {
  id: 60,
  kind: 'diorama',
  name: "Postman's Ford",
  title,
  goal: 'Find out what became of the letter',
  objective: ({ flags }) => [title, ...goals[stage(flags)]],
  // Things that aren't there to be used until the round has got to them.
  withheld({ flags }) {
    const at = stage(flags)
    return [at < 7 && 'rush', at !== 4 && 'snail', at < 9 && 'ledger'].filter(Boolean)
  },
  caught: () => 'Something comes up on the old sheet, a little at a time',
  width: 20.5,
  length: 20.5,
  sky: 'reeds',
  // The whole ford, and then the water's edge on its own.
  focus: (x, s) => ({ x: 0.5, s: 7.5 - 7 * smooth((5 - s) / 5.5) }),
  // Its dark stones tip. See round.js.
  exposed: true,
  floor, slide, entrances, points, foes,
  elevation: () => 0,
  routine: round,
  light: { haze: '#bcd6bd', near: 26, far: 60, sun: [-17, 21, -25], target: [0, 0, -8], span: 27, reach: 92 },
}
