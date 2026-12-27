import './style.css'
import {
  initial,
  foes,
  zones,
  progress,
  level,
  maxHP,
  power,
  center,
  lore,
  pages,
  count,
  relics,
  accessible,
  caveEntrance,
  cloudEntrance,
  destination,
  bellOrder,
} from './story.js'
import { icons, heart } from './icons.js'
import { swordDesign, swordPreview } from './sword.js'
import { makeView } from './view.js'
import { canOpenGate } from './gate.js'
import { startBattle, dist } from './battle.js'
import { tuning } from './tuning.js'
import { difficulties, difficultyOf, setDifficulty } from './difficulty.js'
import { fx, unlock, sound } from './audio.js'
const { rewards, shop } = tuning
const $ = (s) => document.querySelector(s)
const panel = $('#panel'),
  overlay = $('#overlay'),
  task = $('#quest small'),
  interact = $('#interact'),
  notice = $('#toast')
for (const el of document.querySelectorAll('[data-icon]')) el.innerHTML = icons[el.dataset.icon]
const storage = 'paperworld-1'
const practice = new URLSearchParams(location.search).get('practice') === 'geode-king'
function load() {
  if (practice) {
    const zone = zones.findIndex(z => z.boss === 'king')
    const enemies = foes(zone)
    // Start just outside pursuit range so the player can get ready.
    const s = enemies.find(f => f.type === 'king').s - 13.5
    const knight = {
      ...initial(), zone, s, check: s, x: center(zone, s), hearts: 3, xp: 2500, damage: 5,
      flags: { '8heron': true }, marks: { [zone]: true },
      cleared: Object.fromEntries(enemies.filter(f => f.type !== 'king').map(f => [f.id, true])),
    }
    knight.hp = maxHP(knight)
    return knight
  }
  try {
    const save = JSON.parse(localStorage.getItem(storage))
    if (
      save &&
      zones[save.zone] &&
      save.flags &&
      save.hp > 0 &&
      Number.isFinite(save.x) &&
      Number.isFinite(save.s)
    ) {
      // Older saves recorded the first ember collected under one shared key.
      if (save.flags['9ember']) {
        save.flags['9ember0'] = true
        delete save.flags['9ember']
      }
      // Saves from before difficulty levels keep the balance they were played with.
      return { ...initial(), difficulty: 'easy', ...save }
    }
  } catch {
    /* A malformed save can be replaced by starting in the village. */
  }
  return initial()
}
let p = load(),
  world,
  battle,
  time = 0,
  lastClock = 0,
  lastSave = 0,
  near,
  target,
  messageTimer,
  action,
  viewName = ''
const held = new Set()
let touchX = 0,
  touchS = 0,
  attacking = false
