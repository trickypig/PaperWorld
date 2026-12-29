// Jump straight to one of the northern levels without touching your save.
// Run `npm run dev` and open northern-route.html?level=windmillHill, quarryShelf or sackLoft.
// Add &from=sackLoft to walk the shelf the other way, and &difficulty=easy or hard to change it.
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
