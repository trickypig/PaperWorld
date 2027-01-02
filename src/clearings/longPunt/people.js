// What Withy has to say at the far end, by what has happened on the way down. She fetches the punts back.
const tow = { ask: 'Ask for a tow back up', no: 'Stay a while' }

export function withySays({ '62met': met, '62seen': seen, '62toldSeen': told, '62clean': clean, '62paid': paid }) {
  if (!met) return {
    text: '“There’s somebody in this one! They mostly come down empty.” She ties it up without looking at the knot. “Withy. I fetch them back. Somebody has to, or they’d all be in the sea by now. Say when you’ve had enough, and I’ll wind you up to the herons.”',
    sets: '62met', ...tow,
  }
  if (clean && !paid) return {
    text: 'Withy walks all the way around your punt. Then she gets down and looks underneath. “Not a drop on her,” she says. “Seven days I’ve been scrubbing ink off of decks.” She gives you ten gold, and then her second-best scrubbing brush.',
    sets: '62paid', gold: true,
  }
  if (seen && !told) return {
    text: '“Small? About so high? Goes if you so much as scratch?” She looks at the rope instead of at you. “I thought that was only me. He’s been there since the ink came. I leave him a fish. He’s never touched it, but he looks at it.”',
    sets: '62toldSeen', ...tow,
  }
  return {
    text: '“That’s the blotting beds, along the boards there. They’ve sheets hung out as big as sails, and they’re holding. Mostly. Look over the side on your way back. On the left there’s you. On the right there isn’t anybody. I don’t care for that.”',
    ...tow,
  }
}

export const notice = 'PUNTS. Take any. Keep the ink off. Blots can’t abide clean water, so put them in it, on the LEFT. Mind your head, and mind your feet. Don’t bring her back. I’ll see to that. — Withy'