function toast(text) {
  notice.textContent = text
  notice.style.opacity = 1
  clearTimeout(messageTimer)
  messageTimer = setTimeout(() => (notice.style.opacity = 0), 2850)
}
function save() {
  if (!practice && p.hp > 0 && !battle?.hero.fall)
    try {
      localStorage.setItem(storage, JSON.stringify(p))
    } catch {
      toast('Unable to save in this browser')
    }
  lastSave = time
}
function clearControls() {
  held.clear()
  touchX = touchS = 0
  attacking = false
  $('#stick i').style.transform = ''
}
function travel(i, s = 0) {
  close()
  p.zone = i
  p.s = s
  p.x = center(i, s)
  if (zones[i].from !== undefined || zones[i].cave || zones[i].cloud) p.marks[i] = true
  else p.unlocked = Math.max(p.unlocked, i)
  p.check = s
  p.hp = maxHP(p)
  if (s === 0) p.potions = Math.max(shop.entranceTonics, p.potions)
  start()
  fx('save')
  save()
}
function start() {
  world?.dispose()
  setDifficulty(p.difficulty)
  near = target = null
  world = makeView(p)
  battle = startBattle(p, world, win, down)
  $('h1').textContent = zones[p.zone].name
  overlay.hidden = true
  $('#hud').hidden = false
  clearControls()
  refresh()
}
function close() {
  if (p.hp === 0) return
  overlay.hidden = true
  $('#hud').hidden = false
  viewName = ''
  action = null
  clearControls()
  document.activeElement?.blur()
  lastClock = performance.now()
}
const row = (name, value) => '<div class="row"><span>' + name + '</span><b>' + value + '</b></div>'
const para = (t) => '<p>' + t + '</p>'
function button(label, fn, container = panel, disabled = false) {
  const el = document.createElement('button')
  el.textContent = label
  el.disabled = disabled
  el.onclick = () => {
    fx('click')
    fn()
  }
  container.append(el)
  return el
}
function modal(title, content, name = 'conversation', closable = true) {
  clearControls()
  viewName = name
  action = null
  overlay.hidden = false
  $('#hud').hidden = true
  const emblem = name === 'bag' ? swordPreview(p.damage) : '<div class="medal">' + icons.leaf + '</div>'
  panel.innerHTML = emblem + '<h2 id="caption">' + title + '</h2>' + content
  if (closable) button('×', close).className = 'close'
  panel.scrollTop = 0
  const cross = panel.querySelector('.close')
  cross?.setAttribute('aria-label', 'Close')
}
function dialogue(title, text, label = 'Continue', fn = close) {
  modal(title, para(text))
  action = fn
  button(label, fn).focus({ preventScroll: true })
}
function showMap() {
  modal(
    'The Folded Kingdom',
    para(
      'Travel to any place you have reached. Each journey starts at the entrance and restores your hearts.',
    ),
    'map',
  )
  const box = document.createElement('div')
  box.className = 'places'
  panel.append(box)
  zones.forEach((z, i) => {
    if (i === caveEntrance || i === cloudEntrance) {
      const heading = document.createElement('h3')
      heading.textContent = i === cloudEntrance
        ? accessible(p, i) ? 'Cloud Isles' : 'Cloud Isles · Defeat the Geode King to enter'
        : p.flags['8heron'] ? 'Crystal Caves' : 'Crystal Caves · Defeat the Heron to enter'
      box.append(heading)
    }
    button(
      (i === p.zone ? '◆ ' : z.from !== undefined ? '✦ ' : (z.cave ?? z.cloud ?? i + 1) + '. ') + z.name,
      () => travel(i),
      box,
      !accessible(p, i),
    )
  })
  panel.insertAdjacentHTML(
    'beforeend',
    '<p class="hint">Look for blue signposts in Lantern Wood, Sentinel Vale and Drowned Cloister to discover the three side routes.</p>',
  )
  button('Return to the trail', close)
}
function showJournal() {
  const [title, goal] = progress(p)
  modal(
    'Quest journal',
    '<h3>' +
      title +
      '</h3>' +
      para(goal) +
      para(direction()) +
      '<h3>The lost pages</h3>' +
      para('Recover a page from each region for Pip. ' + pages(p) + ' of 9 found.'),
    'journal',
  )
  panel.insertAdjacentHTML(
    'beforeend',
    '<h3>Hidden relics</h3>' +
      para('Explore blue signposts to earn permanent gifts. ' + relics(p).length + ' of 3 found.'),
  )
  for (const z of relics(p))
    panel.insertAdjacentHTML('beforeend', para('<b>' + z.relic + '</b> · ' + z.effect))
  lore.forEach((text, i) => {
    if (p.flags[i + 'page'])
      button(zones[i].name, () => dialogue(zones[i].name, text, 'Back to journal', showJournal))
  })
  button('World map', showMap)
  button('Close', close)
}
function potion() {
  if (!p.potions || p.hp >= maxHP(p)) return
  p.potions--
  p.hp = Math.min(maxHP(p), p.hp + shop.tonicHeal)
  fx('save')
  save()
  refresh()
}
function purchase(cost, fn) {
  if (p.coins < cost) return
  p.coins -= cost
  fn()
  save()
  refresh()
  fx('pickup')
}
function showBag() {
  const cost = shop.sharpen * p.damage
  modal(
    'Knight’s satchel',
    row('Level ' + level(p), p.xp + ' XP') +
      row('Health', p.hp + ' / ' + maxHP(p)) +
      row('Sword strength', swordDesign(p.damage).name + ' · ' + power(p)) +
      row('Gold', p.coins) +
      row('Lost pages', pages(p) + ' / 9') +
      row('Sun tonics', p.potions),
    'bag',
  )
  button(
    'Drink tonic  ·  +' + shop.tonicHeal + ' hearts',
    () => {
      potion()
      showBag()
    },
    panel,
    p.hp === maxHP(p) || !p.potions,
  )
  if (p.damage < shop.maxDamage)
    button(
      'Sharpen blade  ·  ' + cost + ' gold',
      () => {
        purchase(cost, () => p.damage++)
        showBag()
      },
      panel,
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
      panel,
      p.coins < shop.heart,
    )
  button(
    'Buy tonic  ·  ' + shop.tonic + ' gold',
    () => {
      purchase(shop.tonic, () => p.potions++)
      showBag()
    },
    panel,
    p.coins < shop.tonic,
  )
  button('Back to the trail', close)
}
function chooseDifficulty(title, text, done) {
  const current = difficultyOf(p.difficulty)
  modal(title, para(text), 'difficulty')
  function choose(name) {
    p.difficulty = name
    // Areas without monsters, like the village, can change straight away.
    if (!world.enemies.length) setDifficulty(name)
    save()
    done()
  }
  action = () => choose(current)
  for (const [name, { name: label, summary }] of Object.entries(difficulties)) {
    const el = button((name === current ? '◆ ' : '') + label, () => choose(name))
    el.insertAdjacentHTML('afterend', '<p class="hint">' + summary + '</p>')
    if (name === current) el.focus({ preventScroll: true })
  }
}
function menu() {
  modal(
    'Paperworld',
    row('Move', 'WASD or arrows') +
      row('Speak or interact', 'E or Enter') +
      row('Swing sword', 'J or click') +
      row('Dodge', 'Space') +
      row('Drink tonic', 'H') +
      row('Map, satchel, journal', 'M, I, Q') +
      '<p class="hint">Hold attack for repeated strikes. Dodge out of red circles and sidestep the Bramble Boar’s red path. Strike while it recovers. Dodge spider webs, which pin you in place and stop your sword. Hit Bats as they swoop low or roll past them. Progress saves in this browser.</p>' +
      (zones[p.zone].cave ? '<p class="hint">Sidestep when a Cinder Cap swells. Roll as a Quartz Crab drops its claws, then strike between the shards. When the Geode King shakes the cave, get clear of the red circles before the stalactites land.</p>' : '') +
      (zones[p.zone].cloud ? '<p class="hint">Walk around gaps. A fall costs one heart, even while rolling. Sidestep the Gale Ram’s gust and the Razor Swift’s dive. Leave the red circle before a Storm Jelly strikes. The Tempest Roc alternates gusts and volleys of feathers.</p>' : ''),
    'menu',
  )
  button('Resume', close)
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
  if (practice) {
    button('Restart Geode King practice', () => location.reload())
    button('Return to saved adventure', () => location.assign(location.pathname))
    return
  }
  button('Difficulty  ·  ' + difficulties[difficultyOf(p.difficulty)].name, () =>
    chooseDifficulty('Difficulty', 'Monsters and treasure change the next time you enter an area.', menu),
  )
  button('Restart adventure', () => {
    modal(
      'Start again?',
      para('This replaces your saved journey, including upgrades and lost pages.'),
      'reset',
    )
    button('Keep playing', close)
    button('Replace save', () => {
      p = initial()
      travel(0)
    })
  })
}
const panels = { map: showMap, menu, bag: showBag, journal: showJournal }
for (const el of document.querySelectorAll('[data-panel]'))
  el.onclick = () => {
    fx('click')
    panels[el.dataset.panel]()
  }
