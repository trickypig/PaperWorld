import { tuning } from './tuning.js'
import { endsOf, exits, passageOn, walkable } from './clearings/layout.js'
import { passageCenter, rise, slope } from './passages.js'
import { regions, zones } from './zones.js'
import { onSpillway } from './side/levels/river/area.js'

export { regions, zones }

// The main road is the story from the village to Crown Hall. Side trails and regions branch off it.
export function onMainRoad(i) {
  const z = zones[i]
  return z.from === undefined && !z.region && !z.clearing && !z.passage && !z.planned && !z.offRoad
}
export const entrance = (region) => zones.findIndex((z) => z.region === region && z.stage === 1)
// The save flag for a boss, such as `8heron`.
export const bossFlag = (boss) => zones.findIndex((z) => z.boss === boss) + boss
export const beaten = (p, boss) => !!p.flags[bossFlag(boss)]
// w and d are half-extents. Each diagonal cuts one unit off the corner.
export const aboveHole = (z, x, s, margin = 0) => z.holes?.some(h => {
  const dx = h.w + margin - Math.abs(x - h.x)
  const ds = h.d + margin - Math.abs(s - h.s)
  return dx > 0 && ds > 0 && dx + ds > 1
}) ?? false
export const destination = (i) => zones[i].exit ?? i + 1
// Save keys use permanent area IDs. Follow the exits for map order and unlocks.
export const mainRoad = [0]
while (!zones[mainRoad.at(-1)].end) {
  const next = destination(mainRoad.at(-1))
  if (!onMainRoad(next) || mainRoad.includes(next)) throw new Error('Invalid main road exit: ' + next)
  mainRoad.push(next)
}
const mappable = i => !zones[i].passage && !zones[i].planned
export const mapOrder = [...mainRoad, ...zones.map((_, i) => i).filter(i => !onMainRoad(i) && mappable(i))]
export const secrets = zones.filter((z) => z.from !== undefined)
export const relics = (p) => secrets.filter((z) => p.flags[z.relic])
export function accessible(p, i) {
  if (!mappable(i)) return false
  const { region, stage } = zones[i]
  if (region) return beaten(p, regions[region].after) && (stage === 1 || !!p.marks[i])
  return onMainRoad(i) ? mainRoad.indexOf(p.unlocked) >= mainRoad.indexOf(i) : !!p.marks[i]
}
export function discover(p, i) {
  if (!mappable(i)) return
  if (!onMainRoad(i)) p.marks[i] = true
  else if (!accessible(p, i)) p.unlocked = i
}

// Position and discovery are shared by walking, map travel and checkpoint returns.
// Only the latter two restore supplies, in game/journey.js.
export function arrive(p, i, s = 0, entrance = null) {
  if (zones[i].planned) throw new Error('Cannot enter a planned level: ' + zones[i].name)
  if (!zones[i].passage) {
    p.origin = null
    delete p.joined
    delete p.branchOrigin
  }
  else if (entrance && entrance !== zones[i].passage.path) {
    // Returning from a spur (including a reload) restores the shelf's travel direction.
    p.origin = p.branchOrigin ?? endsOf(zones[i].passage)[0]
    delete p.branchOrigin
  }
  const doors = exits(i, p.origin)
  // Resting at a clearing's fountain clears the entrance, so wake there instead of at a door.
  const basin = zones[i].clearing && s && !entrance ? zones[i].points.find(([type]) => type === 'well' || type === 'kettle') : null
  const door = basin ? null : doors.find(o => o.path === entrance) ??
    (zones[i].clearing || zones[i].offRoad ? doors.find(o => p.paths[o.path]) ?? doors[0] : null)
  const moved = p.zone !== i
  p.zone = i
  p.entrance = door?.path ?? null
  p.x = door ? door.arrival.x : basin ? basin[1] : center(i, s)
  // A lantern inside a side view keeps its place, whichever door it was entered by.
  p.s = door && !(zones[i].offRoad && s) ? door.arrival.s : s
  p.check = p.s
  if (!onSpillway(p)) discover(p, i)
  respawn(p, i)
  // Roads between levels don't count as visits, and neither does waking in the same level after a fall.
  if (moved && !zones[i].passage) p.trips++
}

