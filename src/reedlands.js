import { heronry } from './clearings/heronry/area.js'
import { rushlightLanding } from './clearings/rushlightLanding/area.js'
import { soddenMile } from './passages/soddenMile/area.js'
import { highBoards } from './side/levels/highBoards/area.js'
import { stiltWalk } from './side/levels/stiltWalk/area.js'

// Levels that are designed but not built. Each keeps its save ID.
// See docs/superpowers/specs/2027-01-01-reedlands-design.md.
const draft = (id, kind, name, goal) => ({ id, kind, name, goal, planned: true })

export const reedLevels = {
  rushlightLanding, stiltWalk, highBoards, soddenMile,
  postmansFord: draft(60, 'diorama', "Postman's Ford", 'Find out what became of the letter'),
  heronry,
  longPunt: draft(62, 'road', 'The Long Punt', 'Keep the ink off the punt'),
  blottingBeds: draft(63, 'side', 'The Blotting Beds', 'Cross before the sheets soak through'),
  stillwater: draft(64, 'diorama', 'The Stillwater', 'Carry a light around the pool'),
}

// Entrance keys only. The middle stop of a three-stop route is the road. Only paths in
// clearings/layout.js are open.
export const reedRoutes = {
  southSteps: ['village', 'rushlightLanding'],
  stiltWalk: ['rushlightLanding', 'stiltWalk'],
  soddenMile: ['rushlightLanding', 'soddenMile', 'postmansFord'],
  highStair: ['stiltWalk', 'highBoards'],
  nestStair: ['highBoards', 'heronry'],
  nestPath: ['postmansFord', 'heronry'],
  lowerBridge: ['postmansFord', 'lanternWood'],
  inkChannel: ['heronry', 'longPunt', 'blottingBeds'],
  stillwater: ['blottingBeds', 'stillwater'],
}
