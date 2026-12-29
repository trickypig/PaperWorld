export const cider = {
  name: 'Cider Gate',
  goal: 'East to the bridge · South to the orchard',
  trees: [[-8, 14], [-5, 15], [8, 14], [-7, 4], [8, 4]],
  blocked: (x, s) => Math.abs(x - 4) < 0.7 && Math.abs(Math.abs(s - 9) - 2.4) < 0.72,
  points: [['coin', 0, 6], ['coin', 0, 4.5], ['coin', 0, 3]],
}
