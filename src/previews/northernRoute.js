// Play the reserved northern levels in the real game before they join the map.
// Run `npm run dev` and open northern-route.html?level=windmillHill, quarryShelf or sackLoft.
// Add &from=sackLoft to walk the shelf the other way, and &difficulty=easy or hard to change it. Ways out of the hill stay shut until integration.
import { millLevels } from '../mosswater.js'

const query = new URLSearchParams(location.search)
const key = ['windmillHill', 'quarryShelf', 'sackLoft'].find(k => k === query.get('level')) ?? 'windmillHill'
const { windmillHill, quarryShelf, sackLoft } = millLevels

// Never touch the real save.
Storage.prototype.getItem = () => null
Storage.prototype.setItem = () => {}
// The game reads its page elements as it loads.
const page = new DOMParser().parseFromString(await (await fetch('/index.html')).text(), 'text/html')
document.body.prepend(page.querySelector('#game'))

// Open the levels before anything else reads the registry, then stand in for the integration.
for (const level of [windmillHill, quarryShelf, sackLoft]) level.planned = false
const [{ builders }, { hillScenery }, { roadsides }, { shelf }, { levels }, { loft }, { sceneries }, { loftScenery }, { paths, positions }] = await Promise.all([
  import('../clearings/scenery.js'), import('../clearings/windmillHill/scenery.js'),
  import('../passageScenery.js'), import('../passages/quarryShelf/scenery.js'),
  import('../side/levels/index.js'), import('../side/levels/sackLoft/level.js'),
  import('../side/levels/scenery.js'), import('../side/levels/sackLoft/scenery.js'),
  import('../clearings/layout.js'),
])
builders.set(windmillHill, hillScenery)
roadsides.shelf = shelf
levels.sackLoft = loft
sceneries.sackLoft = loftScenery
positions.set(windmillHill.id, [3, 1])
paths.push(['quarryShelf', { zone: windmillHill.id }, { zone: sackLoft.id }])

await import('../game.js')
const { travel, followPath } = await import('../game/journey.js')
const { session } = await import('../game/session.js')
session.p.difficulty = query.get('difficulty') ?? 'normal'
if (key === 'quarryShelf') {
  const from = query.get('from') === 'sackLoft' ? sackLoft.id : windmillHill.id
  session.p.zone = from
  followPath({ path: 'quarryShelf', to: windmillHill.id + sackLoft.id - from })
} else travel(millLevels[key].id)
window.preview = session
