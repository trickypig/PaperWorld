import { atop, elevation, entrances, floor, foes, outlook, points, slide } from './layout.js'
import { vigil } from './watch.js'

const title = 'Forty nests'

export const heronry = {
  id: 61,
  kind: 'diorama',
  name: 'The Heronry',
  title,
  goal: 'Climb to the nest at the top',
  objective(p) {
    if (p.flags['61rush'] && p.flags.heronDrafts) return [title, 'Back up to the High Boards, or east to the Ford', null]
    if (!atop(p.x, p.s)) return [title, this.goal, null]
    return p.flags.heronDrafts ? [title, 'Light the rush beside the sheet', 'rush'] : [title, 'See what his nest is lined with', 'drafts']
  },
  caught: () => 'One small light, a long way up',
  width: 20,
  // The knight is held to this, so it has to reach past the far side of the stair.
  length: 30,
  sky: 'reeds',
  // Its treads can give way. See watch.js.
  exposed: true,
  floor, slide, elevation, outlook, entrances, points, foes,
  routine: vigil,
  light: { haze: '#cbdcc6', near: 30, far: 74, sun: [-20, 34, 9], target: [0, 5, -17], span: 27, reach: 260 },
}
