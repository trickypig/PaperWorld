import { millLevels } from './mosswater.js'
import { districtLevels } from './districts.js'
import { quarryLevels } from './quarry.js'
import { clearings } from './clearings/layout.js'
import { passages } from './passages.js'

// Every area, as plain data.
//
// An area's position in this list is part of its save keys, such as `3chime0`, and `from`,
// `exit` and forks refer to it. Keep 0–19 in order. Later areas register by ID below.
// An unfinished area reserves its ID without exposing a playable destination.
//
// Layout
//   length, width      size of the road. `width` is measured from the middle to one side.
//   straight, bend     no curves, or one gentle bend. The default winds from side to side.
//   points             [type, x, s, n] for each item. `n` numbers a bell or names a fork's area.
//   enemies, boss      spread evenly along the road, with the boss near the end
//   holes              gaps to fall through. `w` and `d` are half the width and depth.
//   diorama            open area with its own scenery and movement boundaries
//   clearing           one of the diorama layouts in clearings/layout.js
//   passage            an unnamed road between two places, from passages.js. It is left off the map.
//   noGate             walk out along its paths instead of using a single quest gate
//   healthArea         use this area's enemy health scaling instead of the save ID
//   gateWidth          half-width of the arch when independent of the road
//   grandFountain      a full-sized fountain
//   sideView           a side-scrolling area, by its name in side/levels/index.js. `length` is
//                      where its bell stands, or its far end.
//   offRoad            a side view off the main road, left by the paths at both of its ends
// Quest
//   title, goal        shown in the journal
//   target             three of a 'lamp', 'chime', 'letter' or 'ember', every 'enemy',
//                      a side-view 'bell', or 'explore' for open paths. A boss is always required.
//   highBellFirst      ring the bells from high to low
//   inkLamps           lamps start lit and are put out
//   lore               the text of the lost page
// Route
//   from, relic, effect   a side trail off that area, and its reward
//   region, stage         part of a region below, and its place in it
//   exit               where the gate leads. The default is the next area in the list.
//   end                no gate
// Look
//   sky                color theme in skies.js. `fog` and `paving` replace its colors.
//   road               curb, walls, banks, lanterns, tallLanterns, columns, manyBanners
//   decor              what stands beside the road, from decor.js
//   edge               cave walls: 'grotto', 'narrows' or 'geode'
//   arches             { every, color, banners } for arches over the road
//   canopy             trees meet overhead, so the combat camera looks through them
export const zones = [
  {
    name: 'Badger Village',
    length: 18,
    sky: 'sunset',
    width: 18,
    noGate: true,
    diorama: true,
    straight: true,
    title: 'A Thread of Gold',
    goal: 'Speak to Bram the blacksmith',
    target: 'explore',
    grandFountain: true,
    lore: 'Once, the world was one white sheet. The first badger folded a crease in it, and water ran down the middle.',
    enemies: [],
    points: [
      ['bram', 4.2, 4.9],
      ['well', 0, 4.7],
      ['pip', -4.6, 4.6],
      ['chest', -15.9, 1.68],
      ['page', 6.4, 14.5],
      ['bell', -1.6, 10.2],
    ],
  },
  {
    name: 'Lantern Wood',
    length: 98,
    sky: 'sunset',
    width: 4.6,
    title: 'A Light in the Leaves',
    goal: 'Light the three woodland lanterns',
    target: 'lamp',
    road: ['curb', 'banks', 'lanterns'],
    decor: 'maples',
    canopy: true,
    lore: 'The forest grew from the letters that nobody sent. Hold a leaf to the sun and you can still read the words.',
    enemies: ['fox', 'fox', 'moth', 'boar', 'fox', 'spider', 'fox'],
    points: [
      ['lamp', -2.6, 15],
      ['chest', 3.3, 28],
      ['fork', -3.1, 36, 9],
      ['lamp', 3, 45],
      ['well', -2.7, 54],
      ['page', 3.25, 68],
      ['lamp', -2.8, 84],
    ],
  },
  {
    name: 'Mosswater Mill',
    exit: 18,
    length: 83,
    sky: 'sunset',
    width: 5.6,
    title: 'The Mill That Fell Silent',
    goal: 'Break the spell on the mill',
    target: 'enemy',
    road: ['curb', 'walls', 'tallLanterns'],
    decor: 'mills',
    lore: 'The miller ground fallen stars to gild the edges of every new day.',
    enemies: ['moth', 'fox', 'moth', 'fox', 'stone', 'fox'],
    points: [
      ['page', 4.1, 14],
      ['chest', -3.9, 31],
      ['well', 3.9, 48],
      ['pip', -3.6, 67],
    ],
  },
  {
    name: 'The Long Bridge',
    exit: 19,
    length: 116,
    sky: 'sentinel',
    width: 3.85,
    title: 'Over the Fold',
    goal: 'Ring the bells from low to high',
    target: 'chime',
    straight: true,
    road: ['curb', 'walls', 'lanterns'],
    decor: 'distantPines',
    arches: { every: 60, color: '#a99067' },
    lore: 'Three bells were cast from a single star. The smallest sings last, the largest first.',
    enemies: ['stone', 'moth', 'fox', 'stone', 'moth', 'stone', 'moth', 'fox'],
    points: [
      ['chest', -2.5, 13],
      ['well', 2.6, 39],
      ['page', -2.69, 55],
      ['chime', -2.64, 86, 2],
      ['chime', 2.64, 86, 1],
      ['chime', 0, 94, 3],
    ],
  },
  {
    name: 'Sentinel Vale',
    length: 85,
    sky: 'sentinel',
    width: 6,
    title: 'The Sleeping Knight',
    goal: 'Defeat the Gilded Hart',
    road: ['curb', 'banks'],
    decor: 'pines',
    lore: 'Our guardian laid down his sword and became a bridge. When the wind blows from the north, you can hear him snore.',
    enemies: ['stone', 'fox', 'moth', 'stone'],
    points: [
      ['well', -4.2, 36],
      ['page', 4.2, 24],
      ['fork', 3.9, 43, 10],
      ['chest', 4.1, 75],
    ],
    boss: 'stag',
    bossName: 'The Gilded Hart',
  },
  {
    name: 'The Bell Garden',
    length: 103,
    sky: 'sentinel',
    width: 5,
    title: 'What the Wind Carried',
    goal: 'Find all three lost letters',
    target: 'letter',
    road: ['curb', 'banks'],
    decor: 'mixedTrees',
    arches: { every: 30, color: '#a99067', banners: true },
    lore: 'The Heron wrote a letter to his shadow. “Please stay when the sun goes down.” It came back unopened.',
    enemies: ['moth', 'moth', 'stone', 'fox', 'stone', 'moth', 'stone', 'fox', 'stone'],
    points: [
      ['letter', 3.42, 16],
      ['page', -3.6, 26],
      ['letter', -3.65, 43],
      ['well', 3.6, 57],
      ['chest', -3.69, 78],
      ['letter', 3.7, 91],
    ],
  },
  {
    name: 'Drowned Cloister',
    length: 102,
    sky: 'chapel',
    width: 4.9,
    title: 'Beneath the Tide',
    goal: 'Silence the three ink lanterns',
    target: 'lamp',
    inkLamps: true,
    straight: true,
    road: ['walls', 'lanterns', 'columns'],
    lore: 'To save his shadow, the king took the sun from the sky and locked it behind a window of glass.',
    enemies: ['stone', 'bat', 'stone', 'moth', 'fox', 'stone', 'bat', 'stone', 'moth'],
    points: [
      ['lamp', 3.42, 21],
      ['page', -3.34, 33],
      ['lamp', -3.46, 50],
      ['well', 3.4, 57],
      ['fork', -3.52, 62, 11],
      ['chest', -3.4, 74],
      ['lamp', 3.39, 88],
    ],
  },
  {
    name: 'Nave of Thorns',
    length: 86,
    sky: 'chapel',
    width: 4.8,
    title: 'The Last Watch',
    goal: 'Defeat the royal guard',
    target: 'enemy',
    straight: true,
    road: ['curb', 'lanterns', 'columns', 'manyBanners'],
    arches: { every: 30, color: '#464864', banners: true },
    lore: 'In the endless dusk, the king watched the ink rise. The first thing it swallowed was his own reflection.',
    enemies: ['stone', 'stone', 'bat', 'moth', 'stone', 'stone', 'stone', 'fox'],
    points: [
      ['page', 3.25, 11],
      ['well', -3.5, 38],
      ['chest', 3.4, 61],
      ['pip', -3.2, 76],
    ],
  },
  {
    name: 'Crown Hall',
    length: 52,
    sky: 'chapel',
    width: 6.6,
    title: 'The Stolen Sun',
    goal: 'Defeat the Crowned Heron',
    straight: true,
    road: ['lanterns', 'columns'],
    end: true,
    lore: 'Fold the corner of this page. Even a very small shadow can find a home there.',
    enemies: ['bat'],
    boss: 'heron',
    bossName: 'The Crowned Heron',
    points: [
      ['well', -3.1, 6],
      ['chest', 3.5, 9],
      ['page', 4.75, 42],
    ],
  },
  {
    name: 'Ember Hollow',
    from: 1,
    length: 87,
    width: 5.2,
    sky: 'sunset',
    title: 'The Last Hearth',
    goal: 'Gather the three embers',
    target: 'ember',
    road: ['curb', 'banks', 'lanterns'],
    decor: 'hollow',
    canopy: true,
    fog: '#8b253e',
    paving: ['#763833', '#843d3d', '#9c5240', '#934131'],
    relic: 'Ember brooch',
    effect: 'Restore a heart every fourth victory.',
    points: [
      ['ember', 3.6, 18],
      ['ember', -3.74, 42],
      ['well', 3.4, 55],
      ['ember', 3.45, 72],
    ],
    enemies: ['fox', 'fox', 'spider', 'boar', 'stone', 'moth', 'fox'],
  },
  {
    name: 'Windward Rise',
    from: 4,
    length: 99,
    width: 4.1,
    sky: 'sentinel',
    title: 'The Wind Choir',
    goal: 'Ring the bells from high to low',
    target: 'chime',
    highBellFirst: true,
    road: ['curb'],
    decor: 'flags',
    relic: 'Gale feather',
    effect: 'Reach farther with every sword swing.',
    points: [
      ['well', -2.57, 28],
      ['chime', -2.45, 48, 1],
      ['chime', 2.45, 67, 3],
      ['chime', -2.45, 82, 2],
      ['chest', 2.5, 89],
    ],
    enemies: ['moth', 'moth', 'stone', 'moth', 'fox', 'stone', 'moth', 'moth'],
  },
  {
    name: 'Starlit Archive',
    from: 6,
    length: 85,
    width: 5.9,
    sky: 'chapel',
    title: 'A Shield of Stars',
    goal: 'Free the archive from its sentries',
    target: 'enemy',
    road: ['lanterns', 'columns'],
    decor: 'bookshelves',
    fog: '#54487b',
    paving: ['#424869', '#574c77', '#824c72', '#52547a'],
    relic: 'Moon clasp',
    effect: 'Take one less heart of damage from heavy blows.',
    points: [
      ['chest', 4.14, 15],
      ['well', -3.93, 42],
    ],
    enemies: ['stone', 'bat', 'stone', 'stone', 'moth', 'stone', 'moth', 'stone', 'stone', 'stone'],
  },
  {
    name: 'Glowcap Grotto',
    region: 'caves',
    stage: 1,
    length: 94,
    width: 5.1,
    sky: 'cave',
    title: 'Lights Below',
    goal: 'Light the three cave lanterns',
    target: 'lamp',
    edge: 'grotto',
    enemies: ['cap', 'bat', 'spider', 'cap', 'bat', 'spider', 'cap', 'crab'],
    points: [
      ['lamp', -3.3, 17],
      ['chest', 3.4, 31],
      ['lamp', 3.6, 43],
      ['well', -3.4, 53],
      ['lamp', -3.5, 82],
    ],
  },
  {
    name: 'Echo Narrows',
    region: 'caves',
    stage: 2,
    length: 102,
    width: 4,
    sky: 'cave',
    title: 'The Sunken Crossing',
    goal: 'Clear the ground creatures',
    target: 'enemy',
    edge: 'narrows',
    enemies: ['crab', 'spider', 'bat', 'cap', 'crab', 'cap', 'bat', 'spider', 'crab', 'cap'],
    points: [
      ['chest', -2.65, 27],
      ['well', 2.65, 51],
      ['chest', 2.65, 84],
    ],
  },
  {
    name: 'Amethyst Deep',
    region: 'caves',
    stage: 3,
    length: 87,
    width: 6.3,
    sky: 'cave',
    title: 'The Last Claw',
    goal: 'Defeat the Geode King',
    straight: true,
    edge: 'geode',
    paving: ['#67517d', '#7b5d85', '#54446b', '#70557e'],
    enemies: ['spider', 'bat', 'cap', 'crab'],
    boss: 'king',
    bossName: 'The Geode King',
    points: [
      ['chest', 4.3, 26],
      ['well', -4.1, 46],
      ['chest', 4.2, 78],
    ],
  },
  {
    name: 'Cloudbell Walk',
    region: 'clouds',
    stage: 1,
    length: 94,
    width: 5.8,
    sky: 'clouds',
    title: 'The High Chimes',
    goal: 'Ring the bells from low to high',
    target: 'chime',
    straight: true,
    paving: ['#cddce6', '#d1e6ec', '#c5d3e3', '#e3ebec'],
    enemies: ['swift', 'ram', 'jelly', 'ram', 'swift', 'jelly', 'ram'],
    holes: [
      { x: 0, s: 18, w: 1.8, d: 2 },
      { x: -2, s: 35, w: 2.1, d: 3 },
      { x: 2, s: 59, w: 2.2, d: 3 },
      { x: -0.5, s: 76, w: 2, d: 2 },
    ],
    points: [
      ['chime', 3.6, 22, 1],
      ['chest', 3.5, 35],
      ['well', -3.7, 46],
      ['chime', -3.6, 58, 2],
      ['chime', 3.5, 81, 3],
    ],
  },
  {
    name: 'Squall Strait',
    region: 'clouds',
    stage: 2,
    length: 104,
    width: 5.2,
    sky: 'clouds',
    title: 'Into the Wind',
    goal: 'Clear the sky creatures',
    target: 'enemy',
    straight: true,
    paving: ['#96b4cc', '#acc3da', '#b3d1df', '#93abc9'],
    enemies: ['ram', 'swift', 'jelly', 'ram', 'jelly', 'swift', 'ram', 'swift', 'jelly', 'ram'],
    holes: [
      { x: 1.6, s: 15, w: 2.4, d: 3 },
      { x: -1.7, s: 27, w: 2.4, d: 3 },
      { x: 0, s: 40, w: 2, d: 3 },
      { x: 1.7, s: 62, w: 2.5, d: 4 },
      { x: -1.7, s: 74, w: 2.5, d: 3 },
      { x: 0, s: 88, w: 2, d: 3 },
    ],
    points: [['chest', 3, 28], ['well', 3.3, 51], ['chest', -3.2, 92]],
  },
  {
    name: 'Crown of Thunder',
    region: 'clouds',
    stage: 3,
    length: 96,
    width: 6.5,
    sky: 'clouds',
    title: 'Eye of the Storm',
    goal: 'Defeat the Tempest Roc',
    straight: true,
    paving: ['#c8bddd', '#b0b1d6', '#d4cee1', '#becadd'],
    enemies: ['swift', 'ram', 'jelly', 'swift', 'ram'],
    boss: 'roc',
    bossName: 'The Tempest Roc',
    holes: [
      { x: -2.2, s: 18, w: 2.6, d: 3 },
      { x: 2.2, s: 31, w: 2.6, d: 3 },
      { x: 0, s: 45, w: 2.5, d: 3 },
      { x: -3.7, s: 70, w: 1.8, d: 3 },
      { x: 3.7, s: 79, w: 1.8, d: 3 },
    ],
    points: [['chest', -4, 33], ['well', -4, 56], ['chest', 4.2, 88]],
    exit: 0,
  },
  millLevels.river,
  {
    name: 'The Sleeping Sentinel',
    sideView: 'sentinel',
    exit: 4,
    length: 75,
    width: 2.45,
    straight: true,
    sky: 'sentinel',
    title: 'While He Dreams',
    goal: 'Climb over the guardian and strike the bell',
    target: 'bell',
    enemies: [],
    points: [['bell', 0, 75]],
  },
]

