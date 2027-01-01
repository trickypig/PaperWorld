// Up from Quarry Camp and over the pit to the shrine trail. Each way across is met alone before two
// are combined: slabs, timber beams, ore buckets, then a bucket and a slab together. The brake is at
// the top of the climb, where the wall of the pit falls away and the valley comes into view.
//
// `part` picks what scenery.js builds under each ledge.
const bell = { x: 70, y: 10.8, built: true, sound: 'crash' }
export const end = 98
export const ledges = [
  { part: 'landing', x: -1, y: 0, width: 9 },
  // Catches a miss on the first slab.
  { part: 'shelf', x: 7.55, y: -1.4, width: 8.1 },
  { part: 'terrace', x: 13.2, y: 0.7, width: 3.6 },
  { part: 'scaffold', x: 31.2, y: 3, width: 3 },
  { part: 'beam', x: 35, y: 4.4, width: 1.6 },
  // In plain sight below the beams, for anyone who follows the Star Mite down.
  { part: 'nook', x: 37.2, y: 1.5, width: 4.4 },
  { part: 'beam', x: 38.2, y: 5.7, width: 1.6 },
  { part: 'deck', x: 43.5, y: 7, width: 6, checkpoint: true },
  { part: 'mast', x: 68.7, y: bell.y, width: 4.4, checkpoint: true },
  // The planks along the jib carry on from the mast without a step.
  { part: 'jib', x: 75.65, y: bell.y, width: 9.5 },
  // Hangs across the gap until there is a Golden Thread to swing from the anchor.
  { part: 'office', x: 92.5, y: 14, width: 6 },
  { part: 'trail', x: 100, y: 7.2, width: 12.2 },
]
export const office = ledges.find(l => l.part === 'office')
export const anchor = { x: 85.4, y: 15.5 }

// Each slab swings from a boom this far above it.
export const ropes = 6.5
function hang(x, y, reach, pace, start = 0) {
  const widest = Math.asin(reach / ropes), top = y + ropes
  return {
    pivot: [x, top],
    period: Math.PI * 2 / pace,
    path(time) {
      const a = widest * Math.sin(time * pace + start)
      return [x + Math.sin(a) * ropes, top - Math.cos(a) * ropes]
    },
  }
}

// The ore buckets run in a loop around two wheels: up to the right along the top, back along the
// bottom. A knight can ride the whole way around, so it works in both directions.
export const wheels = { low: { x: 50, y: 6.9 }, high: { x: 58.2, y: 8.9 }, radius: 1.6 }
const run = [wheels.high.x - wheels.low.x, wheels.high.y - wheels.low.y]
const straight = Math.hypot(...run), [ax, ay] = run.map(v => v / straight)
export const loop = 2 * (straight + Math.PI * wheels.radius)
// Where the cable is `d` metres along from the top of the low wheel.
export function cable(d) {
  const { low, high, radius } = wheels, half = loop / 2, back = d % loop >= half
  const u = d % half, [from, to] = back ? [high, low] : [low, high], way = back ? -1 : 1
  if (u < straight) return [from.x + way * (ax * u - ay * radius), from.y + way * (ay * u + ax * radius)]
  const a = (u - straight) / radius, across = Math.cos(a) * radius, along = Math.sin(a) * radius
  return [to.x + way * (ax * along - ay * across), to.y + way * (ay * along + ax * across)]
}

// The great slab rests against the shrine trail, too far to reach from the jib. Released, it glides up to
// the end of the jib and back, and waits this many seconds at each end. Nothing else crosses the gap.
export const glide = { low: [92, 7.2], high: [82.3, bell.y], wait: 1.4 }

// How each difficulty sets the moving parts.
//   slab, pace, reach     width of the swinging slabs, and how fast and far they swing
//   bucket, haul, count   width of the ore buckets, their speed, and how many are on the cable
//   ride                  seconds for the great slab to glide from one end to the other
const settings = {
  easy: { slab: 2.9, pace: 0.85, reach: 1.4, bucket: 2.2, haul: 1.4, count: 6, ride: 6 },
  normal: { slab: 2.4, pace: 1.05, reach: 1.7, bucket: 1.9, haul: 1.8, count: 6, ride: 5 },
  hard: { slab: 1.7, pace: 1.5, reach: 2, bucket: 1.6, haul: 2.4, count: 5, ride: 4 },
}
export function moving(difficulty) {
  const { slab, pace, reach, bucket, haul, count, ride } = settings[difficulty]
  return {
    haul,
    movers: [
      // Gentle and broad at every difficulty.
      { part: 'slab', width: 3, ...hang(7.4, 0.7, 0.9, 0.8) },
      { part: 'slab', width: slab, ...hang(20.4, 1.4, reach, pace) },
      { part: 'slab', width: slab, ...hang(26, 2.2, reach, pace * 1.08, 2) },
      ...Array.from({ length: count }, (_, i) => ({ part: 'bucket', width: bucket, path: time => cable(i / count * loop + time * haul) })),
      { part: 'slab', width: slab, ...hang(63.5, 10.3, Math.min(reach, 1.5), pace) },
      {
        part: 'great', width: 3.6, powered: true,
        path(time) {
          const t = time % (2 * (ride + glide.wait))
          const u = t < ride + glide.wait ? Math.min(1, t / ride) : Math.max(0, 1 - (t - ride - glide.wait) / ride)
          const ease = (1 - Math.cos(u * Math.PI)) / 2
          return glide.low.map((v, k) => v + (glide.high[k] - v) * ease)
        },
      },
    ],
  }
}

export const crane = {
  bell,
  // The lever at the landing releases the same brake for travelers from the wood.
  secondLever: { x: 96.4, y: ledges.at(-1).y },
  end,
  ledges,
  ...moving('normal'),
  adjust: moving,
  bottom: -5,
  twoWay: true,
  verb: 'Release the brake',
  rung: 'The great slab swings free',
  // Pull the camera back for the shrine, Crown Hall and the sleeping guardian.
  vista: { from: 62, to: 97, ease: 8, wide: 1.5, rise: 0.8 },
  signs: [
    { from: 77, to: 80.6, won: false, text: 'The great slab is held by the brake beside the mast' },
    { from: 77, to: 80.6, won: true, text: 'A brass anchor glints above the gap · Too far to jump' },
    { from: 94, to: end + 2, won: false, text: 'Release the brake by the trail to ride up to the crane' },
  ],
  coins: [
    [4.9, 2.2], [7.4, 2.5], [9.9, 2.2], [20.4, 3.2], [23.2, 4.3], [26, 4], [35, 5.9], [38.2, 7.2],
    [36, 2.7], [37.2, 2.7], [38.4, 2.7],
    [52, 10.5], [54, 11], [56, 11.5], [63.5, 12],
    [74.2, 12], [76, 12], [77.8, 12], [82.8, 11.1], [86.1, 9.9], [89.2, 9.6], [96, 8.4],
  ],
  // Crown Hall slides into view as the wall of the pit ends.
  backdrop: { width: 0.6, height: 0.75, left: 0.16, top: 0.02, drift: 0.003 },
  directions: 'The steps at the left end lead down to Quarry Camp, and the shrine trail is at the right end. Jump as a hanging slab swings toward you, climb the beams, then ride the ore buckets up to the crane. Release the brake at the mast or the trail to ride the great slab either way. The Hanging Office is too far to jump. The lanterns mark your checkpoints.',
  hint: 'Jump as a slab swings toward you, and ride the ore buckets around the loop. Release the brake at either end of the great slab’s route. Falling costs a heart and returns you to the last lantern or end you reached.',
}
