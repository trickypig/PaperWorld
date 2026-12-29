// Under the roof of the mill, from the loading window on the left to the hoist landing.
const bell = { x: 44, y: 3.2 }
// `part` picks what scenery.js builds under each ledge.
export const nook = { part: 'eaves', x: 26.4, y: 4.5, width: 2.4 }
export const ledges = [
  { part: 'sill', x: -1, y: 0, width: 9 },
  { part: 'rafter', x: 6.6, y: 0.9, width: 3 },
  { part: 'rafter', x: 15.2, y: 1.6, width: 3.2 },
  { part: 'floor', x: 23.6, y: 2.4, width: 5.2, checkpoint: true },
  nook,
  { part: 'hooked', x: 31.6, y: 2, width: 7 },
  { part: 'landing', x: 43.8, y: bell.y, width: 8 },
]

// Everything hangs from the ridge beam and swings like a pendulum.
export const ridge = 9.4
const hang = (x, y, reach, pace, start = 0) => time => {
  const length = ridge - y, a = Math.asin(reach / length) * Math.sin(time * pace + start)
  return [x + Math.sin(a) * length, ridge - Math.cos(a) * length]
}
export const sacks = [
  { part: 'sack', x: 11, width: 2, path: hang(11, 1.3, 1.1, 1.3) },
  { part: 'sack', x: 18.9, width: 2, path: hang(18.9, 2.1, 0.9, 1.5, 2) },
]
// Head height for a knight standing on the boards.
const [boards] = ledges.filter(l => l.part === 'hooked')
export const hooks = [{ x: boards.x, path: hang(boards.x, boards.y + 1.3, 1.9, 1.45) }]
export const hoist = { part: 'hoist', width: 2.6, path: time => [37.5, 1.9 - 1.3 * Math.cos(time * 0.9)] }

export const loft = {
  bell,
  ledges,
  movers: [...sacks, hoist],
  hooks,
  bottom: -3,
  coins: [
    [4.4, 2.4], [8.8, 2.9], [11, 3], [13, 3.4], [17, 3.6], [18.9, 3.8],
    [25.8, 5.5], [26.4, 5.5], [27, 5.5],
    [29.2, 3], [31.6, 3], [34, 3], [37.5, 4.7], [40.4, 4.2],
  ],
  backdrop: { width: 0.5, height: 0.6, left: 0.2, top: 0, drift: 0.0008 },
  directions: 'Head right along the rafters and ride the hanging sacks. Press K to roll under the swinging hook. Take the cargo hoist up to the bell. Falling costs a heart. The lantern marks your checkpoint.',
  hint: 'Jump between the hanging sacks and roll under the hook with K. Falling costs a heart and returns you to the last lantern.',
}
