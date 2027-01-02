import { snowLevels } from '../snowbell.js'
import { villageFloor } from '../villageLayout.js'
import { quarryLevels } from '../quarry.js'
import { reedLevels } from '../reedlands.js'
import { passageCenter, passageEnds, passages } from '../passages.js'
import { cider, exits as gateways } from './cider/layout.js'
import { birch, uphill as bank } from './birch/layout.js'
import { orchard } from './orchard/layout.js'
import { pool } from './pool/layout.js'
import { exits as lookouts, oak } from './oak/layout.js'
import { boarRun } from './boar/area.js'
import { exits as trackEnds } from './boar/layout.js'
import { millLevels, millRoutes } from '../mosswater.js'
import { districtLevels } from '../districts.js'
import { post } from './post/area.js'
import { exits as postEnds } from './post/layout.js'
import { foxShrine } from './foxShrine/area.js'
import { laneEnd, lowerBridge, woodTrail } from '../turning.js'
import { exits as gaps, fieldGate } from './orchard/grove.js'

// Save IDs are independent of registration order.
const gate = 20, bridge = 21, apples = 22, pond = 23, hilltop = 24, run = 25, office = 26
export const clearings = new Map([
  [gate, cider], [bridge, birch], [apples, orchard], [pond, pool],
  [hilltop, oak], [run, boarRun], [office, post],
])
for (const level of districtLevels) {
  if (level.kind !== 'diorama' || level.planned) continue
  if (clearings.has(level.id)) throw new Error('Duplicate clearing ID ' + level.id)
  clearings.set(level.id, level)
}
const fields = millLevels.wheatfields.id, yard = millLevels.millYard.id
const village = 0, wood = 1

// Destinations are two units apart. Each regional map crops its part of the grid.
export const positions = new Map([
  // The way down into the pit starts above the Cutting Floor.
  [quarryLevels.quarryRim.id, [7, 1]], [quarryLevels.shadedCut.id, [9, 1]], [quarryLevels.starPit.id, [11, 1]],
  [quarryLevels.slateSteps.id, [5, 1]], [quarryLevels.brokenRidge.id, [3, 3]],
  [quarryLevels.hogbackLedge.id, [5, 3]], [quarryLevels.cuttingFloor.id, [7, 3]], [quarryLevels.highCrane.id, [9, 3]],
  [millLevels.sackLoft.id, [3, 5]], [millLevels.windmillHill.id, [5, 5]], [quarryLevels.oldQuarry.id, [7, 5]],
  [hilltop, [9, 5]], [run, [11, 5]], [office, [13, 5]], [foxShrine.id, [15, 3]],
  [millLevels.grindingFloor.id, [1, 7]],
  [yard, [3, 7]], [fields, [5, 7]], [village, [7, 7]], [gate, [9, 7]], [bridge, [11, 7]], [wood, [13, 7]],
  [apples, [9, 9]], [pond, [11, 9]],
  [millLevels.gearworks.id, [1, 9]], [millLevels.underwheel.id, [3, 9]], [millLevels.millersPond.id, [5, 9]],
  [snowLevels.snowbellHollow.id, [15, 1]], [snowLevels.frostpeak.id, [17, -1]], [snowLevels.highlandVillage.id, [19, -1]],
  [snowLevels.hangingGlacier.id, [21, -1]],
  [snowLevels.longBough.id, [19, 3]], [snowLevels.rimefall.id, [19, 1]],
  [reedLevels.rushlightLanding.id, [7, 11]], [reedLevels.stiltWalk.id, [7, 13]],
  [reedLevels.highBoards.id, [9, 13]], [reedLevels.heronry.id, [11, 13]], [reedLevels.postmansFord.id, [11, 11]],
  // Three rows, so that they fit on a small screen. The Stillwater belongs at [7, 15].
  [reedLevels.longPunt.id, [11, 15]], [reedLevels.blottingBeds.id, [9, 15]],
])

