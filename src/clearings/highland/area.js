// The lower bank has the well. Only the footbridge crosses the stream.
export const perch = { x: 0.96, s: 19.4 }
export const beacons = [-7.1, 7.1].map((x, i) => ({ x, s: 16, key: '74waystar' + i }))
export const litStars = flags => beacons.filter(o => flags[o.key]).length

export function askOona(flags) {
  flags.metOona = true
  if (litStars(flags) < 2)
    return '“The little goats are still out on the White Road. In weather like this they follow the stars we hang in the square. Could you light ' +
      (litStars(flags) ? 'the last one' : 'one on each side of the bridge') + ' for me?”'
  if (!flags.oonaBell) {
    flags.oonaBell = true
    return '“There they are! Hear those little bells? I remember a much bigger one. The miller rang it every morning and the great stone fellow stretched his hand across the river. Once, I rode across on his thumb.”'
  }
  return flags.lakeSeen
    ? '“A wheel with a nick in it? That’s the very bell. A forge won’t warm a lake, little one. Ask after the Lava Wand at the volcano.”'
    : '“Stand by the cairn at Frostpeak. Look through the ice for a brass bell with a little wheel on its side. I chipped the rim when I was a chick.”'
}

export const arch = s => s > 8 && s < 13 ? 0.68 * Math.sin((s - 8) * Math.PI / 5) : 0

function floor(x, s) {
  const a = Math.abs(x)
  if (s < -0.3 || s > 21.3) return false
  if (s < 3.7) return a < 2.65 + Math.max(0, s - 2) * 1.7
  if (s <= 8) return a < 8.35 && !(a > 4.1 && s < 4.37) && !(a > 2.89 && a < 4.32 && s > 6.25)
  if (s < 13) return a < 1.88
  if (a > 8.65 || Math.hypot(x - perch.x, s - perch.s) < 0.91) return false
  return beacons.every(b => Math.hypot(x - b.x, s - b.s) >= 0.49)
}

const title = 'Stars for the strays'
const goal = 'Talk to Oona by the belfry'
export const highlandVillage = {
  id: 74, kind: 'diorama', name: 'Highland Village', sky: 'lamplight',
  title, goal, width: 16, length: 22,
  entrances: {
    whiteRoad: { x: 0, s: 0, dx: 0, ds: -1 },
    glacierSteps: { x: 8.5, s: 13.9, dx: 1, ds: 0 },
  },
  light: { haze: '#596193', near: 26, far: 71, sun: [-12, 23, -15], target: [0, 0, -12], span: 24 },
  floor, elevation: (x, s) => arch(s),
  points: [['well', -5.8, 5.8], ['chest', 7.2, 6], ['oona', perch.x, perch.s],
    ...beacons.map(o => ['waystar', o.x, o.s])],
  objective({ flags }) {
    if (flags.oonaBell) return ['The bell beneath the ice', flags.lakeSeen ? 'East to the glacier · South to the White Road' : 'Visit the cairn at Frostpeak', null]
    if (litStars(flags) === 2) return [title, 'Tell Oona the stars are lit', 'oona']
    if (flags.metOona || litStars(flags)) return [title, 'Light the waystars  ·  ' + litStars(flags) + ' / 2', 'waystar']
    return [title, goal, 'oona']
  },
  outlook(x, s) {
    const near = Math.min(1, Math.max(0, (s - 5) / 11))
    return { yaw: 0, tilt: 0.245 + near * 0.31, distance: 26 - near * 8, lift: 2.45 - near * 2.36, ahead: 8.2 - near * 6.42, aside: -x * 0.34 }
  },
}
