export const zones = [
  {
    name: 'Badger Village',
    length: 68,
    sky: 'sunset',
    width: 5.3,
    kind: 'town',
    title: 'A Thread of Gold',
    goal: 'Speak to Bram the blacksmith',
    enemies: [],
    points: [
      ['bram', 2.15, 7],
      ['well', -0.52, 14],
      ['pip', -3.35, 23],
      ['chest', 3.6, 34],
      ['page', -3.5, 42],
      ['bell', 0, 58],
    ],
  },
  {
    name: 'Lantern Wood',
    length: 98,
    sky: 'sunset',
    width: 4.6,
    kind: 'wood',
    title: 'A Light in the Leaves',
    goal: 'Light the three woodland lanterns',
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
    length: 83,
    sky: 'sunset',
    width: 5.6,
    kind: 'mill',
    title: 'The Mill That Fell Silent',
    goal: 'Break the spell on the mill',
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
    length: 116,
    sky: 'sentinel',
    width: 3.85,
    kind: 'bridge',
    title: 'Over the Fold',
    goal: 'Ring the bells from low to high',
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
    kind: 'vale',
    title: 'The Sleeping Knight',
    goal: 'Defeat the Gilded Hart',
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
    kind: 'garden',
    title: 'What the Wind Carried',
    goal: 'Find all three lost letters',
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
    kind: 'cloister',
    title: 'Beneath the Tide',
    goal: 'Silence the three ink lanterns',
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
    kind: 'nave',
    title: 'The Last Watch',
    goal: 'Defeat the royal guard',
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
    kind: 'hall',
    title: 'The Stolen Sun',
    goal: 'Defeat the Crowned Heron',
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
    kind: 'hollow',
    title: 'The Last Hearth',
    goal: 'Gather the three embers',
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
    kind: 'rise',
    title: 'The Wind Choir',
    goal: 'Ring the bells from high to low',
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
    kind: 'archive',
    title: 'A Shield of Stars',
    goal: 'Free the archive from its sentries',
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
    cave: 1,
    length: 94,
    width: 5.1,
    sky: 'cave',
    kind: 'grotto',
    title: 'Lights Below',
    goal: 'Light the three cave lanterns',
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
    cave: 2,
    length: 102,
    width: 4,
    sky: 'cave',
    kind: 'narrows',
    title: 'The Sunken Crossing',
    goal: 'Clear the ground creatures',
    enemies: ['crab', 'spider', 'bat', 'cap', 'crab', 'cap', 'bat', 'spider', 'crab', 'cap'],
    points: [
      ['chest', -2.65, 27],
      ['well', 2.65, 51],
      ['chest', 2.65, 84],
    ],
  },
  {
    name: 'Amethyst Deep',
    cave: 3,
    length: 87,
    width: 6.3,
    sky: 'cave',
    kind: 'geode',
    title: 'The Last Claw',
    goal: 'Defeat the Geode King',
    enemies: ['spider', 'bat', 'cap', 'crab'],
    boss: 'king',
    bossName: 'The Geode King',
    exit: 0,
    points: [
      ['chest', 4.3, 26],
      ['well', -4.1, 46],
      ['chest', 4.2, 78],
    ],
  },
]
export const caveEntrance = zones.findIndex((z) => z.cave === 1)
export const destination = (i) => zones[i].exit ?? i + 1
export const secrets = zones.filter((z) => z.from !== undefined)
export const relics = (p) => secrets.filter((z) => p.flags[z.relic])
export function accessible(p, i) {
  if (zones[i].cave) return !!p.flags['8heron'] && (i === caveEntrance || !!p.marks[i])
  return zones[i].from === undefined ? p.unlocked >= i : !!p.marks[i]
}
export const bellOrder = (i, step) => (i === 10 ? 3 - step : 1 + step)
export const lore = [
  'Once, the world was one white sheet. The first badger folded a crease in it, and water ran down the middle.',
  'The forest grew from the letters that nobody sent. Hold a leaf to the sun and you can still read the words.',
  'The miller ground fallen stars to gild the edges of every new day.',
  'Three bells were cast from a single star. The smallest sings last, the largest first.',
  'Our guardian laid down his sword and became a bridge. When the wind blows from the north, you can hear him snore.',
  'The Heron wrote a letter to his shadow. “Please stay when the sun goes down.” It came back unopened.',
  'To save his shadow, the king took the sun from the sky and locked it behind a window of glass.',
  'In the endless dusk, the king watched the ink rise. The first thing it swallowed was his own reflection.',
  'Fold the corner of this page. Even a very small shadow can find a home there.',
]
export const center = (i, s) =>
  i === 0
    ? Math.sin(Math.max(0, s - 14) * 0.101) * 2.2
    : [3, 6, 7, 8].includes(i) || zones[i].kind === 'geode'
      ? 0
      : Math.sin(s * 0.102) * 2.8
