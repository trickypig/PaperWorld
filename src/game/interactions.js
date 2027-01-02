import { askOona, litStars } from '../clearings/highland/area.js'
import { fx } from '../audio.js'
import { dist } from '../battle.js'
import { exits } from '../clearings/layout.js'
import { canOpenGate } from '../gate.js'
import { beaten, bellOrder, count, destination, maxHP, pages, pageTotal, progress, rest, smithFound, smithTotal, zones } from '../story.js'
import { tuning } from '../tuning.js'
import { refresh } from './hud.js'
import { followPath, travel } from './journey.js'
import { repaired, thank } from '../millRepair.js'
import { open } from '../clearings/wheatfields/letters.js'
import { millLevels } from '../mosswater.js'
import { jammed } from '../clearings/post/layout.js'
import { milestones } from '../passages/soddenMile/area.js'
import { sedgeSays, teaselSays } from '../clearings/rushlightLanding/people.js'
import { notice, withySays } from '../clearings/longPunt/people.js'
import { daceSays, ledger, snailSays } from '../clearings/postmansFord/people.js'
import { sealedLetter } from './quest.js'
import { chooseDifficulty, showBag, showJournal } from './menus.js'
import { button, close, dialogue } from './panel.js'
import { save, session } from './session.js'
import { sidePractice } from './save.js'
import { toast } from './toast.js'

const { rewards } = tuning

