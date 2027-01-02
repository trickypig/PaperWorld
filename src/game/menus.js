import { fx, unlock, sound } from '../audio.js'
import { difficulties, difficultyOf, setDifficulty } from '../difficulty.js'
import {
  initial,
  destination,
  maxHP,
  pages,
  pageTotal,
  progress,
  regions,
  relics,
  secrets,
  smithFound,
  smithTotal,
  zones,
} from '../story.js'
import { swordDesign } from '../sword.js'
import { owed, repaired } from '../millRepair.js'
import { millLevels } from '../mosswater.js'
import { tuning } from '../tuning.js'
import { $ } from './dom.js'
import { refresh } from './hud.js'
import { travel } from './journey.js'
import { showMap } from './map/view.js'
import { append, button, close, continuePanel, dialogue, isShown, modal, onContinue, para, paused, row } from './panel.js'
import { directions } from './quest.js'
import { floorPractice, quarryPractice, practice, sidePractice, shrinePractice, shrineStarts } from './save.js'
import { save, session } from './session.js'
import { levels } from '../side/levels/index.js'
import { exits } from '../clearings/layout.js'
import { onSpillway } from '../side/levels/river/area.js'

const { shop } = tuning

export function showJournal() {
  const { p } = session
  const [title, goal] = progress(p)
  modal(
    'Quest journal',
    '<h3>' +
      title +
      '</h3>' +
      para(goal) +
      para(directions()) +
      '<h3>The lost pages</h3>' +
      para('Recover a page from each region for Pip. ' + pages(p) + ' of ' + pageTotal + ' found.'),
    'journal',
  )
  append(
    '<h3>Hidden relics</h3>' +
      para('Explore blue signposts to earn permanent gifts. ' + relics(p).length + ' of ' + secrets.length + ' found.'),
  )
  for (const z of relics(p))
    append(para('<b>' + z.relic + '</b> · ' + z.effect))
  if (p.flags.foremanBoots) append(para('<b>Foreman’s Boots</b> · Reduces knockback by 35%.'))
  zones.forEach(({ name, lore }, i) => {
    if (lore && p.flags[i + 'page'])
      button(name, () => dialogue(name, lore, 'Back to journal', showJournal))
  })
  const letters = smithFound(p)
  if (letters.length) {
    append('<h3>Smith’s letters</h3>' + para('Red anvil seals. ' + letters.length + ' of ' + smithTotal + ' found.' +
      (p.flags.pipSmith ? '' : ' Pip in Badger Village knows old paper.')))
    for (const { name, text } of letters)
      button(name, () => dialogue(name, text, 'Back to journal', showJournal))
  }
  if (p.marks[millLevels.millYard.id])
    append('<h3>Mosswater Mill</h3>' + para(repaired(p)
      ? 'The wheel is turning again.' + (owed(p) ? ' Go and tell the miller.' : '')
      : 'The prize sash has jammed the wheel. Cut it at the yard, the loft or the grate.'))
  button('World map', showMap)
  button('Close', close)
}

export function drinkTonic() {
  const { p } = session
  if (!p.potions || p.hp >= maxHP(p)) return
  p.potions--
  p.hp = Math.min(maxHP(p), p.hp + shop.tonicHeal)
  fx('save')
  save()
  refresh()
}

function purchase(cost, fn) {
  const { p } = session
  if (p.coins < cost) return
  p.coins -= cost
  fn()
  save()
  refresh()
  fx('pickup')
}

