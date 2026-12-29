import { fx } from '../../audio.js'
import { canStand, elevation, log, patrol } from './layout.js'
import { boarPatrol, treasure } from './routine.js'

export const boarRun = {
  name: 'Boar Run',
  goal: 'West to the oak · East over the trunk · South to the bridge',
  width: 16,
  focus: { x: 1, s: 9 },
  floor: canStand,
  // The worn top of the fallen trunk stands a little proud of the banks.
  elevation: (x, s) => elevation(x, s) + (x > log.west - 0.5 && x < log.east + 0.6 ? 0.15 : 0),
  // It starts at the far end of its track from the trail to the oak.
  beasts: [{ type: 'boar', x: patrol.east, s: patrol.s, angle: -Math.PI / 2 }],
  treasure: 'stump',
  routine({ p, found }) {
    const flag = p.zone + 'stump'
    return boarPatrol({
      claimed: () => !!p.flags[flag],
      onBreak() {
        p.flags[flag] = true
        p.coins += treasure
        found(treasure)
      },
      sound: fx,
    })
  },
  points: [],
}