// A crossing pairs two exits. Turn around on arrival to reverse the journey.
// Coordinates are absolute even on curved roads. Face into the new area.
const side = (zone, x, s, dx, ds, distance = 3.5) => ({
  zone, x, s, dx, ds,
  arrival: { x: x - dx * distance, s: s - ds * distance, angle: Math.atan2(-dx, ds) },
})
const east = i => side(i, 12, 9, 1, 0)
const west = i => side(i, -12, 9, -1, 0)
const south = (i, x) => side(i, x, 0, 0, -1)
const north = (i, x) => side(i, x, 18, 0, 1)

const [orchardGate, orchardShore] = gaps
const [villageRoad, bridgeRoad, orchardSteps, hedgeGate] = gateways
const [hillTrail, ridgeTrail] = lookouts, [railGap, oakTrail, trunk] = trackEnds
const [trunkEnd, postTrail] = postEnds
// A way out for the curious. Its hint is fainter.
const quiet = exit => ({ ...exit, quiet: true })
const at = (zone, { x, s, dx, ds, distance, ride }) => {
  const exit = side(zone, x, s, dx, ds, distance)
  return ride ? { ...exit, ride } : exit
}
function millPath(key) {
  const route = millRoutes[key]
  const end = level => at(level.id, level.entrances[key])
  return [key, end(millLevels[route[0]]), end(millLevels[route.at(-1)])]
}
const fromGate = exit => at(gate, exit)
const camp = path => at(quarryLevels.oldQuarry.id, quarryLevels.oldQuarry.entrances[path])
const ledge = path => at(quarryLevels.hogbackLedge.id, quarryLevels.hogbackLedge.entrances[path])
const steps = path => at(quarryLevels.slateSteps.id, quarryLevels.slateSteps.entrances[path])
const crossing = path => at(quarryLevels.brokenRidge.id, quarryLevels.brokenRidge.entrances[path])
const rim = path => at(quarryLevels.quarryRim.id, quarryLevels.quarryRim.entrances[path])
const cut = path => at(quarryLevels.shadedCut.id, quarryLevels.shadedCut.entrances[path])
const pit = path => at(quarryLevels.starPit.id, quarryLevels.starPit.entrances[path])
const marsh = (key, path) => at(reedLevels[key].id, reedLevels[key].entrances[path])
function snowPath(path, from, to) {
  return [path, at(from.id, from.entrances[path]), at(to.id, to.entrances[path])]
}
const shelf = millLevels.quarryShelf
const spurX = passageCenter(shelf.length, shelf.spur) + 3.5
const mile = reedLevels.soddenMile
export const paths = [
  ['market', side(village, 13, 3.4, 1, 0), fromGate(villageRoad)],
  ['cartRoad', fromGate(bridgeRoad), west(bridge)],
  ['hedge', fromGate(orchardSteps), side(apples, orchardGate.x, orchardGate.s, 0, 1)],
  ['riverbank', south(bridge, -5), north(pond, -5)],
  ['orchardLane', side(apples, orchardShore.x, orchardShore.s, 1, 0), west(pond)],
  ['lanterns', east(bridge), at(wood, laneEnd)],
  ['flatStones', east(pond), { ...side(wood, 0, 0.8, 0, -1, 2.2), half: 4.3 }],
  ['hillRoad', fromGate(hedgeGate), at(hilltop, hillTrail)],
  ['riverRoad', at(bridge, bank), at(run, railGap)],
  ['ridge', at(hilltop, ridgeTrail), at(run, oakTrail)],
  ['westBridge', side(village, -17, 3.4, -1, 0, 4), side(fields, 15, 9, 1, 0)],
  ['flourRoad', side(fields, -15, 9, -1, 0), side(yard, 15, 5, 1, 0)],
  millPath('hillPasture'), millPath('quarryShelf'), millPath('loftStairs'),
  millPath('loadingDock'), millPath('hoist'), millPath('millChute'), millPath('maintenanceTunnel'),
  millPath('willowLane'), millPath('spillway'), millPath('paddleLanding'), millPath('waterside'),
  ['marketClimb', side(village, 0, 16, 0, 1), camp('marketClimb')],
  ['boulderRun', camp('boulderRun'), at(quarryLevels.cuttingFloor.id, quarryLevels.cuttingFloor.entrances.boulderRun)],
  ['craneSteps', camp('craneSteps'), at(quarryLevels.highCrane.id, quarryLevels.highCrane.entrances.craneSteps)],
  ['shrineTrail', at(quarryLevels.highCrane.id, quarryLevels.highCrane.entrances.shrineTrail), at(foxShrine.id, foxShrine.entrances.shrineTrail)],
  ['fireflyPath', at(foxShrine.id, foxShrine.entrances.fireflyPath), quiet(at(wood, woodTrail))],
  snowPath('mapleAscent', foxShrine, snowLevels.snowbellHollow),
  snowPath('snowbellPass', snowLevels.snowbellHollow, snowLevels.frostpeak),
  snowPath('boughSteps', foxShrine, snowLevels.longBough),
  snowPath('hushwood', snowLevels.longBough, snowLevels.rimefall),
  snowPath('iceSteps', snowLevels.rimefall, snowLevels.frostpeak),
  snowPath('whiteRoad', snowLevels.frostpeak, snowLevels.highlandVillage),
  snowPath('glacierSteps', snowLevels.highlandVillage, snowLevels.hangingGlacier),
  ['ridgeClimb', camp('ridgeClimb'), ledge('ridgeClimb')],
  ['slateStair', ledge('slateStair'), steps('slateStair')],
  ['ridgeTop', steps('ridgeTop'), crossing('ridgeTop')],
  ['oreSlide', camp('oreSlide'), crossing('oreSlide')],
  ['pitDescent', at(quarryLevels.cuttingFloor.id, quarryLevels.cuttingFloor.entrances.pitDescent), rim('pitDescent')],
  ['lowerCut', rim('lowerCut'), cut('lowerCut')],
  ['deepShaft', cut('deepShaft'), pit('deepShaft')],
  ['grottoMouth', pit('grottoMouth'), side(12, 0, 0, 0, -1, 2.8)],
  ['quarrySpur', side(shelf.id, spurX, shelf.spur, 1, 0, 3), camp('quarrySpur')],
  ['southSteps', side(village, 0.3, -2.65, 0, -1), marsh('rushlightLanding', 'southSteps')],
  ['stiltWalk', marsh('rushlightLanding', 'stiltWalk'), marsh('stiltWalk', 'stiltWalk')],
  ['soddenMile', marsh('rushlightLanding', 'soddenMile'), marsh('postmansFord', 'soddenMile')],
  ['fieldGate', side(mile.id, passageCenter(mile.length, mile.spur, mile.waves) - 3.5, mile.spur, -1, 0, 3), side(apples, fieldGate.x, fieldGate.s + 0.6, 0, -1, 2.3)],
  ['highStair', marsh('stiltWalk', 'highStair'), marsh('highBoards', 'highStair')],
  ['nestStair', marsh('highBoards', 'nestStair'), marsh('heronry', 'nestStair')],
  ['nestPath', marsh('postmansFord', 'nestPath'), marsh('heronry', 'nestPath')],
  ['lowerBridge', marsh('postmansFord', 'lowerBridge'), at(wood, lowerBridge)],
  ['inkChannel', marsh('heronry', 'inkChannel'), marsh('longPunt', 'inkChannel')],
  ['blottingBank', marsh('longPunt', 'blottingBank'), marsh('blottingBeds', 'blottingBank')],
  ['fallenTrunk', at(run, trunk), at(office, trunkEnd)],
  ['postRoad', quiet(side(wood, -3.5, 30, -1, 0)), at(office, postTrail)],
]

