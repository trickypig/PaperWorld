import { end, steps } from './level.js'

export const slateSteps = {
  id: 53,
  kind: 'side',
  name: 'Slate Steps',
  sideView: 'slateSteps',
  offRoad: true,
  noGate: true,
  length: end,
  // Arrive from Hogback Ledge, or from the Broken Ridge once it opens. Drop `barred` then.
  entrances: {
    slateStair: { x: 0, s: 0, dx: 0, ds: -1, distance: 0 },
    ridgeTop: { x: 0, s: end, dx: 0, ds: 1, distance: 0, barred: true },
  },
  width: 2.45,
  straight: true,
  sky: 'sunset',
  title: 'Loose slate',
  goal: 'Climb the steps and knock out the wedge',
  onward: 'Cross the last boulder to the right',
  target: 'bell',
  enemies: steps.foes.map(f => f.type),
  foes: steps.foes.map(({ type, x }) => [type, 0, x]),
  healthArea: 1,
  points: [['bell', 0, steps.bell.x]],
}