export const initial = () => ({
  zone: 0,
  x: 0,
  s: 0,
  hp: 5,
  coins: 0,
  xp: 0,
  potions: 3,
  damage: 1,
  hearts: 0,
  flags: {},
  cleared: {},
  unlocked: 0,
  marks: {},
  check: 0,
})
export const level = (p) => Math.floor(Math.sqrt(p.xp / 50)) + 1
export const maxHP = (p) => 5 + p.hearts + Math.floor((level(p) - 1) / 3)
export const power = (p) => p.damage + Math.floor(level(p) / 2)
export const pages = (p) => zones.filter((_, i) => p.flags[i + 'page']).length
export const count = (p, t) => [0, 1, 2].filter((n) => p.flags[p.zone + t + n]).length
const guardsLeft = (p) =>
  zones[p.zone].enemies.filter((type, n) => type !== 'bat' && !p.cleared[p.zone + '-' + n]).length
export function progress(p) {
  const i = p.zone,
    z = zones[i],
    f = p.flags
  if (z.from !== undefined) {
    if (f[z.relic]) return [z.relic, 'Return to ' + zones[z.from].name, 'gate']
    if (i === 11) {
      const left = guardsLeft(p)
      if (left) return [z.title, z.goal + '  ·  ' + left + ' left', 'enemy']
    } else {
      const type = i === 9 ? 'ember' : 'chime',
        n = count(p, type)
      if (n < 3) return [z.title, z.goal + '  ·  ' + n + ' / 3', type]
    }
    return [z.title, 'Claim the ' + z.relic + ' at the arch', 'gate']
  }
  if (!z.cave && p.finished)
    return [
      'Keeper of Dawn',
      pages(p) === 9 ? 'All nine pages recovered' : 'Find the lost pages  ·  ' + pages(p) + ' / 9',
      null,
    ]
  if (!z.cave && f['8heron']) return ['The Sun Returns', 'Bring the crown to Bram in Badger Village', 'bram']
  if (!i && !f.bram) return [z.title, z.goal, 'bram']
  if (!i && !f.bell) return [z.title, 'Ring the gate bell', 'bell']
  const target = z.kind === 'grotto' ? 'lamp' : ['', 'lamp', '', 'chime', 'stag', 'letter', 'lamp', '', 'heron'][i]
  if (['lamp', 'chime', 'letter'].includes(target) && count(p, target) < 3)
    return [z.title, z.goal + '  ·  ' + count(p, target) + ' / 3', target]
  if (z.boss && !f[i + z.boss]) return [z.title, z.goal, z.boss]
  if ([2, 7].includes(i) || z.kind === 'narrows') {
    const left = guardsLeft(p)
    if (left) return [z.title, z.goal + '  ·  ' + left + ' left', 'enemy']
  }
  return [z.title, 'Travel to ' + zones[destination(i)].name, 'gate']
}
export function points(i) {
  const z = zones[i],
    list = z.points.map(([type, x, s, n]) => ({ type, x: x + center(i, s), s, n }))
  if (i !== 8) list.push({ type: 'gate', x: center(i, z.length), s: z.length })
  // Keep existing single-item save keys and number repeated pickups in trail order.
  for (const type of new Set(list.map((o) => o.type))) {
    const matches = list.filter((o) => o.type === type)
    matches.forEach((o, j) => {
      o.id = i + type + (matches.length > 1 ? j : '')
    })
  }
  return list
}
export const roostHeight = 4
export function foes(i) {
  const z = zones[i]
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