export function mapLinks(p) {
  const links = paths.filter(([key, a, b]) => {
    if (key === 'grottoMouth') return p.paths[key]
    if (!positions.has(a.zone) || !positions.has(b.zone)) return false
    // Show the Grinding Floor's doors between known places, even if met by another route.
    return p.paths[key] || (millLevels.grindingFloor.entrances[key] && p.marks[a.zone] && p.marks[b.zone])
  })
  // The spillway is one line on the local map. The campaign keeps its own river button.
  if (p.paths.spillway && p.paths.paddleLanding)
    links.push(['spillway', { zone: millLevels.millersPond.id }, { zone: millLevels.underwheel.id }])
  // The spur joins the shelf partway along, so draw it from the hill.
  if (p.paths.quarrySpur)
    links.push(['quarrySpur', { zone: millLevels.windmillHill.id }, { zone: quarryLevels.oldQuarry.id }])
  // So does the lane from the orchard, which joins the post road.
  if (p.paths.fieldGate)
    links.push(['fieldGate', { zone: reedLevels.rushlightLanding.id }, { zone: apples }])
  return links
}

const byZone = new Map()
for (const [path, a, b] of paths) {
  for (const [from, to] of [[a, b], [b, a]]) {
    if (!byZone.has(from.zone)) byZone.set(from.zone, [])
    byZone.get(from.zone).push({ ...from, path, to: to.zone, type: 'path', id: from.zone + 'path-' + path })
  }
}
// The road walked along a path, if it has one. Otherwise its two exits lead straight to each other.
export function passageOn(path) {
  return passages.find(o => o.path === path)?.id ?? null
}
// The places at both ends of a passage.
export function endsOf(passage) {
  const [, a, b] = paths.find(([path]) => path === passage.path)
  return [a.zone, b.zone]
}

