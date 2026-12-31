import { cliffPath } from '../cliffPath.js'

// Hogback Ledge climbs the ridge above Quarry Camp. Positive s is north and uphill.
// The path, its rock and everyone on it are placed here.
export const path = cliffPath({
  sections: [
    // A wide yard, then a neck that bends right.
    [0, 0, 0, 3], [2, 0, 0, 6], [15, 0, 0.6, 6], [18, 2, 1.6, 2.6], [25, 5, 3.8, 2.6],
    // The landing with the hole in its railing.
    [28, 5, 4.4, 5.5], [37, 5, 5.2, 5.5],
    // The hog's back.
    [40, 3, 6.2, 2.2], [52, 3, 9.6, 2.2],
    // A landing open on both sides, then the foot of the slate stairs.
    [55, 0, 10.2, 5], [64, 0, 11.4, 5], [67, 0, 12.2, 3], [78, 0, 14, 3],
  ],
  // The gap from 31.9 to 34.1 on the right is the shape of a Shovehog.
  rails: [[-1, 0, 19], [1, 0, 19], [-1, 28, 37], [1, 28, 31.9], [1, 34.1, 37], [-1, 68, 78], [1, 68, 78]],
  cracks: [[20.5, 22.5], [44, 46]],
  bays: [[-1, 42], [1, 48.5]],
})

// The tub track across the landing. Its hog charges only along it, and out through the hole.
export const track = { s: 33, from: 0.35, lane: { x: 1, s: 0 } }

// Parked in the corner of the yard, where nothing can be pinned behind it.
export const tub = { x: 4.5, s: 14.8, radius: 1.15 }
export const behindTub = (x, s) => Math.hypot(x - tub.x, s - tub.s) < tub.radius

// [type, x, s, extra]. `beat` is the stretch of path each one guards. Their order is part of the
// save IDs.
export const foes = [
  ['shovehog', 2.5, 13, { beat: [2, 15.5] }],
  ['shovehog', 0.8, track.s, { beat: [31.8, 34.2], lane: track.lane }],
  ['shovehog', 3, 51.5, { beat: [46, 52] }],
  ['shovehog', -2.6, 60, { beat: [55, 66] }],
  ['shovehog', 2.6, 62, { beat: [55, 66] }],
]

const middle = s => path.section(s)[1]
// How far out a bay's coin lies from the middle of the path.
const nook = ([side, s]) => middle(s) + side * (path.section(s)[3] + 0.6)
// Saves number these in order.
export const points = [
  ...[6, 10, 18, 25, 30, 36, 41, 48, 58, 65, 70].map(s => ['coin', middle(s), s]),
  ...path.bays.map(bay => ['coin', nook(bay), bay[1]]),
]

export const entrances = {
  ridgeClimb: { x: 0, s: 0, dx: 0, ds: -1, distance: 3 },
  // Drop `barred` when Slate Steps opens.
  slateStair: { x: 0, s: path.length, dx: 0, ds: 1, distance: 3, barred: true },
}
