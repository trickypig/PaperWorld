import { accessible, mapOrder, regions, zones } from '../../story.js'
import { mapLinks, positions } from '../../clearings/layout.js'
import { millLevels } from '../../mosswater.js'
import { quarryLevels } from '../../quarry.js'
import { onSpillway } from '../../side/levels/river/area.js'

// The same landmarks are rearranged on tall sheets. Coordinates are percentages.
export const atlas = {
  caves: { ...regions.caves, wide: [18, 25], tall: [25, 17] },
  quarry: { name: 'Old Quarry', wide: [48, 22], tall: [30, 48] },
  clouds: { ...regions.clouds, wide: [81, 24], tall: [74, 17] },
  mill: { name: 'Mosswater', wide: [18, 70], tall: [25, 82] },
  valley: { name: 'Badger Valley', wide: [49, 75], tall: [74, 80] },
  road: { name: 'Crown Road', wide: [82, 66], tall: [76, 48] },
}

// The district registries also contain roads and the campaign's river crossing.
// Only placed destinations belong to the local maps. Placing a story level
// automatically takes it off Crown Road without changing its save ID or unlocks.
const districts = new Map()
for (const [key, levels] of [['mill', millLevels], ['quarry', quarryLevels]])
  for (const { id } of Object.values(levels)) districts.set(id, key)

export function regionOf(i) {
  if (positions.has(i)) return districts.get(i) ?? 'valley'
  return zones[i].region ?? 'road'
}

for (const [key, area] of Object.entries(atlas)) {
  area.places = mapOrder.filter(i => regionOf(i) === key)
  if (!area.places.length) delete atlas[key]
  else if (area.places.every(i => positions.has(i))) area.grid = localMap(area.places)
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
function localMap(places) {
  const cells = places.map(i => positions.get(i))
  const x = cells.map(([col]) => col), y = cells.map(([, row]) => row)
  const left = Math.min(...x) - 1, top = Math.min(...y) - 1
  const width = Math.max(...x) + 1 - left, height = Math.max(...y) + 1 - top
  const points = new Map(places.map((i, n) => [i, [
    100 * (x[n] - left) / width, 100 * (y[n] - top) / height,
  ]]))
  return { points, columns: width / 2 }
}

// A walked route appears once, either between two landmarks on the world
// sheet or between two stops on a single local sheet.
export function routes(p, region) {
  const result = []
  for (const [path, a, b] of mapLinks(p)) {
    const from = regionOf(a.zone), to = regionOf(b.zone)
    if (from !== to) {
      if (!region) result.push([path, from, to])
    } else if (region === from) result.push([path, a.zone, b.zone])
  }
  return result
}
