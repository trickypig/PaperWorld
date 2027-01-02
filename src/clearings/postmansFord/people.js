import { stage } from './round.js'

// What Mr. Dace has to say at each stage of his round. The stages are in round.js. `ask` is what the knight can
// answer, and `sets` the step that it saves.
const lines = [
  {
    text: '“Post office. I’d offer you a stamp, but I’ve an evening round in this bag and no evening to do it in. Seven days that sun’s been sat there. I can’t set out before dusk. It’s in the regulations.”',
    ask: 'Say that it’s evening', sets: '60round', no: 'Leave it at that',
    then: '“Is it?” He looks at the sun, and then at you. “Well. I suppose somebody has to say so.” He does up his coat. “Keep behind me and step where I step. I’ve not been wet in forty years.”',
  },
  { text: '“First call, the Bittern. Third reed from the left. He’ll tell you he’s not in.”' },
  { text: '“He’s in. He’s being a reed. It needs a signature, and he only signs for what moves. Would you mind?”' },
  { text: '“Forty years of receipts, and every one of them with a hole in it. Now, the snail.”' },
  { text: '“Moved again. He’s always only just moved.” He gives you the snail’s letter. “There’s the trail, look. You’re quicker on your feet than I am. Don’t dawdle on the dark ones.”' },
  { text: '“Last call’s the water’s edge. It’s always last. It’s the furthest. Dark? I expect so. I’ve never carried a light. I know the way.”' },
  {
    text: 'He writes it down. “Called at dusk. Nobody in.” Then he turns a small parcel over. “One rush, from Sedge at the landing. She sends it every week, and every week I take it back to her. I can’t leave it with nobody.” He looks at you for some time. “Would you say that you were somebody?”',
    ask: 'Sign for it', sets: '60call', no: 'Not just yet', toast: 'One rush, for the water’s edge',
  },
  { text: '“Delivered,” says Mr. Dace, and ticks it. “I don’t know what anybody would want with it, out here in the dark.”' },
  { text: 'Mr. Dace looks at the sheet for a long while. He has taken his cap off. “I shall want to check something,” he says.' },
  { text: '“It’s all in the ledger.” He doesn’t look at it. “I never lost one. You can see for yourself.”' },
  {
    text: 'Mr. Dace is cutting a rush down to fit the strap of his bag. “I’ll be taking a light with me from now on.” Then he counts out fifteen gold, and puts a small brass badge on top. “Relief postman. One evening.”',
    sets: '60paid', gold: true,
  },
  { text: '“If you’re ever up at Crown Hall,” says Mr. Dace, and then he sorts some envelopes. “No. It isn’t the sort of thing you can send.”' },
]
export const daceSays = flags => lines[stage(flags)]

export const ledger = 'Forty years of evenings, ruled in pencil. One address has most of a page to itself. “My shadow, at the water’s edge. Called at dusk. Nobody in.” It says so seven evenings running. On the eighth it says, “Returned.” Today’s line is at the bottom, and he has gone over it twice. “Called at dusk. Lit a rush. Somebody in.”'
export const snailSays = '“WE MISS YOU,” says the card. “HURRY HOME.” The snail reads it slowly, which is how it does everything. The light in its shell goes a little warmer.'