// `origin` is the place the knight came from. Only a passage needs it.
export function exits(i, origin) {
  const passage = passages.find(o => o.id === i)
  if (!passage) return byZone.get(i) ?? []
  const [, first, last] = paths.find(([key]) => key === passage.path)
  const reverse = origin === last.zone
  const [back, onward] = reverse ? [last, first] : [first, last]
  const ends = passageEnds(passage, back.zone, onward.zone)
  // Side exits follow the same half-turn as the road and its scenery.
  for (const exit of byZone.get(i) ?? []) {
    const flip = o => ({ x: -o.x, s: passage.length - o.s })
    ends.push(reverse ? {
      ...exit, ...flip(exit), dx: -exit.dx, ds: -exit.ds,
      arrival: { ...flip(exit.arrival), angle: exit.arrival.angle + Math.PI },
    } : exit)
  }
  return ends
}

// Whether the knight stands in a way out and faces it. `angle` is the way they face.
// They arrive a little further in, and can turn straight back from there.
const reach = 2.4, justInside = 1.2
export function leaving(p, o, angle) {
  if (Math.sin(angle) * o.dx - Math.cos(angle) * o.ds < 0.6) return false
  if (p.entrance === o.path && Math.hypot(p.x - o.arrival?.x, p.s - o.arrival?.s) < justInside) return true
  const x = o.x - p.x, s = o.s - p.s
  return Math.abs(x * o.dx + s * o.ds) < reach && Math.abs(x * o.ds - s * o.dx) < (o.half ?? 2.2)
}

export function walkable(i, x, s) {
  if (i === village) return villageFloor(x, s)
  const area = clearings.get(i)
  if (!area) return false
  // A finished diorama brings its own boundaries.
  if (area.floor) return area.floor(x, s)
  if (Math.abs(x) > 12.5 || s < -0.5 || s > 18.5) return false
  if (area.trees.some(([tx, ts]) => Math.hypot(x - tx, s - ts) < 0.82)) return false
  return !area.blocked?.(x, s)
}