export function showBag() {
  const { p } = session
  const cost = shop.sharpen * p.damage
  modal(
    'Knight’s satchel',
    row('Health', p.hp + ' / ' + maxHP(p)) +
      row('Sword strength', swordDesign(p.damage).name + ' · ' + p.damage) +
      row('Gold', p.coins) +
      (p.heartPieces ? row('Heart pieces', p.heartPieces) : '') +
      (p.flags.pondPearl ? row('Sunken Shrine', 'River pearl') : '') +
      (p.flags.rushBundle ? row('Rushlight Landing', 'Bundle of rushes') : '') +
      (p.flags['60paid'] ? row('Postman’s Ford', 'Relief postman’s badge') : '') +
      (p.flags['62paid'] ? row('The Long Punt', 'Withy’s second-best scrubbing brush') : '') +
      row('Lost pages', pages(p) + ' / ' + pageTotal) +
      row('Sun tonics', p.potions),
    'bag',
  )
  button(
    'Drink tonic  ·  +' + shop.tonicHeal + ' hearts',
    () => {
      drinkTonic()
      showBag()
    },
    undefined,
    p.hp === maxHP(p) || !p.potions,
  )
  if (p.damage < shop.maxDamage)
    button(
      'Sharpen blade  ·  ' + cost + ' gold',
      () => {
        purchase(cost, () => p.damage++)
        showBag()
      },
      undefined,
      p.coins < cost,
    )
  if (p.hearts < shop.maxHearts)
    button(
      'Add a heart  ·  ' + shop.heart + ' gold',
      () => {
        purchase(shop.heart, () => {
          p.hearts++
          p.hp++
        })
        showBag()
      },
      undefined,
      p.coins < shop.heart,
    )
  button(
    'Buy tonic  ·  ' + shop.tonic + ' gold',
    () => {
      purchase(shop.tonic, () => p.potions++)
      showBag()
    },
    undefined,
    p.coins < shop.tonic,
  )
  button('Back to the trail', close)
}

export function chooseDifficulty(title, text, done, describe = level => level.summary) {
  const { p } = session
  const current = difficultyOf(p.difficulty)
  modal(title, para(text), 'difficulty')
  function choose(name) {
    p.difficulty = name
    // Areas without monsters, like the village, can change straight away.
    if (!session.world.enemies.length) setDifficulty(name)
    save()
    done()
  }
  onContinue(() => choose(current))
  for (const [name, level] of Object.entries(difficulties)) {
    const el = button((name === current ? '◆ ' : '') + level.name, () => choose(name))
    el.insertAdjacentHTML('afterend', '<p class="hint">' + describe(level) + '</p>')
    if (name === current) el.focus({ preventScroll: true })
  }
}

function practiceDifficulty() {
  chooseDifficulty('The Last Foreman', 'Choose a difficulty to restart the fight with the starting sword. Your saved adventure stays unchanged.', () => {
    const url = new URL(location.href)
    url.searchParams.set('difficulty', session.p.difficulty)
    location.replace(url)
  }, ({ foreman: f }) =>
    f.warning + 's warning · ' + f.chargeSpeed + ' m/s charge · ' + f.stuck + 's stuck · ' +
    f.damage + (f.damage === 1 ? ' heart' : ' hearts') + ' per hit')
}

