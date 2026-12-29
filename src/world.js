import { Cut, group, random, choose } from './paper.js'
import { zones, center, foes } from './story.js'
import { arch } from './arches.js'
import { cloudscape } from './clouds.js'
import { mailbox } from './clearings/post/mailbox.js'
import { decor } from './decor.js'
import { batRoost, makeRoad } from './road.js'
import { skies } from './skies.js'
import { villageSquare } from './villageSquare.js'
import { turning } from './turningScenery.js'
import { passageRoad } from './passageRoad.js'
import { clearingScenery } from './clearings/scenery.js'

// The land for a whole area. Returns a function that shows the stretch around the knight.
export function scenery(parent, i, turned = false) {
  const z = zones[i]
  if (z.clearing) return clearingScenery(parent, i, z.clearing)
  if (z.passage) return passageRoad(parent, z.passage, turned)
  if (z.diorama) return villageSquare(parent)
  if (z.sky === 'clouds') return cloudscape(parent, z)
  const theme = skies[z.sky],
    r = random(1104 + i * 76),
    bats = foes(i).filter((f) => f.type === 'bat'),
    roosts = new Set(bats.map((f) => f.s)),
    turn = [],
    chunks = []
  for (let start = -10; start <= z.length + 5; start += 10) {
    const chunk = group(parent)
    chunks.push({ chunk, start })
    makeRoad(chunk, i, start, Math.min(start + 10, z.length + 9), r, roosts)
    for (const side of [-1, 1]) {
      const s = start + 4,
        base = center(i, s),
        x = base + side * z.width
      decor[z.decor]?.({ chunk, base, x, s, side, r, turn })
    }
    const { every, color, banners } = z.arches ?? {}
    if (every && start % every === 0) arch(chunk, center(i, start), -start, z.width + 0.27, 3.4, color, banners)
  }
  if (!z.edge) for (const bat of bats) batRoost(parent, i, bat)
  const fork = i === 1 && turning(parent, i, chunks)
  // All that shows of the Post Road from the wood.
  if (i === 1) mailbox(parent, center(i, 31.6) - 5.35, 0.1, -31.6, r)
  const water = new Cut()
  water.box(0, -0.61, -z.length * 0.5, 100, 0.17, z.length + 62, theme.water)
  for (let k = 0; k < 600; k++)
    water.box(
      r() * 50 - 25,
      -0.512,
      -r() * (z.length + 12),
      0.3 + r() * 2,
      0.02,
      0.09,
      choose(r, ['#7bc0bc', '#ffe0a1', '#338596']),
    )
  water.mesh(parent, 0, 0, 0, undefined, false)
  return (s, dt) => {
    for (const { chunk, start } of chunks) chunk.visible = start < s + 35 && start > s - 21
    if (fork) fork(s)
    for (const m of turn) m.rotation.z += dt * 0.268
  }
}
