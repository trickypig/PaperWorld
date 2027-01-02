import { hangingGlacier } from './side/levels/glacier/level.js'
import { highlandVillage } from './clearings/highland/area.js'
import { longBough, rimefall } from './side/levels/snowbell/level.js'
import { snowbellHollow, frostpeak } from './clearings/snowbell/area.js'

function crossing(id, name, sideView, level, sky, left, right, title, goal) {
  return {
    id, kind: 'side', name, sideView, offRoad: true, noGate: true, length: level.end,
    entrances: {
      [left]: { x: 0, s: 0, dx: 0, ds: -1, distance: 0 },
      ...right && { [right]: { x: 0, s: level.end, dx: 0, ds: 1, distance: 0 } },
    },
    width: 2.45, straight: true, sky, title, goal, target: 'bell', healthArea: 1,
    enemies: level.foes.map(f => f.type),
    foes: level.foes.map(({ type, x }) => [type, 0, x]),
    points: [['bell', 0, level.bell.x], ['chest', 0, level.chest.x]],
  }
}

const road = {
  kind: 'road', width: 4.3, scenery: 'snowbell', canopy: true,
  surfaces: ['trail', 'trail'], houses: [], trees: [], lamps: [], fence: [],
}
export const snowLevels = {
  mapleAscent: {
    ...road, id: 66, path: 'mapleAscent', name: 'Maple Ascent', title: 'The lantern road',
    goal: 'Climb between the gates', sky: 'mapleDusk', length: 104, waves: 2,
    climb: { from: 9, to: 90, height: 11 },
    foes: [['fox', -1, 19], ['bellcat', 1.5, 36], ['moth', -1.6, 52], ['spider', 1, 69], ['bellcat', -1, 86]],
  },
  snowbellHollow,
  snowbellPass: {
    ...road, id: 68, path: 'snowbellPass', name: 'Snowbell Pass', title: 'Above the last lamp',
    goal: 'Follow the cairns through the snow', sky: 'snowlight', length: 112, waves: 2,
    climb: { from: 12, to: 96, height: 14 },
    foes: [['iceSpider', -1, 19], ['snowquill', 1.3, 36], ['pebblePelt', -1, 55], ['boar', 0, 73], ['bellcat', 1.4, 93]],
  },
  longBough: crossing(69, 'The Long Bough', 'longBough', longBough, 'mapleDusk', 'boughSteps', 'hushwood',
    'Above the leaves', 'Ride the swings and call the fireflies'),
  hushwood: {
    ...road, id: 70, path: 'hushwood', name: 'Hushwood', title: 'Tracks in the snow',
    goal: 'Follow the prints through the deep woods', sky: 'hush', length: 120, waves: 3,
    dips: [[23, 43, 0.49], [68, 87, 0.53]], climb: { from: 18, to: 101, height: 6 },
    foes: [['spider', -1.5, 19], ['bellcat', 1, 35], ['boar', 0, 54], ['snowquill', -1, 70], ['iceSpider', 1.5, 86], ['bellcat', -1.5, 103]],
    points: [['chest', 3.65, 61]],
  },
  rimefall: crossing(71, 'Rimefall', 'rimefall', rimefall, 'snowlight', 'hushwood', 'iceSteps',
    'The frozen falls', 'Ride the updrafts to the ice bell'),
  frostpeak,
  whiteRoad: {
    ...road, id: 73, path: 'whiteRoad', name: 'The White Road', title: 'Above the clouds',
    goal: 'Follow the red poles uphill', sky: 'alpenglow', scenery: 'whiteRoad', length: 128, waves: 4,
    climb: { from: 8, to: 114, height: 21 },
    foes: [['frostRam', 0.8, 21], ['snowquill', -1.2, 41], ['iceSpider', 1, 63],
      ['frostRam', -1, 86], ['snowquill', 1.3, 107]],
    points: [['chest', -3.2, 54]],
  },
  highlandVillage,
  hangingGlacier: {
    ...crossing(75, 'The Hanging Glacier', 'hangingGlacier', hangingGlacier, 'aurora', 'glacierSteps', null,
      'The hanging ice', 'Ring the bell above the falls'),
    onward: 'The lake lies below',
  },
}