export function menu() {
  const { p } = session
  const { region, sideView, offRoad } = zones[p.zone]
  modal(
    sidePractice ? zones[p.zone].name : 'Paperworld',
    row('Move', sideView ? 'A / D or ← / →' : 'WASD or arrows') +
      (sideView ? row('Jump higher', 'Hold Space') : session.battle.jump ? row('Jump', 'Space') : '') +
      row('Speak or interact', 'E or Enter') +
      (!session.battle.attack ? '' : row('Swing sword', 'J or click') + row('Dodge', 'K')) +
      (sidePractice ? '' : row('Drink tonic', 'H') + row('Map, satchel, journal', 'M, I, Q')) +
      (floorPractice ? '<p class="hint">Practice leaves your saved adventure unchanged. Change difficulty to restart the fight.</p>' :
        shrinePractice ? '<p class="hint">At Fox Shrine, cross to the maple. Take the red gate for Maple Ascent or the wooden walk for The Long Bough. Practice leaves your save unchanged.</p>' :
        quarryPractice ? '<p class="hint">Practice leaves your saved adventure unchanged. Face a path and press E to travel.</p>' : sideView
        ? '<p class="hint">' + levels[sideView].hint + ' ' +
          (sidePractice ? 'Practice leaves your saved adventure unchanged.' :
            onSpillway(p) ? 'Ring the spillway bell to drop a return plank. Press E on either bank to leave.' :
              offRoad ? 'Press E at ' + (exits(p.zone).filter(o => !o.ride).length > 1 ? 'either end' : 'the left end') + (exits(p.zone).some(o => o.ride) ? ', or near the bottom of the ' + zones[p.zone].rideName + ',' : '') + ' to leave.' : 'Press E at the bell to continue to ' + zones[destination(p.zone)].name + '.') + '</p>'
        : '<p class="hint">Hold attack for repeated strikes. Dodge out of red circles and sidestep the Bramble Boar’s red path. Strike while it recovers. Dodge spider webs, which pin you in place and stop your sword. Pop a Drip Newt’s bubble with your sword before it reaches you. Hit Bats as they swoop low or roll past them. Progress saves in this browser.</p>') +
      (region ? '<p class="hint">' + regions[region].hint + '</p>' : ''),
    'menu',
  )
  button('Resume', close)
  if (floorPractice) button('Difficulty  ·  ' + difficulties[p.difficulty].name, practiceDifficulty)
  button('Sound effects  ·  ' + (sound.enabled ? 'On' : 'Off'), () => {
    sound.enabled = !sound.enabled
    try {
      localStorage.setItem('pw-silent', sound.enabled ? '0' : '1')
    } catch {
      /* Keep the session setting. */
    }
    unlock()
    menu()
  })
  if (shrinePractice) {
    for (const [key, area] of Object.entries(shrineStarts)) {
      button('Start at ' + area.name, () => {
        const url = new URL(location.href)
        url.searchParams.set('practice', key)
        location.replace(url)
      })
    }
    return
  }
  if (practice || sidePractice || quarryPractice) {
    button(quarryPractice ? 'Restart level' : sidePractice ? 'Restart crossing' : 'Restart Geode King practice', () => location.reload())
    button('Return to saved adventure', () => location.assign(location.pathname))
    return
  }
  button('Difficulty  ·  ' + difficulties[difficultyOf(p.difficulty)].name, () =>
    chooseDifficulty('Difficulty', 'Monsters, treasure and some moving platforms change the next time you enter an area.', menu),
  )
  button('Restart adventure', () => {
    modal(
      'Start again?',
      para('This replaces your saved journey, including upgrades and lost pages.'),
      'reset',
    )
    button('Keep playing', close)
    button('Replace save', () => {
      session.p = initial()
      travel(0)
    })
  })
}

const panels = { map: showMap, menu, bag: showBag, journal: showJournal }
const shortcuts = { KeyM: 'map', KeyI: 'bag', KeyQ: 'journal', Escape: 'menu' }

export function bindMenus() {
  if (sidePractice) {
    const { name, sideView } = zones[session.p.zone]
    document.title = 'Paperworld · ' + name
    if (levels[sideView].safeFalls) $('#life').hidden = true
    for (const id of ['[data-panel="map"]', '[data-panel="bag"]']) $(id).hidden = true
    $('#quest').dataset.panel = 'menu'
    $('#quest').ariaLabel = 'Controls'
  }
  for (const el of document.querySelectorAll('[data-panel]'))
    el.onclick = () => {
      fx('click')
      panels[el.dataset.panel]()
    }
}

// Returns true if the key opened, closed or worked a panel.
export function menuKey(code) {
  const name = shortcuts[code]
  if (paused()) {
    const back = code === 'Escape' && isShown('map') && $('.map-back')
    if (back) back.click()
    else if (code === 'Escape' || (name && isShown(name))) close()
    else if (code === 'KeyE' || code === 'Enter') continuePanel()
    return true
  }
  if (!name) return false
  if (sidePractice && name !== 'menu') return true
  panels[name]()
  return true
}
