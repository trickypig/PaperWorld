import { elevation, entrances, floor, foes, points, sheets } from './layout.js'

const id = 57
const lit = p => sheets.filter((_, n) => p.flags[id + 'rush' + n]).length

// What the quest line says where the knight stands. A sheet only shows its picture while it's lit.
function hint(p, world) {
  const n = sheets.findIndex(({ rush }) => Math.hypot(p.x - rush.x, p.s - rush.s) < 2.7)
  if (n >= 0 && p.flags[id + 'rush' + n]) return sheets[n].text
  const bird = world.enemies.find(f => f.hp && Math.hypot(p.x - f.x, p.s - f.s) < 9 && p.s < f.beat[1] + 0.8)
  if (!bird) return ''
  return bird.rest > 0 ? 'Its beak is stuck fast' : bird.wind > 0 ? 'Hold still, or get out of the way' : 'One of those reeds has an eye'
}

export const rushlightLanding = {
  id,
  kind: 'diorama',
  name: 'Rushlight Landing',
  title: 'Where paper comes from',
  goal: 'Light a rush beside each old sheet',
  objective(p) {
    const n = lit(p)
    if (n < sheets.length) return [this.title, this.goal + '  ·  ' + n + ' / ' + sheets.length, 'rush']
    return p.flags.rushBundle ? [this.title, 'South along the pier to the Stilt Walk', null]
      : [this.title, 'See what Sedge makes of it', 'sedge']
  },
  // What's said when a rush catches.
  caught: p => lit(p) < sheets.length ? 'Somebody stood here while the paper dried' : 'Every rush along the boards catches',
  width: 20,
  length: 22.6,
  sky: 'reeds',
  focus: { x: 0, s: 9.5 },
  floor, elevation, entrances, points, foes,
  routine: ({ p, hero, world }) => {
    const tell = () => { hero.hint = hint(p, world) }
    tell()
    return { advance: tell }
  },
  light: { haze: '#bcd6bd', near: 25, far: 58, sun: [-17, 21, -25], target: [0, 0, -9], span: 27, reach: 88 },
}