overlay.addEventListener('click', (e) => {
  if (e.target === overlay) close()
})
function gain(n) {
  const before = level(p)
  p.xp += n
  if (level(p) > before) {
    p.hp = maxHP(p)
    fx('level')
    toast('Level ' + level(p) + '  ·  Hearts restored')
  }
}
function win(f) {
  const { gold, xp } = tuning.enemies[f.type]
  const { emberVictories, emberHeal } = tuning.relics
  p.cleared[f.id] = true
  p.coins += gold
  if (p.flags['Ember brooch'] && Object.keys(p.cleared).length % emberVictories === 0)
    p.hp = Math.min(maxHP(p), p.hp + emberHeal)
  gain(f.boss ? xp : xp + p.zone)
  if (f.boss) {
    p.flags[p.zone + f.type] = true
    if (f.type === 'heron') {
      dialogue(
        'The fallen crown',
        'The last feather falls. A small shadow flutters beneath it, free of the ink at last. Take the crown home to Bram and bring the sun back to the valley.',
        'Travel to Badger Village',
        () => travel(0),
      )
      button('Explore the Crystal Caves', () => travel(caveEntrance))
    } else if (f.type === 'king' && practice) {
      dialogue('Geode King defeated', 'Practice complete. Your saved adventure is unchanged.', 'Fight again', () => location.reload())
      button('Return to saved adventure', () => location.assign(location.pathname))
    } else if (f.type === 'king') {
      dialogue('Crystal Caves complete', 'The Geode King shatters into a shower of quartz. You earned ' + gold + ' gold. The arch ahead leads to the Cloud Isles. Walk around the gaps and sidestep the Gale Ram’s gusts.')
      button('Continue to Cloudbell Walk', () => travel(cloudEntrance))
    } else if (f.type === 'roc') {
      dialogue('Cloud Isles complete', 'The wind drops. A single golden feather drifts down through the clouds. You earned ' + gold + ' gold. The arch ahead leads home to Badger Village.')
    } else {
      dialogue(
        'The Gilded Hart',
        'The Hart bends its golden antlers. A voice rumbles from the stone above you. “My watch is over, little knight. Take the garden path.” You found ' + gold + ' gold.',
      )
    }
  }
  save()
}
function down() {
  modal(
    'A crease in the tale',
    para('The valley still needs its knight. Your treasures and victories are safe.'),
    'down',
    false,
  )
  action = () => {
    p.hp = maxHP(p)
    p.potions = Math.max(p.potions, shop.entranceTonics)
    travel(p.zone, p.check)
  }
  button('Rise at the last checkpoint', action).focus()
}
function interactWith(o) {
  if (!o || battle.hero.fall) return
  const i = p.zone,
    t = o.type,
    f = p.flags
  fx('click')
  if (t === 'bram') {
    if (f['8heron'] && !p.finished) {
      p.finished = true
      p.coins += rewards.returnCrown.gold
      fx('level')
      dialogue(
        'A new dawn',
        'Bram taps the crown once with his hammer. A hundred golden sparks rise over the village. As the sun climbs out of the hills, the shadow of a great bird passes over your red hood. The valley is yours to explore. You earned ' + rewards.returnCrown.gold + ' gold.',
        'Continue exploring',
      )
    } else if (!f.bram) {
      f.bram = true
      p.coins += rewards.meetBram.gold
      gain(rewards.meetBram.xp)
      dialogue(
        'Bram the blacksmith',
        '“See that sun? It hasn’t moved for seven days. The Crowned Heron has stolen the dawn. Ring the brass bell at the far end of our village to open the forest road. Here, take eight gold for the journey.”',
        'I’ll find the dawn',
        () =>
          chooseDifficulty(
            'The road ahead',
            '“One more thing. How fierce are the beasts out there, would you say?” You can change this later from the pause menu.',
            close,
          ),
      )
    } else
      dialogue(
        'Bram the blacksmith',
        p.finished
          ? '“I thought I’d forgotten what morning smelled like. Warm bread and woodsmoke. Thank you, little knight.”'
          : '“Your satchel holds my sharpening stone. Spend gold there to temper your blade. Beyond the village, keep an eye on the ground for the warning of a strike.”',
        'Open satchel',
        showBag,
      )
  } else if (t === 'pip') {
    if (pages(p) === 9 && !f.pip) {
      f.pip = true
      p.damage++
      gain(rewards.allPages.xp)
      dialogue(
        'Pip the bookbinder',
        '“Every page, all the way back to the first crease! I’ve folded a new edge for your blade. It will strike one point harder.”',
      )
    } else
      dialogue(
        'Pip the bookbinder',
        f.pip
          ? '“All nine pages are safe. A proper ending at last!”'
          : '“The wind ripped nine pages out of my book. A red seal holds each one shut. Find one in every region and I’ll bind them into an edge for your sword.”',
        'View journal',
        showJournal,
      )
  } else if (t === 'well') {
    p.hp = maxHP(p)
    p.check = Math.max(0, o.s - 2.8)
    p.potions = Math.max(shop.fountainTonics, p.potions)
    toast('Checkpoint saved  ·  Hearts and tonics restored')
    fx('save')
  } else if (t === 'chest') {
    f[o.id] = true
    p.potions++
    p.coins += rewards.chest.gold
    gain(rewards.chest.xp)
    fx('pickup')
    toast('Treasure  ·  ' + rewards.chest.gold + ' gold and a sun tonic')
  } else if (t === 'page') {
    f[o.id] = true
    gain(rewards.page.xp)
    dialogue('Lost page ' + (i + 1) + ' of 9', lore[i])
  } else if (t === 'bell') {
    if (!f.bram) toast('Find Bram near the village entrance first')
    else {
      f.bell = true
      fx('bell')
      toast('The road to Lantern Wood is open')
    }
  } else if (t === 'fork') {
    const branch = zones[o.n]
    dialogue(
      branch.name,
      'A hidden trail winds away from the main road. ' +
        branch.goal +
        ' to earn the ' +
        branch.relic +
        '. ' +
        branch.effect,
      'Take the side trail',
      () => travel(o.n),
    )
    button('Stay here', close)
  } else if (t === 'lamp' || t === 'letter' || t === 'ember') {
    f[o.id] = true
    gain(rewards.questItem.xp)
    fx('pickup')
    toast(
      count(p, t) === 3
        ? 'The way ahead is open'
        : t === 'letter'
          ? 'A lost letter recovered'
          : i === 9
            ? 'An ember rescued'
            : i === 6
              ? 'An ink lantern fades'
              : 'A lantern lit',
    )
  } else if (t === 'chime') {
    fx('bell', [0, 293, 440, 659][o.n])
    if (bellOrder(i, count(p, t)) === o.n) {
      f[o.id] = true
      toast(count(p, t) === 3 ? 'The bells awaken the path' : 'The valley echoes  ·  ' + count(p, t) + ' / 3')
    } else {
      for (let j = 0; j < 3; j++) delete f[i + t + j]
      toast('Try again  ·  Begin with the ' + (i === 10 ? 'smallest' : 'largest') + ' bell')
    }
  } else if (t === 'gate') {
    const branch = zones[i]
    if (!canOpenGate(p)) {
      toast(progress(p)[1])
      return
    }
    if (branch.from !== undefined) {
      const back = () => travel(branch.from, zones[branch.from].points.find((a) => a[0] === 'fork')[2])
      if (f[branch.relic]) {
        back()
        return
      }
      f[branch.relic] = true
      gain(rewards.relic.xp)
      fx('level')
      dialogue(
        branch.relic,
        branch.effect + ' This gift stays with you for the rest of the adventure.',
        'Return to ' + zones[branch.from].name,
        back,
      )
      save()
      return
    }
    travel(destination(i))
    return
  }
  world.spark(o.x, o.s)
  refresh()
  save()
}
function direction() {
  if (!target) return p.flags['8heron'] && !p.finished ? 'Travel home using the map.' : ''
  const delta = target.s - p.s
  return Math.abs(delta) < 2.5
    ? Math.abs(target.x - p.x) < 2
      ? 'You’re here.'
      : target.x > p.x
        ? 'Look to your right.'
        : 'Look to your left.'
    : Math.round(Math.abs(delta)) + ' paces ' + (delta < 0 ? 'back toward the entrance.' : 'up the path.')
}
function setText(el, value) {
  if (el.textContent !== String(value)) el.textContent = value
}
function refresh() {
  const [name, goal, type] = progress(p),
    i = p.zone
  const options =
    type === 'enemy' || zones[i].boss === type
      ? world.enemies.filter((f) => f.hp && (type === 'enemy' ? f.type !== 'bat' : f.type === type))
      : world.items.filter(
          (o) =>
            o.type === type &&
            !p.flags[o.id] &&
            (o.type !== 'chime' || o.n === bellOrder(i, count(p, 'chime'))),
        )
  target = options.sort((a, b) => dist(a, p) - dist(b, p))[0]
  setText($('#quest b'), name)
  let hint = ''
  if (target && target.s < p.s - 2.2) hint = '  ·  ↓ ' + Math.round(p.s - target.s) + ' m'
  if (!target && type === 'bram') hint = '  ·  Map'
  setText(task, goal + hint)
  setText($('#level'), level(p))
  setText($('#coins'), p.coins)
  const hearts = $('#hearts'),
    max = maxHP(p)
  if (hearts.childElementCount !== max) hearts.innerHTML = heart.repeat(max)
  Array.from(hearts.children).forEach((el, j) => el.classList.toggle('lost', j >= p.hp))
  const current = level(p)
  $('#xp').style.width = ((p.xp / tuning.knight.levelXP - (current - 1) ** 2) / (2 * current - 1)) * 100 + '%'
  const boss = world.enemies.find((f) => f.boss && f.hp && dist(f, p) < 14)
  $('#boss').hidden = !boss
  $('#location').hidden = !!boss
  // Leave the ground clear while the knight is choosing a safe landing.
  $('#quest').hidden = !!boss?.rockfall
  $('#guide').hidden = !!boss?.rockfall
  if (boss) {
    setText($('#boss span'), zones[i].bossName)
    $('#boss i').style.width = (boss.hp / boss.max) * 100 + '%'
  }
  const verbs = {
    bram: 'Talk to Bram',
    pip: 'Talk to Pip',
    bell: 'Ring bell',
    well: 'Rest at fountain',
    lamp: i === 6 ? 'Silence lantern' : 'Light lantern',
    page: 'Read lost page',
    chest: 'Open chest',
    chime: 'Ring bell',
    gate: 'Enter ' + zones[destination(i)]?.name,
    letter: 'Take letter',
  }
  verbs.fork = 'Read blue signpost'
  verbs.ember = 'Gather ember'
  if (zones[i].from !== undefined)
    verbs.gate = p.flags[zones[i].relic] ? 'Return to main road' : 'Claim relic'
  if (!canOpenGate(p, type)) verbs.gate = 'Check locked gate'
  near = world.items
    .filter(
      (o) =>
        verbs[o.type] &&
        (!p.flags[o.id] || o.type === 'bram' || o.type === 'pip') &&
        dist(o, p) < (o.type === 'well' ? 3.2 : o.type === 'gate' ? zones[i].width : 2.55),
    )
    .sort((a, b) => dist(a, p) - dist(b, p))[0]
  interact.hidden = !near
  if (near && interact.dataset.action !== verbs[near.type]) {
    interact.dataset.action = verbs[near.type]
    interact.innerHTML = '<kbd>E</kbd> ' + verbs[near.type]
  }
}
function simulate(dt) {
  const [x, s] = input()
  battle.tick(dt, x, s, held.has('KeyJ') || attacking)
  if (!overlay.hidden) return
  if (battle.hero.fall) {
    interact.hidden = true
    return
  }
  for (const o of world.items) {
    if (o.type === 'coin' && !p.flags[o.id] && dist(p, o) < 1.33) {
      p.flags[o.id] = true
      p.coins += rewards.coin
      fx('pickup')
      world.spark(o.x, o.s, 1, 4)
    }
  }
  refresh()
  if (time - lastSave > 2.2) save()
}
function input() {
  let x =
    touchX +
    (held.has('KeyD') || held.has('ArrowRight') ? 1 : 0) -
    (held.has('KeyA') || held.has('ArrowLeft') ? 1 : 0)
  let s =
    touchS +
    (held.has('KeyW') || held.has('ArrowUp') ? 1 : 0) -
    (held.has('KeyS') || held.has('ArrowDown') ? 1 : 0)
  const len = Math.max(1, Math.hypot(x, s))
  return [x / len, s / len]
}
interact.onclick = () => {
  interact.blur()
  interactWith(near)
}
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return
  unlock()
  const code = e.code
  if (code === 'Tab') return
  if ((code === 'Space' || code === 'Enter') && e.target.tagName === 'BUTTON' && !e.repeat) return
  if (code === 'Space' || code.startsWith('Arrow') || code === 'Enter') e.preventDefault()
  if (e.repeat) return
  const page = { KeyM: 'map', KeyI: 'bag', KeyQ: 'journal', Escape: 'menu' }[code]
  if (!overlay.hidden) {
    if (code === 'Escape' || page === viewName) close()
    else if (code === 'KeyE' || code === 'Enter') action?.()
    return
  }
  if (page) {
    panels[page]()
    return
  }
  held.add(code)
  if (code === 'Space') battle.dodge(...input())
  if (code === 'KeyJ') battle.attack()
  if (code === 'KeyH') potion()
  if (code === 'KeyE' || code === 'Enter') interactWith(near)
})
window.addEventListener('keyup', (e) => held.delete(e.code))
window.addEventListener('pointerdown', unlock)
for (const el of [$('#scene'), $('#hit')]) {
  el.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || !overlay.hidden) return
    el.setPointerCapture(e.pointerId)
    attacking = true
    battle.attack()
  })
  el.addEventListener('lostpointercapture', () => (attacking = false))
}
$('#roll').onpointerdown = () => battle.dodge(...input())
const stick = $('#stick')
function joystick(e) {
  const b = stick.getBoundingClientRect(),
    x = e.clientX - b.x - b.width / 2,
    y = e.clientY - b.y - b.height / 2
  const d = Math.max(35, Math.hypot(x, y))
  touchX = x / d
  touchS = -y / d
  $('#stick i').style.transform = 'translate(' + touchX * 34 + 'px,' + -touchS * 34 + 'px)'
}
stick.onpointerdown = (e) => {
  stick.setPointerCapture(e.pointerId)
  joystick(e)
}
stick.onpointermove = (e) => {
  if (stick.hasPointerCapture(e.pointerId)) joystick(e)
}
stick.onlostpointercapture = () => {
  touchX = touchS = 0
  $('#stick i').style.transform = ''
}
window.addEventListener('blur', () => {
  clearControls()
  save()
})
window.addEventListener('pagehide', save)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    clearControls()
    save()
    if (overlay.hidden) menu()
  }
})

function loop(now) {
  let elapsed = Math.min(0.15, Math.max(0, (now - lastClock) / 1000))
  lastClock = now
  if (overlay.hidden) {
    time += elapsed
    let remaining = elapsed
    while (remaining > 0 && overlay.hidden) {
      const step = Math.min(0.033, remaining)
      simulate(step)
      remaining -= step
    }
    world.draw(elapsed, time, battle.hero, target)
    $('#loading').hidden = true
  }
  requestAnimationFrame(loop)
}
start()
if (practice) toast('Practice · Move forward to challenge the Geode King')
requestAnimationFrame(loop)