function bram() {
  const { p } = session,
    f = p.flags
  if (beaten(p, 'heron') && !p.finished) {
    p.finished = true
    p.coins += rewards.returnCrown.gold
    fx('triumph')
    dialogue(
      'A new dawn',
      'Bram taps the crown once with his hammer. A hundred golden sparks rise over the village. As the sun climbs out of the hills, the shadow of a great bird passes over your red hood. The valley is yours to explore. You earned ' + rewards.returnCrown.gold + ' gold.',
      'Continue exploring',
    )
  } else if (!f.bram) {
    f.bram = true
    p.coins += rewards.meetBram.gold
    dialogue(
      'Bram the blacksmith',
      '“Seventh morning. Sun hasn’t moved an inch. If you’re heading east, the road through Cider Gate leads to Lantern Wood. Here, take eight gold for the journey.”',
      'I’ll keep an eye out',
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
    dialogue(
      'Pip the bookbinder',
      '“Every page, all the way back to the first crease! I’ve folded a new edge for your blade. It will strike one point harder.”',
    )
  } else if (smithFound(p).length && !f.pipSmith) {
    f.pipSmith = true
    const found = smithFound(p), left = smithTotal - found.length
    dialogue(
      'Pip the bookbinder',
      '“A red anvil! I haven’t seen that seal since I was small. The old smith wrote three letters, and the post never got through. ' + (left > 1 ? found[0].about + ' Find the other two' : 'You’ve two of them already. Find the last') + ', and I can bind them into a pattern that Bram could forge.”',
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
  rest(p, o)
  toast('Checkpoint saved  ·  Hearts and tonics restored')
  fx('save')
}

function chest(o) {
  const { p } = session,
    f = p.flags
  f[o.id] = true
  p.potions++
  p.coins += rewards.chest.gold
  fx('pickup')
  toast('Treasure  ·  ' + rewards.chest.gold + ' gold and a sun tonic')
}

// Leave the apple on its stump until the knight needs it.
function apple(o) {
  const { p } = session
  if (p.hp >= maxHP(p)) {
    toast('Save it for when you’re hurt')
    return true
  }
  p.flags[o.id] = true
  p.hp = maxHP(p)
  fx('save')
  toast('Sweet and cold  ·  Hearts restored')
}

function page(o) {
  const { p } = session,
    i = p.zone,
    f = p.flags
  f[o.id] = true
  dialogue('Lost page ' + (i + 1) + ' of ' + pageTotal, zones[i].lore)
}

function smithLetter(flag) {
  const { p } = session, found = smithFound(p), { name, text } = found.find(o => o.flag === flag)
  dialogue(name, text + ' You keep it in your journal. Smith’s letters: ' + found.length + ' of ' + smithTotal + '.')
}

// One mailbox hides a letter. Its door won't open by hand.
function mailbox(o) {
  const { p } = session
  if (sealedLetter(p, o)) {
    p.flags.smithFold = true
    fx('pickup')
    smithLetter('smithFold')
    return
  }
  toast(o.n === jammed && !p.flags.postbox
    ? 'Stuck fast. The door strains whenever the wind pulls at it'
    : 'Empty, apart from a few leaves')
  return true
}

function bell() {
  session.p.flags.bell = true
  fx('bell')
  toast('The market bell echoes across the valley')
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
    fx('triumph')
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

// Its picture comes up on the sheet beside it, or its smoke goes up into a nest. See clearings/rushlightLanding,
// clearings/heronry and passages/soddenMile.
function rush(o) {
  const { p } = session
  p.flags[o.id] = true
  fx('flare')
  toast((zones[p.zone].clearing ?? zones[p.zone].passage).caught(p))
}

// They can be read again, so the flag isn't the item's own.
function drafts() {
  session.p.flags.heronDrafts = true
  dialogue('What the nest is lined with', 'It’s too small for anybody grown. Somebody has lined it with paper, a great deal of it, all in the same careful hand. “Please stay.” “Would you consider staying.” “If it’s something I did.” None of them gets as far as a second line.', 'Put them back')
  save()
  return true
}

function milestone(o) {
  dialogue('A milestone', milestones[+o.id.replace(/^.*milestone/, '')], 'Walk on')
  return true
}

function sedge() {
  const { flags } = session.p, { text, gift } = sedgeSays(flags)
  if (gift) {
    flags.rushBundle = true
    fx('triumph')
  }
  dialogue('Sedge the papermaker', text + (gift ? ' You have a bundle of rushes.' : ''))
  return !gift
}

function teasel(o) {
  const { flags } = session.p
  dialogue('Teasel', teaselSays(flags))
  flags.metTeasel = true
  save()
  return true
}

// Mr. Dace, at whatever point of his round he has got to. See clearings/postmansFord.
function dace() {
  const { p } = session, { text, ask, sets, no, then, toast: told, gold } = daceSays(p.flags)
  const agree = () => {
    p.flags[sets] = true
    if (gold) p.coins += rewards.relief.gold
    fx(gold ? 'triumph' : 'pickup')
    if (told) toast(told)
    save()
    refresh()
  }
  if (ask) {
    dialogue('Mr. Dace', text, ask, () => {
      close()
      agree()
      if (then) dialogue('Mr. Dace', then)
    })
    button(no, close)
  } else {
    dialogue('Mr. Dace', text)
    if (sets) agree()
  }
  return true
}

function snail(o) {
  session.p.flags[o.id] = true
  fx('pickup')
  dialogue('The snail’s letter', snailSays)
}

// It lies open, so it can be read again.
function readLedger() {
  session.p.flags['60read'] = true
  dialogue('The ledger', ledger, 'Leave it open')
  save()
  return true
}

function sealed(o) {
  session.p.flags[o.id] = true
  fx('pickup')
  smithLetter(o.id)
}

// The same as a fountain, with a lid on.
function kettle(o) {
  rest(session.p, o)
  fx('save')
  toast('A proper cup of tea  ·  Checkpoint saved, hearts and tonics restored')
}

// She winds the punts back up to the herons, with anybody who's in them. See clearings/longPunt.
function withy() {
  const { p } = session, { text, ask, sets, no, gold } = withySays(p.flags)
  if (sets) p.flags[sets] = true
  if (gold) p.coins += rewards.cleanPunt.gold
  fx(gold ? 'triumph' : 'click')
  if (ask) {
    dialogue('Withy', text, no)
    button(ask, () => followPath(exits(p.zone).find(way => way.path === 'inkChannel')))
  } else dialogue('Withy', text)
  save()
  refresh()
  return true
}

// What E does to each type of item. The prompts are in quest.js. An interaction that leaves
// the area or changes nothing returns true to skip the sparkle and save that follow.
const interactions = {
  path(o) {
    followPath(o)
    return true
  },
  bram,
  pip,
  grate() {
    dialogue('Through the grate', 'The red silk runs tight around the axle. In the dark between two bars you can just make out the gold stitches. “FIRST PRIZE.” One good cut would free it.')
    return true
  },
  boat(o) {
    dialogue('A paper boat', 'It’s a letter, folded from an old flour bill. The ink has run a little. “' + open(session.p, session.battle.hero, o) + '”', 'Let it sail on')
  },
  starfall(o) {
    session.p.flags[o.id] = true
    dialogue('Starfall Cellar', 'A miller carved a line for each dawn. The last line trails off under a pair of wings. “I ground the stars as always. But when I opened the shutters, a shadow had stolen the sun’s next step.”')
  },
  miller() {
    const { p } = session, mended = repaired(p), gold = thank(p)
    if (gold) {
      fx('triumph')
      dialogue('The miller', '“You cut it loose! Listen to her turn! I’d have been folding apologies until spring. Here, you’ve earned this.” You earned ' + gold + ' gold.')
      return
    }
    if (p.zone === millLevels.grindingFloor.id) {
      const stardust = p.flags['40stardust']
      dialogue(
        'The miller',
        mended && stardust
          ? '“Mind your fingers, the stones are awake. No stars to grind yet, but there’s wheat enough to be getting on with.”'
          : stardust
          ? '“So that’s where the last one went! We used to sweep up a barrowful every autumn. My grandmother ground them into gold, and by morning it was in every sunrise from here to the sea.”'
          : (mended ? '“Listen to them go! ' : '“Quiet, isn’t it? With the wheel stuck, nothing turns. ') + 'These middle stones used to grind fallen stars into gold. None have come down the chute since the sun stopped, but something still rattles in the spout. Give it a good knock.”',
      )
      return true
    }
    dialogue(
      'The miller',
      mended ? '“Listen to that! She’s turning! Flour by noon and pies by supper. I can stop folding apologies.”' :
      '“First prize for the baker’s pie! I hung the sash out of the loft to celebrate. One gust and the wheel ate the whole thing. Have any of my apologies reached the village? I’ve folded twelve so far. It’s pulled tight at the hub, up by the loft bell and down at the grate. One cut anywhere would do it.”',
    )
    return true
  },
  oona() {
    fx('hoot')
    dialogue('Oona, the night watch', askOona(session.p.flags))
  },
  waystar(o) {
    const { flags } = session.p
    flags[o.id] = true
    if (litStars(flags) === 2) {
      fx('bell')
      toast('Little bells answer from the White Road')
    } else {
      fx('clink')
      toast('One more star across the square')
    }
  },
  snowbells() {
    session.p.flags.snowbells = true
    fx('bell')
    dialogue('The first snow', 'Three small bells answer from the other side of the stream. In the new light you can make out a line of pawprints. Someone doubled back to wait for a friend.')
  },
  cairn() {
    session.p.flags.lakeSeen = true
    fx('bell')
    dialogue('The sleeping lake', 'A brass bell lies just under the ice. There’s a wheel stamped on its side, with a little nick in the rim. You can feel the low note of it through your boots.')
  },
  sunLeaf() {
    session.p.flags.sunLeaf = true
    fx('pickup')
    dialogue('A letter in gold', 'The leaf is folded twice. Against the light, a line of tiny pawprints runs up its stem. At the tip, in a child’s hand, “Wait for me where the snow begins.”', 'Keep the leaf')
  },
  guardian() {
    const { p } = session
    p.flags.metFox = true
    if (!p.flags.sunLeaf) {
      dialogue('The folded fox', '“I used to have a name. I put it somewhere safe.” One ear turns toward the water. “Would you look under the old maple for me? The one on the east bank.”')
    } else if (!p.flags.foxMemory) {
      p.flags.foxMemory = true
      fx('bell')
      dialogue('The way to Frostpeak', '“That’s my writing! I used to walk the little ones home through the snow.” The fox holds the leaf to a lantern. One by one, lights climb the hill between the pines. “I remember every turn.”', 'Watch the lights')
    } else {
      dialogue('The folded fox', '“Still no name. But if you ever find the bookbinder’s list in the Starlit Archive, look for a pawprint by the first letter. I was very small.”')
    }
  },
  sundial() {
    dialogue('The camp sundial', 'The shadow lies where it lay seven days ago, a finger’s width short of a small inlaid star. Around the rim someone has carved, “When the long hand touches the little star, look beneath the mountain.”')
    return true
  },
  miner() {
    const { flags } = session.p
    const slide = flags['47bell'] ? ' And the ore slide’s running again! I can hear the tub from my bunk.”'
      : ' And don’t wait for a ride up the ore slide. Somebody left the tub on the ridge with its brake on.”'
    if (flags.foremanResting) {
      dialogue('The last miner in camp', '“He sat down? I’d forgotten he could bend his knees. I’ll take him his lunch.' + slide)
      return true
    }
    dialogue('The last miner in camp', '“Everyone else went home. Can’t say I blame them. The dial says it’s still the middle of the shift, and nobody has rung the bell to end it. So the stone workers down there keep digging. The rails lead on to Boulder Run. Wait for green before crossing a chute, and jump the gaps between the striped boards.' + slide)
    return true
  },
  foreman() {
    const flags = session.p.flags
    const warn = () => dialogue('The Last Foreman', '“Funny thing about that last tunnel. We could hear someone digging back.”')
    if (flags.foremanBoots) warn()
    else {
      dialogue('Foreman’s Boots', '“Here. Take these. I’ve been on my feet long enough.” His boots are lined with gold foil. They shorten the distance a blow can shove you.', 'Take the boots', () => {
        flags.foremanBoots = true
        fx('pickup')
        save()
        warn()
      })
      button('Leave them with him', warn)
    }
    return true
  },
  rush,
  drafts,
  milestone,
  sedge,
  teasel,
  dace,
  snail,
  ledger: readLedger,
  sealed,
  kettle,
  withy,
  notice() {
    dialogue('Painted on a board', notice)
    return true
  },
  mooring() {
    session.battle.hero.punt.castOff()
    return true
  },
  well,
  threadHook(o) {
    o.pull()
    return true
  },
  chest,
  apple,
  page,
  bell,
  fork,
  mailbox,
  lamp: collect,
  letter: collect,
  ember: collect,
  chime,
  gate,
}

export function interactWith(o) {
  if (!o || session.battle.hero.fall) return
  if (zones[session.p.zone].sideView) {
    if (o.type === 'bell' && !session.battle.hero.won || o.type === 'kiln') return session.battle.attack()
    if (sidePractice && o.type !== 'chest') return location.reload()
  }
  fx('click')
  if (interactions[o.type]?.(o)) return
  session.world.spark(o.x, o.s)
  refresh()
  save()
}

// Walk over a pickup. Heart pieces are keepsakes, separate from healing and shop upgrades.
export function collectPickups() {
  const { p, world, battle } = session
  for (const o of world.items) {
    if (p.flags[o.id]) continue
    if (o.type === 'heartPiece' && !battle.hero.height && dist(p, o) < 0.89) {
      p.flags[o.id] = true
      p.heartPieces = (p.heartPieces ?? 0) + 1
      fx('pickup')
      world.spark(o.x, o.s)
      toast('Heart piece found')
      save()
    } else if (o.type === 'coin' && dist(p, o) < 1.33) {
      p.flags[o.id] = true
      p.coins += rewards.coin
      fx('pickup')
      world.spark(o.x, o.s, 1, 4)
    }
  }
}
