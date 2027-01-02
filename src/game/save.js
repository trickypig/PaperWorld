import { snowLevels } from '../snowbell.js'
import { foxShrine } from '../clearings/foxShrine/area.js'
import { fireflyPath, shrineTrail } from '../passages/shrine/area.js'
import { exits } from '../clearings/layout.js'
import { quarryLevels } from '../quarry.js'
import { reedLevels } from '../reedlands.js'
import { difficultyOf } from '../difficulty.js'
import { arrive, crossPath, checkpoint, zones, foes, bossFlag, center, initial, maxHP } from '../story.js'

const storage = 'paperworld-1'
const params = new URLSearchParams(globalThis.location?.search)
const mode = params.get('practice')
export const practice = mode === 'geode-king'
// The side-scrolling area being practiced, if any. `mill` is the river's older link.
const side = zones.findIndex(z => z.sideView && z.sideView === (mode === 'mill' ? 'river' : mode))
// The mountain crossings have live exits even in the regional preview.
export const sidePractice = side >= 0 && !Object.hasOwn(snowLevels, mode)
export const shrineStarts = { foxShrine, shrineTrail, fireflyPath, ...snowLevels }
export const shrinePractice = Object.hasOwn(shrineStarts, mode)
// Standalone visits never write to the campaign save.
export const floorPractice = mode === 'cuttingFloor'
export const quarryPractice = floorPractice || ['oldQuarry', 'starPit', 'hogbackLedge', 'rushlightLanding', 'heronry', 'soddenMile', 'postmansFord', 'longPunt'].includes(mode)
// The way each one is entered. The Star Pit picks its own by depth.
const doors = { oldQuarry: 'marketClimb', cuttingFloor: 'boulderRun', hogbackLedge: 'ridgeClimb', rushlightLanding: 'southSteps', heronry: 'nestStair', postmansFord: 'soddenMile', longPunt: 'inkChannel' }

function practiceKnight() {
  const zone = zones.findIndex(z => z.boss === 'king')
  const enemies = foes(zone)
  // Start just outside pursuit range so the player can get ready.
  const s = enemies.find(f => f.type === 'king').s - 13.5
  const knight = {
    ...initial(), zone, s, check: s, x: center(zone, s), hearts: 3, damage: 5,
    flags: { [bossFlag('heron')]: true }, marks: { [zone]: true },
    cleared: Object.fromEntries(enemies.filter(f => f.type !== 'king').map(f => [f.id, true])),
  }
  knight.hp = maxHP(knight)
  return knight
}

// The first western build placed Wheatfields and Mill Yard after three roads.
// Main used 29 and 30 for passages, which never receive discovery marks.
function migrateWesternRoad(p) {
  if (!p.paths?.westBridge || !p.marks?.[29] || p.marks[27]) return
  for (const [old, current] of [[29, 27], [30, 28]]) {
    if (!p.marks[old]) continue
    p.marks[current] = true
    delete p.marks[old]
    if (p.origin === old) p.origin = current
    if (p.origin === null && p.zone === old) p.zone = current
    for (const item of ['chest', 'coin0', 'coin1', 'coin2']) {
      if (!p.flags[old + item]) continue
      p.flags[current + item] = true
      delete p.flags[old + item]
    }
  }
}

// Check a parsed save and bring it up to date. Returns null if it can't be played.
export function restore(save) {
  if (
    !save ||
    !zones[save.origin ?? save.zone] ||
    zones[save.origin ?? save.zone].planned ||
    !save.flags ||
    !(save.hp > 0) ||
    !Number.isFinite(save.x) ||
    !Number.isFinite(save.s)
  )
    return null
  // Positions on the old village road can land inside a shop or in the river.
  if (save.zone === 0 && !save.villageLayout) {
    save.x = 0
    save.s = save.s >= 63 ? zones[save.zone].length - 3 : 0
    save.check = 0
  }
  if (save.zone === 0 && save.s > 16.5) save.s = 15
  // Older saves recorded the first ember collected under one shared key.
  if (save.flags['9ember']) {
    save.flags['9ember0'] = true
    delete save.flags['9ember']
  }
  // Saves from before difficulty levels keep the balance they were played with.
  const p = { ...initial(), difficulty: 'easy', ...save }
  // Older saves only listed who was beaten.
  p.wins = save.wins ?? Object.keys(p.cleared).length
  migrateWesternRoad(p)
  // The old single pit keeps its save ID and now returns via the Shaded Cut.
  if (p.zone === quarryLevels.starPit.id && p.entrance === 'pitDescent') p.entrance = 'deepShaft'
  // Leaving the game partway along a passage returns the knight to the exit that led to it.
  if (p.origin !== null) arrive(p, ...checkpoint(p))
  // Return to the entrance if the terrain changed or the encounter reset.
  const area = zones[p.zone].clearing
  if (area?.restart?.(p) || (area?.floor && !area.floor(p.x, p.s))) arrive(p, p.zone, p.check, p.entrance)
  // Saves from when levels added hearts can hold more than the knight now has. Their `xp` is
  // unused, but kept so that a later kind of progress can convert it.
  p.hp = Math.min(p.hp, maxHP(p))
  return p
}

export function load() {
  if (sidePractice) return { ...initial(), zone: side, unlocked: side, difficulty: difficultyOf(params.get('difficulty')) }
  if (shrinePractice) {
    const p = initial(), start = shrineStarts[mode]
    p.difficulty = difficultyOf(params.get('difficulty'))
    const departure = {
      shrineTrail: quarryLevels.highCrane, fireflyPath: foxShrine, mapleAscent: foxShrine,
      snowbellPass: snowLevels.snowbellHollow, hushwood: snowLevels.longBough, whiteRoad: snowLevels.frostpeak,
    }
    const from = departure[mode] ?? start
    arrive(p, from.id, 0, start.path ?? (start === foxShrine ? 'fireflyPath' : Object.keys(start.entrances)[0]))
    if (start.path) crossPath(p, exits(p.zone).find(o => o.path === start.path))
    return p
  }
  if (quarryPractice) {
    const p = initial()
    p.difficulty = difficultyOf(params.get('difficulty'))
    if (mode === 'starPit') {
      p.flags.foremanResting = true
      p.flags[bossFlag('heron')] = true
      const level = params.get('depth') === '3' ? quarryLevels.starPit :
        params.get('depth') === '2' ? quarryLevels.shadedCut : quarryLevels.quarryRim
      arrive(p, level.id, 0, Object.keys(level.entrances)[0])
    } else if (mode === 'soddenMile') {
      // A road is walked from the place it sets out from.
      arrive(p, reedLevels.rushlightLanding.id, 0, mode)
      crossPath(p, exits(p.zone).find(o => o.path === mode))
    } else arrive(p, (quarryLevels[mode] ?? reedLevels[mode]).id, 0, doors[mode])
    // Whoever came this way has let the rolled walkway out and rung the fish bell already.
    if (mode === 'heronry') p.flags['58bell'] = p.flags['65bell'] = true
    return p
  }
  if (practice) return practiceKnight()
  try {
    return restore(JSON.parse(localStorage.getItem(storage))) ?? initial()
  } catch {
    /* A malformed save can be replaced by starting in the village. */
    return initial()
  }
}

// Returns false if the browser refuses to store the save. Practice never writes one.
export function store(p) {
  if (practice || sidePractice || quarryPractice || shrinePractice) return true
  try {
    localStorage.setItem(storage, JSON.stringify(p))
    return true
  } catch {
    return false
  }
}
