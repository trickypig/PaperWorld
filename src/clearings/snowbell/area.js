// The bridge runs across the stream from the lower island to the upper bank.
export const bridgeHeight = x => 0.7 * Math.cos(x * Math.PI / 10)
const hollow = (x, s) => (x > -13 && x < -5 && s >= -0.3 && s < 16.1) ||
  (Math.abs(x) <= 5 && Math.abs(s - 10) < 1.55) ||
  (x > 5 && x < 13 && s > 6.5 && s < 21.3)
export const snowbellHollow = {
  id: 67, kind: 'diorama', name: 'Snowbell Hollow', sky: 'hush',
  title: 'The first snow', goal: 'Ring the bells on the bridge',
  light: { haze: '#b2aecb', near: 29, far: 55, sun: [-14, 21, -18], target: [0, 0, -10], span: 22 },
  width: 15, length: 22,
  entrances: {
    mapleAscent: { x: -9, s: 0, dx: 0, ds: -1 },
    snowbellPass: { x: 9, s: 21, dx: 0, ds: 1 },
  },
  points: [['well', -10.8, 12.9], ['chest', 11.7, 8], ['snowbells', 0, 10]],
  objective: p => ['The first snow', p.flags.snowbells ? 'South to Maple Ascent · North to Snowbell Pass' : 'Ring the bells on the bridge', null],
  floor: hollow,
  elevation: x => Math.abs(x) < 5 ? bridgeHeight(x) : 0,
  outlook: x => ({ yaw: 0, tilt: 0.49, distance: 20.5, ahead: 3.3, aside: -x * 0.37 }),
}

// A switchback cut into the spur. The two forest tracks meet at the foot
// of the steps. The high shelf looks straight out over the frozen lake.
export const shelf = s => 3.6 * Math.min(1, Math.max(0, (s - 9) / 6))
export const frostpeak = {
  id: 72, kind: 'diorama', name: 'Frostpeak', sky: 'snowlight',
  title: 'The sleeping lake', goal: 'Look across the ice from the cairn',
  width: 16, length: 21,
  light: { haze: '#dbcadc', near: 38, far: 86, sun: [-22, 23, -16], target: [0, 0, -10], span: 24 },
  entrances: {
    snowbellPass: { x: -6, s: 0, dx: 0, ds: -1 },
    iceSteps: { x: 14, s: 6, dx: 1, ds: 0 },
    whiteRoad: { x: 14, s: 17.5, dx: 1, ds: 0 },
  },
  floor: (x, s) => (x > -8.2 && x < -3.8 && s >= -0.3 && s < 5) ||
    (x > -11 && x < 14.4 && s >= 4 && s <= 9) ||
    (x > 3.1 && x < 7.9 && s >= 9 && s <= 15) ||
    (x > -10.2 && x < 14.4 && s >= 15 && s < 19.7),
  elevation: (x, s) => shelf(s),
  points: [['well', -9.1, 7], ['cairn', -1, 18.7], ['chest', -9, 17.6]],
  objective: p => ['The sleeping lake', p.flags.lakeSeen ? 'East along the upper shelf to the White Road' : 'Look across the ice from the cairn', null],
  outlook(x, s) {
    const high = shelf(s) / 3.6
    return { yaw: 0, tilt: 0.46 - 0.165 * high, lift: high * 1.46, distance: 23 - high * 5, ahead: 4.6 + 1.9 * high, aside: -x * 0.38 + high * 1.72 }
  },
}
