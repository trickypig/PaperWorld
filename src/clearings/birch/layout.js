export const birch = {
  name: 'Birch Bridge',
  goal: 'East to Lantern Wood · South to the pool',
  trees: [[-8, 14], [-5, 15], [6, 14], [9, 13], [8, 4]],
  blocked: (x, s) => Math.abs(x) < 3 && Math.abs(s - 9) > 1.65,
  points: [['coin', -1.5, 9], ['coin', 0, 9], ['coin', 1.5, 9]],
}