// Bosses stay beaten, and treasure beasts follow their own rule in gone().
const returns = (i, f) => f.type !== zones[i].boss && !f.until

export function defeat(p, f) {
  p.cleared[f.id] = true
  p.wins++
  p.won[p.zone] = p.trips
}

// Beaten monsters return once the knight has made enough visits, to any levels, since the last victory here.
function respawn(p, i) {
  if (p.trips - (p.won[i] ?? 0) < tuning.respawn.visits) return
  // A gate its guards were holding stays open.
  if (zones[i].target === 'enemy' && !guardsLeft(p, i)) p.flags[i + 'guards'] = true
  for (const f of foes(i)) if (returns(i, f)) delete p.cleared[f.id]
}

// Rest at a fountain. The knight wakes just below it after a fall, or above it if there is water below.
export function rest(p, fountain) {
  p.hp = maxHP(p)
  p.potions = Math.max(tuning.shop.fountainTonics, p.potions)
  const below = Math.max(0, fountain.s - 2.8)
  p.check = zones[p.zone].clearing && !walkable(p.zone, fountain.x, below) ? fountain.s + 2 : below
  p.entrance = null
}

// Neither end of the pit is a shortcut around an unfinished encounter. The ore slide's tub is stuck at the
// top until its brake is released.
export function pathOpen(p, path) {
  if (path === 'oreSlide') return !!p.flags['47bell']
  if (path === 'pitDescent') return !!p.flags.foremanResting
  if (path === 'grottoMouth') return !!p.flags.foremanResting && accessible(p, entrance('caves'))
  return true
}

// Take a way out. A path with a passage is discovered on reaching its far end.
export function crossPath(p, exit) {
  const { path, to } = exit
  if (!pathOpen(p, path)) return
  const road = zones[p.zone].passage?.path === path ? null : passageOn(path)
  if (road !== null) {
    if (zones[p.zone].passage) p.branchOrigin = p.origin
    p.origin = p.zone
    arrive(p, road, 0, path)
    return
  }
  // Joining a road from its spur walks only part of it, and a fall leads back to the spur's far end.
  if (to !== p.origin && !(p.joined && zones[p.zone].passage?.spur)) p.paths[path] = true
  if (zones[to].passage && p.origin !== to) p.joined = { zone: p.origin ?? p.zone, path }
  arrive(p, to, 0, path)
}

// Where to wake after a fall. A passage has no checkpoint, so return to the exit that led to it.
export function checkpoint(p) {
  if (p.origin === null) return [p.zone, p.check, p.entrance]
  // After rejoining a road, its original entrance is still the checkpoint.
  const road = zones[p.zone]?.passage
  if (road?.spur && p.joined) return [p.joined.zone, 0, p.joined.path]
  return [p.origin, 0, road?.spur ? road.path : p.entrance]
}

// A knight who comes from the far end walks the same passage the other way around.
export const turned = (i, origin) => origin != null && !!zones[i].passage && origin === endsOf(zones[i].passage)[1]
const facing = (i, origin, o) => turned(i, origin) ? { ...o, x: -o.x, s: zones[i].length - o.s } : o
// The height of a road, and how steeply it climbs ahead of a knight who came from `origin`.
const along = (i, s, origin) => (turned(i, origin) ? zones[i].length - s : s)
export const ground = (i, s, origin) => (zones[i].passage ? rise(zones[i].passage, along(i, s, origin)) : 0)
export const incline = (i, s, origin) =>
  zones[i].passage ? slope(zones[i].passage, along(i, s, origin)) * (turned(i, origin) ? -1 : 1) : 0
