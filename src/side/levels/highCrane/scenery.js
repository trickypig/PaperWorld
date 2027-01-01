import { Cut, choose, cream, group, random } from '../../../paper.js'
import { lantern, tree } from '../../../village.js'
import { wayOut } from '../../../wayOut.js'
import { star, starlight } from '../../../clearings/oldQuarry/stone.js'
import { starMite } from '../../mite.js'
import { ledges, wheels } from './level.js'
import { guardian, outcrop, pitWall, shrine, woods } from './valley.js'
import { booms, brake, bucket, footings, hangingOffice, haulage, line, skyline, slab, tower } from './works.js'

const find = part => ledges.find(l => l.part === part)
const landing = find('landing'), nook = find('nook'), trail = find('trail'), scaffold = find('scaffold')

function stone(parent, r) {
  const m = new Cut()
  for (const part of ['landing', 'shelf', 'terrace', 'nook', 'trail']) outcrop(m, r, find(part), { green: part === 'trail' })
  // The best seam in the quarry is down on the lower shelf.
  for (let i = 0; i < 9; i++) star(m, nook.x - 1.8 + i * 0.45, nook.y - 0.3 - r() * 0.9, 1.34 + r() * 0.08, 0.08 + r() * 0.12, starlight, { up: true, turn: r() })
  // Steps down to camp at one end, and up toward the shrine at the other.
  for (let i = 0; i < 9; i++) m.box(landing.x - landing.width / 2 - 0.3 - i * 0.55, -0.25 - i * 0.34, 0, 0.6, 0.18, 2, choose(r, ['#c98a52', '#b9753f', '#d79a5e']))
  for (let i = 0; i < 8; i++) m.box(trail.x + trail.width / 2 + 0.1 + i * 0.6, trail.y + 0.1 + i * 0.3, -0.5 - i * 0.35, 0.7, 0.3, 2.2, choose(r, ['#d8c9a0', '#c9ba94', '#e6d7ad']))
  m.mesh(parent)
}

// Where the mite runs: down the leg of the scaffold, across to the shelf and into a crack.
const run = [[scaffold.x + 1, scaffold.y], [scaffold.x + 1.45, scaffold.y - 0.1], [scaffold.x + 1.6, nook.y + 0.2], [nook.x - 2, nook.y], [nook.x + 1.7, nook.y], [nook.x + 1.9, nook.y - 0.5]]

export function craneScenery(scene, { level, player, movers }) {
  const r = random(4507)
  pitWall(scene, r)
  const mist = woods(scene, r), breathe = guardian(scene, r)
  shrine(scene, r)
  stone(scene, r)
  footings(scene, r)
  const slabs = movers.filter(o => o.part === 'slab')
  booms(scene, slabs)
  const wheel = haulage(scene), hung = tower(scene, r), lever = brake(scene), mite = starMite(scene, run)
  hangingOffice(scene, r)
  for (const [x, z, size, pine] of [[-4.6, -3.2, 0.75, true], [104.6, -2.8, 1.05, true], [107, -5, 1.1, false]])
    tree(group(scene, 0, x < 0 ? 0 : trail.y, 0), x, z, r, size, pine)
  for (const [x, y] of [[2.4, 0], [95, trail.y]]) lantern(group(scene, x, y, -0.85), 0, 1.94, 0, 0.8, true)
  const lower = brake(scene, level.secondLever)
  lower.name = 'trailBrake'
  const ways = [-1, 1].map(dx => {
    const way = { x: dx < 0 ? -2.4 : trail.x, s: 0, dx, ds: 0, quiet: true }
    const out = group(scene, way.x, dx < 0 ? 0 : trail.y, 0)
    out.scale.setScalar(0.6)
    wayOut(out, null, way)
    return way
  })

  const loads = movers.map(o => {
    const mesh = o.part === 'bucket' ? bucket(scene, r, o.width) : slab(scene, r, o.width, o.part === 'great')
    return { o, mesh, ropes: o.part === 'bucket' ? [] : Array.from({ length: 5 }, () => line(scene)) }
  })
  const flecks = new Cut()
  for (let i = 0; i < 260; i++) flecks.box(-8 + r() * 116, -3 + r() * 18, r() * 6 - 4.5, 0.035, 0.035, 0.035, cream, r(), r())
  const dust = flecks.mesh(scene, 0, 0, 0, 'light')
  let thrown = player.won ? 1 : 0

  return (dt, reduce) => {
    const t = player.time
    for (const { o, mesh, ropes } of loads) {
      mesh.position.set(o.x, o.y, 0)
      if (!ropes.length) continue
      // A sling from each corner to the hook, and one line up from there.
      const top = o.pivot ? [...o.pivot, 0] : skyline(o.x), up = o.pivot ? 0.42 : 0.5
      const hook = [o.x, o.y, 0].map((v, k) => v + (top[k] - v) * up)
      let n = 0
      for (const x of [-1, 1]) for (const z of [-0.85, 0.85]) ropes[n++]([o.x + x * (o.width / 2 - 0.3), o.y, z], hook)
      ropes[n](hook, top)
    }
    thrown = player.won ? reduce ? 1 : Math.min(1, thrown + dt * 2.6) : 0
    lower.rotation.z = lever.rotation.z = 0.62 - 1.24 * thrown ** 2 * (3 - 2 * thrown)
    mite(t, reduce)
    if (reduce) return
    // The chain drives both wheels the same way.
    for (const mesh of wheel) mesh.rotation.z = -t * level.haul / wheels.radius
    hung.rotation.z = 0.05 * Math.sin(t * 0.8)
    breathe(t)
    for (const way of ways) way.drift(t)
    mist.forEach(({ mesh, pace }, i) => { mesh.position.x = Math.sin(t * pace * 0.4 + i) * 1.8 })
    dust.position.set(Math.sin(t * 0.3) * 0.6, Math.sin(t * 0.21) * 0.4, 0)
  }
}
