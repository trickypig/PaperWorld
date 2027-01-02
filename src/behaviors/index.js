import { bat } from './bat.js'
import { bellcat } from './bellcat.js'
import { bittern } from './bittern.js'
import { blot } from './blot.js'
import { boar } from './boar.js'
import { cap } from './cap.js'
import { crab } from './crab.js'
import { heron } from './heron.js'
import { jelly } from './jelly.js'
import { king } from './king.js'
import { melee } from './melee.js'
import { moth } from './moth.js'
import { newt } from './newt.js'
import { pebblePelt, rumbleRoll } from './quarry.js'
import { ram } from './ram.js'
import { roc } from './roc.js'
import { shovehog } from './shovehog.js'
import { snowquill } from './snowquill.js'
import { spider } from './spider.js'
import { stag } from './stag.js'
import { swift } from './swift.js'
import { wasps } from './wasps.js'

// How each enemy fights. battle.js runs the shared loop: timers, the pause between attacks,
// the warning countdown and pursuit. It calls these hooks, where `f` is the enemy, `d` is
// its distance from the knight and `arena` is the set of helpers made in startBattle().
//
//   prepare(f, d, dt, arena)  Required unless there is a patrol. Called when the enemy may
//                             attack. Set f.wind to start a warning and return true, or
//                             return false to keep pursuing the knight.
//   strike(f, d, arena)       The warning has run out. Attack and set f.cd.
//   warn(f, d)                Called on each frame of the warning.
//   tick(f, dt)               Advance timers of its own, even while stunned or far away.
//   busy(f, dt, arena)        Carry on with a long move. Return true to skip everything else.
//   patrol(f, dt, arena)      Replaces the shared loop. Return true while in combat.
//   outOfReach(f)             True while the sword cannot hit it.
//   struck(f, arena)          Survived a sword hit. The default is to stagger.
//   defeated(f)               Clean up any move in progress.
//
// `arena.drop(f)` sends an enemy over an edge. It is beaten when it lands. `arena.wound(f, amount)`
// hurts one some other way than the sword, and returns whether it is still standing.
//
// Enemies are plain objects that keep their own state, so hooks must not store any.
export const behaviors = {
  fox: melee,
  stone: melee,
  moth,
  newt,
  bat,
  bellcat,
  spider,
  iceSpider: spider,
  snowquill,
  boar,
  frostRam: boar,
  cap,
  crab,
  swift,
  jelly,
  pebblePelt, rumbleRoll, shovehog, bittern, wasps, blot,
  ram,
  stag,
  heron,
  king,
  roc,
}
