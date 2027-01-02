import { end, kilns, sheets } from './level.js'

export const blottingBeds = {
  id: 63,
  kind: 'side',
  name: 'The Blotting Beds',
  sideView: 'blottingBeds',
  offRoad: true,
  noGate: true,
  length: end,
  // Arrive from Withy's landing at the end of the Long Punt. The far end doesn't go anywhere yet.
  entrances: {
    blottingBank: { x: 0, s: 0, dx: 0, ds: -1, distance: 0 },
    stillwater: { x: 0, s: end, dx: 0, ds: 1, barred: true },
  },
  width: 2.45,
  straight: true,
  sky: 'reeds',
  title: 'The last line',
  goal: 'Cross the beds and light the great kiln',
  // What's past the far end, until that is open.
  onward: 'The way to the Stillwater is shut',
  target: 'bell',
  enemies: sheets.foes.map(f => f.type),
  // They're made of what's under the boards, so there are always more of them.
  foes: sheets.foes.map(({ type, x, ...extra }) => [type, 0, x, { ...extra, until: 'inkGone' }]),
  healthArea: 1,
  points: [['bell', 0, sheets.bell.x], ['chest', 0, sheets.chest.x], ...kilns.map(({ x }) => ['kiln', 0, x])],
}
