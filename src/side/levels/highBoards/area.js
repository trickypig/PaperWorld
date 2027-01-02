import { boards, end } from './level.js'

export const highBoards = {
  id: 65,
  kind: 'side',
  name: 'The High Boards',
  sideView: 'highBoards',
  offRoad: true,
  noGate: true,
  length: end,
  // Arrive up the stair from the Stilt Walk, or up the other one from the Heronry.
  entrances: {
    highStair: { x: 0, s: 0, dx: 0, ds: -1, distance: 0 },
    nestStair: { x: 0, s: end, dx: 0, ds: 1, distance: 0 },
  },
  width: 2.45,
  straight: true,
  sky: 'reeds',
  title: 'Under their wings',
  goal: 'Cross the treetops and ring the fish bell',
  target: 'bell',
  enemies: boards.foes.map(f => f.type),
  foes: boards.foes.map(({ type, x }) => [type, 0, x]),
  healthArea: 1,
  points: [['bell', 0, boards.bell.x], ['chest', 0, boards.chest.x]],
}