// The number of the bell to ring at each step. Bell 1 is the lowest.
export const bellOrder = (i, step) => (zones[i].highBellFirst ? 3 - step : 1 + step)
// The middle of the road at a distance `s` from the entrance.
export function center(i, s) {
  const { straight, bend, passage, length } = zones[i]
  if (passage) return passageCenter(length, s, passage.waves)
  if (straight) return 0
  if (bend) return Math.sin(Math.max(0, s - bend.start) * bend.rate) * bend.width
  return Math.sin(s * 0.102) * 2.8
}
export const initial = () => ({
  villageLayout: 1,
  zone: 0,
  x: 0,
  s: 0,
  hp: tuning.knight.hearts,
  coins: 0,
  potions: tuning.knight.tonics,
  damage: 1,
  hearts: 0,
  flags: {},
  cleared: {},
  // Victories in all, including over monsters that have since returned.
  wins: 0,
  // Visits to levels so far, and how many there had been at each area's last victory.
  trips: 0,
  won: {},
  unlocked: 0,
  marks: {},
  paths: {},
  entrance: null,
  // The place the knight set out from while walking a passage.
  origin: null,
  check: 0,
  difficulty: 'normal',
})
export const maxHP = (p) => tuning.knight.hearts + p.hearts
export const pageTotal = zones.filter((z) => z.lore).length
export const pages = (p) => zones.filter((_, i) => p.flags[i + 'page']).length
// Three letters from an old smith, each under a red anvil seal. The knight can find them in any order.
export const smithTotal = 3
const smithLetters = [
  {
    flag: 'smithFold',
    name: 'The first fold',
    about: 'This one tells how a blade is folded.',
    text: '“To whoever keeps the forge after me. Steel is only paper that has forgotten how to bend. Lay the sheet flat and fold it once, toward the cold side. Do it slowly. Every blade I ever made remembers that first fold.” The seal is a red anvil.',
  },
  {
    flag: '60sealed',
    name: 'The slow fire',
    about: 'This one’s about tempering.',
    text: '“So you’ve found the second one. Good. Heat makes a blade hard, and a hard blade breaks. Bring it back up by a low flame, no brighter than a rush, until the edge goes the color of straw. Then wait. It will want to be quicker. So will you.” The seal is a red anvil.',
  },
]
export const smithFound = (p) => smithLetters.filter((o) => p.flags[o.flag])
export const count = (p, t) => [0, 1, 2].filter((n) => p.flags[p.zone + t + n]).length
const guardsLeft = (p, i = p.zone) =>
  p.flags[i + 'guards'] ? 0 : zones[i].enemies.filter((type, n) => type !== 'bat' && !p.cleared[i + '-' + n]).length
// What is left of the area's own quest, or null once its gate can open.
function objective(p) {
  const { title, goal, target, boss } = zones[p.zone]
  const left = (n, unit, type) => [title, goal + '  ·  ' + n + unit, type]
  if (target === 'enemy') {
    const guards = guardsLeft(p)
    if (guards) return left(guards, ' left', 'enemy')
  } else if (target && count(p, target) < 3) return left(count(p, target), ' / 3', target)
  if (boss && !beaten(p, boss)) return [title, goal, boss]
  return null
}

