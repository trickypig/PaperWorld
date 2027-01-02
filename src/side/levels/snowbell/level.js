// A swing carries the knight across a gap that a standing jump cannot clear.
// The branch above the second swing can be reached only near its high point.
const ledge = (a, b, y, checkpoint = false) => ({ x: (a + b) / 2, width: b - a, y, checkpoint })
const common = {
  bottom: -7, follow: 1, wide: 1.16, twoWay: true,
  backdrop: { width: 0.7, height: 0.9, left: 0.08, top: 0, drift: 0.0017 },
}
const swings = difficulty => {
  const speed = { easy: 0.86, normal: 1, hard: 1.16 }[difficulty]
  return { movers: [[20, 1, 0], [52, 3.1, 1.5], [79, 4.3, 3], [90, 4.6, 3 + Math.PI]].map(([x, y, phase]) => ({
    anchor: [x, y + 8], width: 4,
    path(t) {
      const a = (x > 70 ? 0.42 : 0.55) * Math.sin(t * speed * 1.27 + phase)
      return [x + 8 * Math.sin(a), y + 8 * (1 - Math.cos(a))]
    },
  })) }
}

export const longBough = {
  ...common, end: 106,
  ledges: [
    ledge(-5, 8, 0), ledge(10.5, 14, 0.9), ledge(26, 31, 1.7, true),
    ledge(31, 42, 1.7), ledge(44, 46, 2.9), ledge(55.6, 58.5, 6.15),
    ledge(58, 63, 3.5, true), ledge(65.6, 73, 4), ledge(96, 111, 5),
  ],
  ...swings('normal'), adjust: swings,
  foes: [{ type: 'shovehog', x: 38 }],
  chest: { x: 57, y: 6.15 }, bell: { x: 69, y: 4 },
  verb: 'Call the fireflies', rung: 'The fireflies light the crossing',
  coins: [
    [3, 1.3], [6, 1.3], [9.2, 2.7], [12, 2.2], [17, 3.5], [20, 2.4], [23, 3.5],
    [29, 3], [34, 3], [43, 4.1], [49, 5.6], [52, 4.4], [55, 6.8], [59, 4.8],
    [64, 5.7], [71, 5.3], [76, 6.5], [79, 5.6], [84.5, 7.3], [90, 5.9], [97, 6.3], [101, 6.3],
  ],
  signs: [
    { from: -3, to: 14, text: 'Jump onto a swinging log as it comes close' },
    { from: 27, to: 35, foe: 0, text: 'Jump over the charge and let him run' },
    { from: 43, to: 52, text: 'Ride the swing high to reach the fork' },
    { from: 73, to: 100, text: 'Jump when the two logs swing together' },
  ],
  vista: { from: 73, to: 96, ease: 6, wide: 1.22, rise: 0.45 },
  directions: 'The branches climb from Fox Shrine on the left to Hushwood on the right. Ride the logs as far as they go and jump to the next branch. A hollow above the middle swing holds a chest. The bell calls out the fireflies.',
  hint: 'Hold Space through a jump. For the double swing, take off from the very end of a log as it turns back. The lanterns mark safe branches.',
}

// Thin shelves collapse, solid cornices hold. Wind rising from the two
// waterfalls carries a long jump in either direction, even before the bell.
const ice = difficulty => ({
  movers: [[8, 11, 0], [14, 17, 0.7], [46, 49, 2.7], [52, 55, 2.7],
    [77, 80, 4.6], [83, 86, 4.6], [89, 92, 4.6]].map(([a, b, y]) => ({
    ...ledge(a, b, y), rot: { hold: { easy: 1.55, normal: 1.1, hard: 0.82 }[difficulty], mend: 2.2 },
  })),
})
export const rimefall = {
  ...common, end: 113,
  ledges: [
    ledge(-5, 8, 0), ledge(11, 14, 0.7), ledge(17, 22, 0.7),
    ledge(29, 34, 2, true), ledge(34, 43, 2), ledge(43, 46, 2.7),
    ledge(49, 52, 2.7), ledge(55, 61, 2.7, true), ledge(63, 66, 7.6),
    ledge(68, 77, 4.6), ledge(80, 83, 4.6), ledge(86, 89, 4.6),
    ledge(92, 98, 4.6, true), ledge(105, 118, 6),
  ],
  ...ice('normal'), adjust: ice,
  winds: [22, 61, 98].map(x => ({ from: x - 0.9, to: x + 7.9, push: 0, lift: 15, strength: () => 1 })),
  foes: [{ type: 'slateCrab', x: 38 }],
  chest: { x: 64.5, y: 7.6 }, bell: { x: 73, y: 4.6 },
  verb: 'Ring the ice bell', rung: 'An echo rolls down from the peaks',
  coins: [
    [4, 1.3], [9.5, 1.3], [15.5, 2], [19, 2], [23.5, 4.7], [25.5, 6], [28, 6.5],
    [32, 3.3], [42, 3.3], [47, 4], [50, 4], [53, 4], [57, 4],
    [62, 6.2], [64.5, 8.8], [67, 8.5], [71, 5.9], [78.5, 5.9], [84.5, 5.9],
    [90.5, 5.9], [96, 5.9], [100, 9], [102, 10.2], [104, 10.5], [109, 7.3],
  ],
  signs: [
    { from: -3, to: 17, text: 'Cracked blue ice breaks underfoot · Keep moving' },
    ...[22, 61, 98].map(x => ({ from: x - 4, to: x + 11, text: 'Hold jump in the rising snow to sail across' })),
    { from: 76, to: 94, text: 'Stay off the cracks if you stop' },
  ],
  vista: { from: 56, to: 70, ease: 6, wide: 1.25, rise: 0.8 },
  directions: 'The ice falls climb from Hushwood on the left to Frostpeak on the right. Run over cracked ice and wait for it to freeze again if it breaks. Look for the plumes of snow over the deep gaps. Hold your jump to ride the wind.',
  hint: 'Keep running over cracked ice. Hold Space from the edge of a waterfall to catch its updraft. The second one carries you to a chest.',
}
