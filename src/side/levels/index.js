import { difficultyOf } from '../../difficulty.js'
import { river } from './river/level.js'
import { sentinel } from './sentinel/level.js'
import { loft } from './sackLoft/level.js'
import { works } from './gearworks/level.js'
import { crane } from './highCrane/level.js'
import { steps } from './slateSteps/level.js'
import { ridge } from './brokenRidge/level.js'
import { walk } from './stiltWalk/level.js'
import { longBough, rimefall } from './snowbell/level.js'
import { hangingGlacier } from './glacier/level.js'
import { boards } from './highBoards/level.js'
import { sheets } from './blottingBeds/level.js'

// Every side-scrolling area, by the name its `sideView` gives in zones.js. To add one, make a
// folder here with level.js and scenery.js, then list it here and in scenery.js beside this file.
// Its practice link is `?practice=` and its name. Distances are in metres and times in seconds.
//
//   bell               { x, y } of the bell to strike. The zone's length must match its x,
//                      unless the level has an `end`. Optional `built` if scenery.js draws something else
//                      to strike there, with the `sound` it makes.
//   ledges             { x, y, width, checkpoint, depth } from left to right. x is the middle and y the
//                      top. The knight starts at 0 on the first. A checkpoint gets a lantern.
//                      The knight stands back by `depth` on one that is behind the path.
//                      One with a `buffer` stops a walk or roll at its left end. Jump to leave.
//                      The rock below a `solid` one can't be walked or jumped into from the side.
//                      One with a `bounce` is a drum, and throws the knight up at that many m/s.
//   movers             { width, path(time) } for each moving platform. path returns [x, y].
//                      A `powered` one waits at path(0) until the bell is struck, then runs.
//                      A `geared` one waits there until the mill is repaired.
//                      exitBelow is the height it must sink to before its way out opens.
//                      One with a `sink` has an x and y in place of a path. It goes `down` by `depth`
//                      once the knight has stood on it for `after`, and comes back `up` without them.
//                      One with a `rot` has an x and y too. It holds for `hold` seconds, then it is gone for
//                      `mend` seconds.
//                      One with a `soak` has an x and y too, and is a sheet of blotting paper. It's dry or wet as the
//                      tide goes, and while it's wet it's like a `rot`. See sheets.js.
//   tide               optional. Made with tide() in tide.js. Ink that comes up and goes down. Anybody whose boots
//                      are under it has fallen in.
//   kilns              optional. { x, y, lit } of each kiln that a swing lights, and whether it starts lit. The area
//                      lists them all too, since saves number them. A lit one keeps its own sheets dry for good.
//   winds              { from, to, push, lift, strength(time) } for wind that carries a jump.
//                      push is in m/s, lift in m/s² and strength from 0 to 1. A `powered` one waits for the
//                      bell, and its time starts then. Herons over a gap are made with wake() in wakes.js.
//   hooks              { path(time) } for each swinging hook. It shoves a standing knight back, and
//                      passes over a roll. Hang it about 1.3 above the ledge.
//   boulders           optional. Made with stream() in boulders.js. Each follows a fixed path, with its
//                      pebbles a second ahead. A `loader` one stops coming once the bell is struck.
//   leapers            optional. Made with leaper() in leapers.js. Each pike follows a fixed arc, with
//                      bubbles a second ahead, and a swat sends it home until the next.
//   foes               optional. { type, x } of each creature, on the highest ledge there. Their order is
//                      part of the save IDs. The area lists them too. See foes/index.js.
//   settled            optional. How long the powered platforms take to come to rest for good. A
//                      later visit starts from there. `settles` is the sound they make then.
//   adjust             optional. (difficulty) => fields to replace on 'easy', 'normal' or 'hard'. Change
//                      only movers, winds, hooks, boulders and leapers, since saves depend on the ledges and coins.
//   sash               optional. { x, y } where a swing cuts the mill's prize sash.
//   coins              [x, y] of each. Never reorder them, because save keys use the position.
//   bottom             the height at which a fall ends
//   water              optional. The height of the water that the leapers come out of
//   arrivals           x of other places on the last ledge to start from
//   end                x of the far end, if the bell is not there
//   twoWay             can be crossed from either end. A fall returns to the last end or lantern reached.
//   verb, rung         optional. The prompt to strike the bell, and what to say once it is struck.
//   signs              optional. { from, to, text, won } to show in place of the goal while the knight is
//                      there. With `won`, only once the bell is struck, or only until then. With `foe`,
//                      only while the creature at that place in `foes` stands. The text can then
//                      be a function of that creature, to match the attack in progress. With `kiln`,
//                      only until that one is lit.
//   vista              optional. { from, to, ease, wide, rise } to pull the camera back by `wide` and lift
//                      it by `rise` between two places, easing in and out over `ease` metres
//   chest              optional. { x, y } of a chest, which the area lists too
//   safeFalls          falling costs no hearts
//   backdrop           the part of the sky image to show, as shares of its size. `drift` is how
//                      far it slides for each metre walked.
//   wide, follow       optional. How much further back than usual the camera stands, all the way along, and the
//                      share of the knight's height that it climbs by. The default is 0.61.
//   secondLever        optional. { x, y } of another bell that does the same thing
//   directions, hint   help for the journal and the pause menu
export const levels = { river, sentinel, sackLoft: loft, gearworks: works, highCrane: crane, slateSteps: steps, brokenRidge: ridge, stiltWalk: walk, highBoards: boards, blottingBeds: sheets, longBough, rimefall, hangingGlacier }

// The level as played at a difficulty.
export const tuned = (level, difficulty) =>
  level.adjust ? { ...level, ...level.adjust(difficultyOf(difficulty)) } : level