function register(id, zone) {
  if (!Number.isInteger(id) || id < 0 || zones[id])
    throw new Error('Invalid or duplicate area ID ' + id + ' for ' + zone.name)
  zones[id] = zone
}

function clearingZone(clearing) {
  return {
    name: clearing.name,
    clearing,
    length: 18,
    width: clearing.width ?? 13,
    diorama: true,
    straight: true,
    noGate: true,
    sky: 'sunset',
    title: clearing.title ?? 'The eastern paths',
    goal: clearing.goal,
    target: 'explore',
    enemies: (clearing.guards ?? clearing.beasts ?? []).map(o => o.type),
    healthArea: 1,
    points: clearing.points,
  }
}
for (const [id, clearing] of clearings) register(id, clearingZone(clearing))
for (const passage of passages) {
  register(passage.id, {
    name: passage.name,
    passage,
    length: passage.length,
    width: passage.width,
    noGate: true,
    sky: 'sunset',
    title: 'On the road',
    target: 'explore',
    enemies: passage.foes.map(([type]) => type),
    healthArea: 1,
    points: [],
  })
}

for (const level of districtLevels) {
  if (!level.planned) {
    // The existing river already occupies its original campaign slot.
    if (level.kind === 'side' && zones[level.id] !== level) register(level.id, level)
    continue
  }
  // Keep draft scenery, enemies, pickups and practice links out of the live game.
  register(level.id, {
    name: level.name,
    kind: level.kind,
    goal: level.goal,
    planned: true,
    definition: level,
    sky: 'sunset',
    noGate: true,
    target: 'explore',
    enemies: [],
    points: [],
  })
}
// Open an unfinished diorama for its practice link. It has no ways out and stays off the map.
// Returns its ID, or -1 if there is no such draft.
export function openDraft(key) {
  const level = Object.hasOwn(quarryLevels, key) ? quarryLevels[key] : null
  if (!level?.planned || !level.floor) return -1
  clearings.set(level.id, level)
  zones[level.id] = clearingZone(level)
  return level.id
}
for (let id = 0; id < zones.length; id++) {
  if (!zones[id]) throw new Error('Missing area ID ' + id)
}

// Groups of areas that open once a boss falls. Each is entered at stage 1.
export const regions = {
  caves: {
    name: 'Crystal Caves',
    after: 'heron',
    locked: 'Defeat the Heron to enter',
    hint: 'Sidestep when a Cinder Cap swells. Roll as a Quartz Crab drops its claws, then strike between the shards. When the Geode King shakes the cave, get clear of the red circles before the stalactites land.',
  },
  clouds: {
    name: 'Cloud Isles',
    after: 'king',
    locked: 'Defeat the Geode King to enter',
    hint: 'Walk around gaps. A fall costs one heart, even while rolling. Sidestep the Gale Ram’s gust and the Razor Swift’s dive. Leave the red circle before a Storm Jelly strikes. The Tempest Roc alternates gusts and volleys of feathers.',
  },
}
