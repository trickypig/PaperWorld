import { fx } from '../audio.js'
import { dist } from '../battle.js'
import { canOpenGate } from '../gate.js'
import { beaten, bellOrder, count, destination, maxHP, pages, pageTotal, progress, zones } from '../story.js'
import { tuning } from '../tuning.js'
import { refresh } from './hud.js'
import { travel } from './journey.js'
import { chooseDifficulty, showBag, showJournal } from './menus.js'
import { button, close, dialogue } from './panel.js'
import { gain } from './rewards.js'
import { save, session } from './session.js'
import { riverPractice } from './save.js'
import { toast } from './toast.js'

const { rewards, shop } = tuning

function bram() {
  const { p } = session,
    f = p.flags
  if (beaten(p, 'heron') && !p.finished) {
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
}

function pip() {
  const { p } = session,
    f = p.flags
  if (pages(p) === pageTotal && !f.pip) {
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
}

function well(o) {
  const { p } = session
  p.hp = maxHP(p)
  p.check = Math.max(0, o.s - 2.8)
  p.potions = Math.max(shop.fountainTonics, p.potions)
  toast('Checkpoint saved  ·  Hearts and tonics restored')
  fx('save')
}

function chest(o) {
  const { p } = session,
    f = p.flags
  f[o.id] = true
  p.potions++
  p.coins += rewards.chest.gold
  gain(rewards.chest.xp)
  fx('pickup')
  toast('Treasure  ·  ' + rewards.chest.gold + ' gold and a sun tonic')
}

function page(o) {
  const { p } = session,
    i = p.zone,
    f = p.flags
  f[o.id] = true
  gain(rewards.page.xp)
  dialogue('Lost page ' + (i + 1) + ' of ' + pageTotal, zones[i].lore)
}

function bell() {
  const { p } = session,
    f = p.flags
  if (!f.bram) toast('Find Bram near the village entrance first')
  else {
    f.bell = true
    fx('bell')
    toast('The road to Lantern Wood is open')
  }
}

function fork(o) {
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
}

function collect(o) {
  const { p } = session,
    i = p.zone,
    f = p.flags,
    t = o.type
  f[o.id] = true
  gain(rewards.questItem.xp)
  fx('pickup')
  toast(
    count(p, t) === 3
      ? 'The way ahead is open'
      : t === 'letter'
        ? 'A lost letter recovered'
        : t === 'ember'
          ? 'An ember rescued'
          : zones[i].inkLamps
            ? 'An ink lantern fades'
            : 'A lantern lit',
  )
}

function chime(o) {
  const { p } = session,
    i = p.zone,
    f = p.flags,
    t = o.type
  fx('bell', [0, 293, 440, 659][o.n])
  if (bellOrder(i, count(p, t)) === o.n) {
    f[o.id] = true
    toast(count(p, t) === 3 ? 'The bells awaken the path' : 'The valley echoes  ·  ' + count(p, t) + ' / 3')
  } else {
    for (let j = 0; j < 3; j++) delete f[i + t + j]
    toast('Try again  ·  Begin with the ' + (zones[i].highBellFirst ? 'smallest' : 'largest') + ' bell')
  }
}

function gate() {
  const { p } = session,
    i = p.zone,
    f = p.flags
  const branch = zones[i]
  if (!canOpenGate(p)) {
    toast(progress(p)[1])
    return true
  }
  if (branch.from !== undefined) {
    const back = () => travel(branch.from, zones[branch.from].points.find((a) => a[0] === 'fork')[2])
    if (f[branch.relic]) {
      back()
      return true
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
    return true
  }
  travel(destination(i))
  return true
}

// What E does to each type of item. The prompts are in quest.js. An interaction that leaves
// the area or changes nothing returns true to skip the sparkle and save that follow.
const interactions = {
  bram,
  pip,
  well,
  chest,
  page,
  bell,
  fork,
  lamp: collect,
  letter: collect,
  ember: collect,
  chime,
  gate,
}

export function interactWith(o) {
  if (!o || session.battle.hero.fall) return
  if (zones[session.p.zone].sideView) {
    if (o.type === 'bell') return session.battle.attack()
    if (riverPractice) return location.reload()
  }
  fx('click')
  if (interactions[o.type]?.(o)) return
  session.world.spark(o.x, o.s)
  refresh()
  save()
}

// Coins are picked up by walking over them.
export function collectCoins() {
  const { p, world } = session
  for (const o of world.items) {
    if (o.type === 'coin' && !p.flags[o.id] && dist(p, o) < 1.33) {
      p.flags[o.id] = true
      p.coins += rewards.coin
      fx('pickup')
      world.spark(o.x, o.s, 1, 4)
    }
  }
}
