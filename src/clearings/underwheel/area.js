import { grate, sashRoutine } from '../../millRepair.js'

export const underwheel = {
  id: 36,
  kind: 'diorama',
  phase: 2,
  name: "The Underwheel",
  title: 'Beneath the mill',
  goal: 'North to the yard · Look behind the falls',
  width: 16,
  focus: { x: 0, s: 10 },
  light: { haze: '#244251', near: 23, far: 37, sun: [-9, 18, -4], target: [0, 0, -9], span: 20 },
  entrances: {
    paddleLanding: { x: 15, s: 7, dx: 1, ds: 0 },
    // A low tunnel through the west wall, out of the newts' reach.
    maintenanceTunnel: { x: -15, s: 3, dx: -1, ds: 0 },
    waterside: { x: 10, s: 18, dx: 0, ds: 1 },
  },
  floor(x, s) {
    if (Math.abs(x) > 15.4 || s < 1.7 || s > 18) return false
    if (s > 13.5) return (x > 8 && x < 12) || (x > -12 && x < -8 && s <= 17)
    return !underwheel.cover(x, s)
  },
  // Bubbles burst on the supports, but float over the water and around the stairs.
  cover: (x, s) => supports.some(([u, v]) => Math.abs(x - u) < 0.98 && Math.abs(s - v) < 0.97),
  guards: [{ type: 'newt', x: 2.5, s: 9 }, { type: 'newt', x: -8, s: 9 }, { type: 'newt', x: -2, s: 6 }],
  // Nearly the whole room, short of where each way in arrives.
  defends: (x, s) => x < 10.8 && s > 3.4 && s < 13.5,
  routine: sashRoutine(grate),
  points: [['coin', 8, 7], ['coin', 6, 7], ['coin', 4, 7], ['grate', grate.x, grate.s], ['starfall', -10, 16.6]],
}

export const supports = [[-6, 4], [6, 4], [-5, 12], [5, 12], [-13, 9], [13, 11]]
