import { end, walk } from './level.js'

export const stiltWalk = {
  id: 58,
  kind: 'side',
  name: 'The Stilt Walk',
  sideView: 'stiltWalk',
  offRoad: true,
  noGate: true,
  length: end,
  // Arrive from Rushlight Landing. The stair to the Heronry opens with that level.
  entrances: {
    stiltWalk: { x: 0, s: 0, dx: 0, ds: -1, distance: 0 },
    nestStair: { x: 0, s: end, dx: 0, ds: 1, distance: 0, barred: true },
  },
  onward: walk.onward,
  width: 2.45,
  straight: true,
  sky: 'reeds',
  title: 'Over the reeds',
  goal: 'Cross the marsh and cut the rolled walkway loose',
  target: 'bell',
  enemies: walk.foes.map(f => f.type),
  foes: walk.foes.map(({ type, x }) => [type, 0, x]),
  healthArea: 1,
  points: [['bell', 0, walk.bell.x], ['chest', 0, walk.chest.x]],
}
