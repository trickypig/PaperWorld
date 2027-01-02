import { bat } from './bat.js'
import { bellcat } from './bellcat.js'
import { bittern } from './bittern.js'
import { blot } from './blot.js'
import { boar } from './boar.js'
import { cap } from './cap.js'
import { crab } from './crab.js'
import { fox } from './fox.js'
import { frostRam } from './frostRam.js'
import { heron } from './heron.js'
import { jelly } from './jelly.js'
import { king } from './king.js'
import { moth } from './moth.js'
import { newt } from './newt.js'
import { pebblePelt, rumbleRoll } from './quarry.js'
import { ram } from './ram.js'
import { roc } from './roc.js'
import { shovehog } from './shovehog.js'
import { slateCrab } from './slateCrab.js'
import { snowGolem } from './snowGolem.js'
import { snowquill } from './snowquill.js'
import { iceSpider, spider } from './spider.js'
import { stag } from './stag.js'
import { stone } from './stone.js'
import { swift } from './swift.js'
import { wasps } from './wasps.js'
import { Cut, group, shadow } from '../paper.js'
import { warnings } from './shared.js'

// How each enemy looks and moves. view.js draws them all with these fields, where `f` is the
// enemy and `p` is the knight. Only `build` is required.
//
//   build(root, shape, m)         Cut the paper body into `m`, or add moving parts to `shape` or
//                                 `root`. Return (f, dt, t, reduce) => {} to animate a frame.
//                                 `reduce` is true when the player prefers less motion.
//   scale, shadow                 Size of the model and of its shadow.
//   warning                       Drawn on the ground before an attack: 'circle' (the default),
//                                 'lane' or 'none'.
//   placeWarning(f, mesh, zone)   Move the warning away from the enemy's feet. Return whether to
//                                 show it. The default shows it for the whole warning time.
//   face(f, p)                    The angle to turn to. The default is toward the knight.
//   effects(parent)               Add extra scenery, such as lightning. Return
//                                 (f, { active, camera, reduce }) => {} to draw it each frame.
//   lingers(f)                    Keep drawing it behind the knight while this is true.
//   barHeight(f)                  Height of the health bar.
//   tall                          Tilt the camera so its head stays below the boss bar.
export const looks = {
  fox,
  stone,
  moth,
  newt,
  bat,
  bellcat,
  spider,
  iceSpider,
  snowquill,
  snowGolem,
  boar,
  frostRam,
  cap,
  crab,
  swift,
  jelly,
  pebblePelt, rumbleRoll, shovehog, slateCrab, bittern, wasps, blot,
  ram,
  stag,
  heron,
  king,
  roc,
}

export function makeEnemy(parent, type, range) {
  const look = looks[type]
  const root = group(parent),
    shape = group(root),
    m = new Cut()
  const walk = look.build(root, shape, m)
  m.mesh(shape)
  root.scale.setScalar(look.scale ?? 1)
  const shadePatch = shadow(root, 0, 0, look.shadow ?? 1.6)
  const ring = warnings[look.warning ?? 'circle'](parent, range)
  return { look, root, shape, shadePatch, walk, ring, drawEffects: look.effects?.(parent) }
}
