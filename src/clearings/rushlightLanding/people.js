import { sheets } from './layout.js'

// What the marsh folk have to say. Each returns [name, text], and Sedge may hand something over.
const seen = flags => sheets.filter((_, n) => flags['57rush' + n]).length

export function sedgeSays(flags) {
  const n = seen(flags)
  if (n === sheets.length && !flags.rushBundle) return {
    gift: true,
    text: '“That one came every day, the summer I was a pup. He’d stand there till the light went, talking to the water. Then he went north to be somebody.” She ties up a bundle of rushes. “Here. Shadows don’t leave at sundown. They wait for you to light something.”',
  }
  if (flags.rushBundle && flags['60rush']) return { text: '“So he left it with somebody, in the end. I’d only ever asked him to leave it there.” She picks out another rush and looks it over. “I’ll still send one every week. You get used to it.”' }
  if (flags.rushBundle) return { text: '“Keep those dry. The walk runs south to the herons’ old trees, or it did. Somebody rolled up the far end when the water turned.”' }
  if (n) return { text: '“Oh, those. Reed paper remembers whoever stood in front of it while it dried. Spoils it for writing. I never could throw them out.”' }
  return { text: '“Mind the vat. Everything in the valley that’s ever been written down came out of it. If it’s dark where you’re going, there’s a rush by every sheet.”' }
}

export const teaselSays = flags => flags.metTeasel
  ? '“This one’s from the miller. He’s sorry. They’re all from the miller, and he’s always sorry.”'
  : '“Shh! Those aren’t reeds. Well, those are. That one’s a bittern. They only see you if you move. I’ve had one look straight at me while I ate a whole sandwich.”'
