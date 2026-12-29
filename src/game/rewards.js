import { fx } from '../audio.js'
import { checkpoint, entrance, maxHP } from '../story.js'
import { tuning } from '../tuning.js'
import { travel } from './journey.js'
import { button, dialogue, modal, onContinue, para } from './panel.js'
import { practice } from './save.js'
import { save, session } from './session.js'
import { toast } from './toast.js'

// The panel shown when each boss falls.
const victories = {
  stag(gold) {
    dialogue(
      'The Gilded Hart',
      'The Hart bends its golden antlers. A voice rumbles from the stone above you. “My watch is over, little knight. Take the garden path.” You found ' + gold + ' gold.',
    )
  },
  heron() {
    dialogue(
      'The fallen crown',
      'The last feather falls. A small shadow flutters beneath it, free of the ink at last. Take the crown home to Bram and bring the sun back to the valley.',
      'Travel to Badger Village',
      () => travel(0),
    )
    button('Explore the Crystal Caves', () => travel(entrance('caves')))
  },
  king(gold) {
    if (practice) {
      dialogue('Geode King defeated', 'Practice complete. Your saved adventure is unchanged.', 'Fight again', () => location.reload())
      button('Return to saved adventure', () => location.assign(location.pathname))
      return
    }
    dialogue('Crystal Caves complete', 'The Geode King shatters into a shower of quartz. You earned ' + gold + ' gold. The arch ahead leads to the Cloud Isles. Walk around the gaps and sidestep the Gale Ram’s gusts.')
    button('Continue to Cloudbell Walk', () => travel(entrance('clouds')))
  },
  roc(gold) {
    dialogue('Cloud Isles complete', 'The wind drops. A single golden feather drifts down through the clouds. You earned ' + gold + ' gold. The arch ahead leads home to Badger Village.')
  },
}

export function win(f) {
  const { p } = session
  const { gold } = tuning.enemies[f.type]
  const { emberVictories, emberHeal } = tuning.relics
  // A beast that comes back pays only once.
  if (p.cleared[f.id]) return
  p.cleared[f.id] = true
  p.coins += gold
  if (p.flags['Ember brooch'] && Object.keys(p.cleared).length % emberVictories === 0)
    p.hp = Math.min(maxHP(p), p.hp + emberHeal)
  if (f.boss) {
    p.flags[p.zone + f.type] = true
    victories[f.type](gold)
  }
  save()
}

// Something of value turned up during a fight. The clearing has already paid for it.
export function found(gold, text = 'Hollow stump  ·  ' + gold + ' gold') {
  fx('pickup')
  toast(text)
  save()
}

export function down() {
  const { p } = session
  modal(
    'A crease in the tale',
    para('The valley still needs its knight. Your treasures and victories are safe.'),
    'down',
    false,
  )
  const rise = () => {
    p.hp = maxHP(p)
    p.potions = Math.max(p.potions, tuning.shop.entranceTonics)
    travel(...checkpoint(p))
  }
  onContinue(rise)
  button('Rise at the last checkpoint', rise).focus()
}
