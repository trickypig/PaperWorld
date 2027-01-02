import { accessible, mapOrder, regions, zones } from '../../story.js'
import { mapLinks, positions } from '../../clearings/layout.js'
import { millLevels } from '../../mosswater.js'
import { quarryLevels } from '../../quarry.js'
import { snowLevels } from '../../snowbell.js'
import { reedLevels } from '../../reedlands.js'
import { onSpillway } from '../../side/levels/river/area.js'

// The same landmarks are rearranged on tall sheets. Coordinates are percentages.
export const atlas = {
  caves: { ...regions.caves, wide: [14, 24], tall: [25, 12] },
  quarry: { name: 'Old Quarry', wide: [38, 20], tall: [27, 37] },
  clouds: { ...regions.clouds, wide: [86, 24], tall: [74, 12] },
  frostpeak: { name: 'Frostpeak', wide: [62, 24], tall: [75, 37] },
  mill: { name: 'Mosswater', wide: [14, 69], tall: [25, 62] },
  valley: { name: 'Badger Valley', wide: [39, 62], tall: [74, 62] },
  reedlands: { name: 'Reedlands', wide: [63, 75], tall: [25, 86.5] },
  road: { name: 'Crown Road', wide: [86, 66], tall: [75, 86.5] },
}

// Signposts use the same grid as the stops. Leave the extra column off
// Mosswater until the knight has discovered a crossing.
const signs = {
  valley: { quarry: [7, 3], mill: [5, 7], reedlands: [7, 9], frostpeak: [11, 3] },
  mill: { quarry: [7, 5], valley: [7, 7] },
  quarry: { mill: [5, 5], valley: [9, 5], caves: [11, 3] },
  frostpeak: { valley: [15, 3] },
  reedlands: { valley: [7, 9] },
}

// The district registries also contain roads and the campaign's river crossing.
// Only placed destinations belong to the local maps. Placing a story level
// automatically takes it off Crown Road without changing its save ID or unlocks.
const districts = new Map()
for (const [key, levels] of [['mill', millLevels], ['quarry', quarryLevels], ['reedlands', reedLevels], ['frostpeak', snowLevels]])
  for (const { id } of Object.values(levels)) districts.set(id, key)

export function regionOf(i) {
  if (positions.has(i)) return districts.get(i) ?? 'valley'
  return zones[i].region ?? 'road'
}

for (const [key, area] of Object.entries(atlas)) {
  area.places = mapOrder.filter(i => regionOf(i) === key)
  if (!area.places.length) delete atlas[key]
  else if (area.places.every(i => positions.has(i))) {
    area.grid = localMap(area.places)
    area.linkedGrid = localMap(area.places, signs[key])
  }
}

export function currentRegion(p) {
  if (onSpillway(p)) return 'mill'
  // A road is never a travel target. Keep the marker in the district the
  // knight set out from, including a turn onto or off the Quarry Shelf spur.
  return regionOf(p.joined?.zone ?? p.branchOrigin ?? p.origin ?? p.zone)
}

export function openPlaces(p, area) {
  return area.places.filter(i => accessible(p, i)).length
}

// Crop the original grid around each region, leaving a half-cell margin.
function localMap(places, neighbors = {}) {
  const keys = [...places, ...Object.keys(neighbors)]
  const cells = keys.map(i => positions.get(i) ?? neighbors[i])
  const x = cells.map(([col]) => col), y = cells.map(([, row]) => row)
  const left = Math.min(...x) - 1, top = Math.min(...y) - 1
  const width = Math.max(...x) + 1 - left, height = Math.max(...y) + 1 - top
  const points = new Map(keys.map((i, n) => [i, [
    100 * (x[n] - left) / width, 100 * (y[n] - top) / height,
  ]]))
  return { points, columns: width / 2 }
}

// On local sheets a crossing runs from a stop ID to the neighboring region's
// key. The world sheet draws it once between the two regions.
export function routes(p, region) {
  const result = []
  for (const [path, a, b] of mapLinks(p)) {
    const from = regionOf(a.zone), to = regionOf(b.zone)
    if (from !== to) {
      if (!region) result.push([path, from, to])
      else if (region === from) result.push([path, a.zone, to])
      else if (region === to) result.push([path, b.zone, from])
    } else if (region === from) result.push([path, a.zone, b.zone])
  }
  return result
}