// The journal's title and goal, and the type of item or enemy to mark.
export function progress(p) {
  const i = p.zone,
    z = zones[i]
  if (z.clearing?.objective) return z.clearing.objective(p)
  if (z.offRoad && p.flags[i + 'bell']) {
    const [left, right] = exits(i).filter(o => !o.ride).map(o => zones[passageOn(o.path) ?? o.to].name)
    // `onward` stands in for a far end that isn't open yet.
    return [z.title, 'Left to ' + left + ' · ' + (right ? 'Right to ' + right : z.onward), null]
  }
  if (onSpillway(p)) return p.flags.spillwayPlank
    ? [z.title, 'Left to the Underwheel · Right to the pond', null]
    : [z.title, 'Strike the bell on the left bank to lower the plank', 'bell']
  if (z.sideView) return p.flags[i + 'bell']
    ? [z.title, 'Enter ' + zones[destination(i)].name, 'gate']
    : [z.title, z.goal, 'bell']
  if (z.relic && p.flags[z.relic]) return [z.relic, 'Return to ' + zones[z.from].name, 'gate']
  if (onMainRoad(i) || z.clearing || z.passage) {
    if (p.finished)
      return [
        'Keeper of Dawn',
        pages(p) === pageTotal ? 'All nine pages recovered' : 'Find the lost pages  ·  ' + pages(p) + ' / ' + pageTotal,
        null,
      ]
    if (beaten(p, 'heron')) return ['The Sun Returns', 'Bring the crown to Bram in Badger Village', 'bram']
  }
  if (i === 0) return p.flags.bram
    ? [z.title, 'East to Lantern Wood', 'path']
    : [z.title, 'Meet Bram or explore east', 'bram']
  if (z.clearing) return [z.title, z.goal, null]
  if (z.passage) {
    const [back, onward] = exits(i, p.origin)
    // From the middle of the road, both ends are new.
    if (z.passage.spur && p.joined)
      return [z.title, zones[back.to].name + ' or ' + zones[onward.to].name, null]
    return [z.title, 'To ' + zones[onward.to].name, null]
  }
  const goal = z.relic ? 'Claim the ' + z.relic + ' at the arch' : 'Travel to ' + zones[destination(i)].name
  return objective(p) ?? [z.title, goal, 'gate']
}
export function points(i, origin) {
  const z = zones[i],
    list = z.points.map(([type, x, s, n]) => facing(i, origin, { type, x: x + center(i, s), s, n }))
  if (!z.end && !z.noGate) list.push({ type: 'gate', x: center(i, z.length), s: z.length })
  // Keep existing single-item save keys and number repeated pickups in trail order.
  for (const type of new Set(list.map((o) => o.type))) {
    const matches = list.filter((o) => o.type === type)
    matches.forEach((o, j) => {
      o.id = i + type + (matches.length > 1 ? j : '')
    })
  }
  return list.concat(exits(i, origin).map(o => ({ ...o })))
}
// Trios of coins that weave along a road.
export function roadCoins(i, origin) {
  const z = zones[i], coins = []
  for (let j = 0; j < z.length / 9; j++) {
    const s = 10 + j * 9
    if (s >= z.length - 3) continue
    for (let q = 0; q < 3; q++) {
      const x = center(i, s + q) + Math.sin(j * 2.15 + q * 0.22) * 2.7
      if (aboveHole(z, x, s + q, 0.8)) continue
      const id = (z.passage?.path ?? i) + 'coin' + j + '-' + q
      coins.push(facing(i, origin, { type: 'coin', s: s + q, x, id }))
    }
  }
  return coins
}
// Whether a beaten enemy stays away.
export const gone = (p, f) => !!p.cleared[f.id] && (!f.until || !!p.flags[f.until])
export const roostHeight = 4
export function foes(i, origin) {
  const z = zones[i]
  if (z.passage)
    return z.passage.foes.map(([type, x, s, extra], n) => {
      const f = facing(i, origin, { type, x: x + center(i, s), s, ...extra, id: z.passage.path + '-' + n })
      return extra ? { ...f, home: { x: f.x, s: f.s } } : f
    })
  // Its beasts come back until the treasure they lead to is found.
  if (z.clearing?.beasts)
    return z.clearing.beasts.map((o, n) => ({ ...o, id: i + '-' + n, until: i + z.clearing.treasure }))
  if (z.clearing?.guards)
    return z.clearing.guards.map((post, n) => ({ ...post, post, id: i + '-' + n }))
  // The rest of the open country and the side-on levels list their enemies as a road does. Each goes home to its own spot.
  const open = z.clearing?.foes ?? z.foes
  if (open) return open.map(([type, x, s, extra], n) => ({ type, x, s, ...extra, home: { x, s }, id: i + '-' + n }))
  const set = z.enemies.map((type, n) => {
    const slot = 12 + ((z.length - (z.boss ? 50 : 24)) * n) / Math.max(1, z.enemies.length - 1)
    if (type === 'bat') {
      // Match the eight-metre spacing of columns and cave ledges.
      const s = Math.round(slot / 8) * 8
      const side = n % 2 ? -1 : 1
      const span = z.width - 1.1
      // A previously defeated moth in this slot shouldn't clear a new, optional Bat.
      const id = i + '-bat-' + s
      return { type, x: center(i, s) + side * span, s, id, side, span, y: roostHeight, flight: 0 }
    }
    const offset = (n % 2 ? 1 : -1) * (1 + ((n * 1.2) % 1.9))
    return { type, x: center(i, slot) + offset, s: slot, id: i + '-' + n }
  })
  if (z.boss) set.push({ type: z.boss, x: center(i, z.length - 21), s: z.length - 21, id: i + '-boss' })
  return set
}
