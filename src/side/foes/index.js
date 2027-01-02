import { bittern } from './bittern.js'
import { blot } from './blot.js'
import { shovehog } from './shovehog.js'
import { snowGolem } from './snowGolem.js'
import { slateCrab } from './slateCrab.js'

// How each creature behaves in a side-on level. run.js moves the knight, and handles what every
// creature shares: a body that blocks the way, a back to bounce off, the sword and falling boulders.
// It calls these, where `f` is the creature and `arena` is the set of helpers made in startRun().
//
//   width, height            Half the width of its body, and how high its back is.
//   tick(f, dt, arena)       Move, warn and strike. `arena.within(f)` is whether the knight is on its ledge.
//   reset(f)                 Optional. Clear any lingering attack when the knight returns from a fall.
//   bare(f, way)             Whether a sword from that side, -1 for the left, hurts it.
//   rushes(f)                Optional. While true it runs past the knight instead of blocking the way, and
//                            whoever it meets is hurt as well.
//   begin(f)                 Optional. Called as the level starts, and as the knight gets up after a fall.
//   hidden(f)                Optional. While true nobody can touch it, or be stopped by it.
//   struck(f, arena)         Optional. What a sword does to it, in place of taking a heart.
//
// Creatures are plain objects that keep their own state, so these must not store any.
export const sideFoes = { shovehog, slateCrab, bittern, blot, snowGolem }
