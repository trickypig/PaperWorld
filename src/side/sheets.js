// Blotting paper that the knight walks on. Each sheet hangs down into the ink, and goes dark from the hem up
// for as long as the ink is over it. Dry, it holds anybody. Wet, it tears.

// How long it takes to soak up to the top, to dry out in the air, and to dry out over a lit kiln.
export const soaks = 1.1, dries = 1.5, bakes = 0.9
// How dark it can get before it stops holding anybody up.
export const limit = 0.6
// Stepping onto one that's soaked through, there's no more time than this.
const pulp = 0.12
// A Blot goes into it all at once.
const gulps = 0.55
export const holds = deck => !deck.gone && !(deck.soak && deck.wet >= limit)

// A level's sheet: `hem` is how far in the tide has to be to reach it, and -1 is a hem that's always in the ink.
// The tide can't wet one whose kiln is lit. One that gets wet under somebody gives them `hold` seconds.
// `late` is how long the warmth takes to get to it.
export function soak(deck, dt, { share, warm, on }, sound) {
  const { hem, hold, mend, late = 0 } = deck.soak
  deck.warm = warm ? (deck.warm ?? (dt ? 0 : late)) + dt : undefined
  const baked = deck.warm >= late
  const rate = deck.gulp > 0 ? 1 / gulps : baked ? -1 / bakes : share >= hem ? 1 / soaks : -1 / dries
  deck.gulp = Math.max(0, (deck.gulp ?? 0) - dt)
  deck.wet = dt ? Math.max(0, Math.min(1, deck.wet + rate * dt)) : baked || share < hem ? 0 : 1
  deck.baked = baked
  if (deck.gone) {
    deck.gone = Math.max(0, deck.gone - dt)
    return false
  }
  const giving = on && deck.wet >= limit
  if (giving && !deck.worn) {
    deck.soft = deck.wet === 1
    sound('creak', 0.8)
  }
  deck.worn = giving ? deck.worn + dt : 0
  if (deck.worn < (deck.soft ? pulp : hold)) return false
  tear(deck, sound)
  return true
}

export function tear(deck, sound) {
  Object.assign(deck, { worn: 0, gone: deck.soak.mend })
  sound('rip')
}

// Somebody made of ink has landed on it.
export function drink(deck, sound) {
  deck.gulp = gulps
  sound('fizz')
}
