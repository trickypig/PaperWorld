export const river = {
  id: 18,
  kind: 'side',
  phase: 2,
  name: 'Mosswater River',
  sideView: 'river',
  exit: 3,
  length: 46,
  entrances: {
    spillway: { x: 0, s: 0, dx: 0, ds: -1, distance: 0 },
    paddleLanding: { x: 0, s: 46, dx: 0, ds: 1, distance: 0 },
  },
  width: 2.45,
  straight: true,
  sky: 'sunset',
  title: 'Across the paddles',
  goal: 'Strike the bell on the far bank',
  target: 'bell',
  enemies: [],
  points: [['bell', 0, 46]],
}

// The campaign and practice link have no district entrance.
export const onSpillway = p => p.zone === river.id && Object.hasOwn(river.entrances, p.entrance)
