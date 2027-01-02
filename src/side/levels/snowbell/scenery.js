import { Cut, choose, clamp, cream, gold, group, random } from '../../../paper.js'
import { fireflies } from '../../../clearings/foxShrine/fireflies.js'
import { oldMaple } from '../../../clearings/foxShrine/grove.js'
import { lamp } from '../../../clearings/foxShrine/pavilion.js'
import { drift, fir, icefall, rock, snow, snowfall, waylamp } from '../../../clearings/snowbell/craft.js'
import { wayOut } from '../../../wayOut.js'

const bark = '#562f39', goldCord = '#dba961'

// The trunks go down past the last visible branches. Leave windows in the
// canopy for glimpses of the sunset, or the frozen waterfall behind a jump.
function scenery(parent, run, winter) {
  const { end, ledges } = run.level
  const r = random(winter ? 71 : 69), m = new Cut()
  for (let j = 0; j < 3; j++) {
    for (let x = -32; x < end + 34; x += 1.9 + r() * 2) {
      const z = -10 - j * 7 - r() * 4
      const h = 15 + 9 * r() + j * 2 + x * 0.04
      // The bottom of a portrait view extends below the playable drop.
      m.tube(x, -29, z, 0.85, 17.2, bark, 6, h * 0.034)
      fir(m, x, -12, z, h, winter ? 0.9 : clamp((x - 68) / 130, 0, 0.34), r() * 2 - 1)
    }
  }
  for (const [i, { x, y, width }] of ledges.entries()) {
    if (winter) {
      // White, reliable ledges. The little ice needles hang below the lip.
      m.box(x, y - 1.02, 0, width, 1.7, 2.25, rock[0])
      m.box(x, y - 0.16, 0, width, 0.32, 2.45, snow[1])
      for (let a = -width / 2 + 0.31; a < width / 2; a += 0.65) {
        const h = 0.42 + r() * 1.54
        if (y < 7) m.rings(x + a, y, 0, [[-14, 1.27], [-3.3, 0.75], [-0.44, 0.64]], 5, choose(r, rock), r())
        m.tube(x + a, y - h, 1.17, 0.014, h - 0.15, '#a6e9ff', 5, 0.18)
        drift(m, r, x + a, y - 0.21, -1, 0.52, r() * 0.42)
      }
      if (width > 4) fir(m, x - width * 0.28, y - 2, -3.6, 7 + 5 * r(), 1)
    } else {
      const tx = x + width * 0.23
      m.rings(tx, -24, -3.3, [[0, 1.7], [y + 22, 0.98], [y + 35, 0.54, 0.62, -1]], 8, bark, i)
      for (const d of [-1, 1]) {
        m.beam([tx, y - 3, -3], [x + d * width * 0.46, y - 0.34, 0], 0.67, bark, 6, 0.3)
        m.beam([tx, y + 4.5, -3], [tx + 5.5 * d, y + 9.1, -4], 0.49, bark, 6, 0.15)
      }
      m.box(x, y - 0.38, 0, width, 0.61, 2, bark)
      for (let j = 0, n = Math.ceil(width / 0.48); j < n; j++) {
        const a = x - width / 2 + (j + 0.5) * width / n
        m.box(a, y - 0.075, 0, width / n - 0.018, 0.15, 2.17, choose(r, ['#c57242', '#de9152', '#b55b38']))
        if (r() < 0.62) m.blade([a, y - 0.1, 1.09], [a - 0.14, y - 0.54 - r(), 1.2], 0.22, choose(r, ['#be472f', '#ee8235', '#ddaf37']))
      }
      if (width > 3 && x < 95) {
        m.beam([tx, -18, -6.3], [tx, y + 2.2, -6.3], 1.16, '#402037', 8, 0.65)
        oldMaple(parent, tx, y + 1.8, -6.3, r, 1.25, i % 2 === 0)
      }
    }
  }
  for (const [x, y, d] of [[-2.5, 0, -1], [end + 2.3, ledges.at(-1).y, 1]]) waylamp(parent, m, x, y, -1, d)
  m.mesh(parent)
  const exits = [-1, 1].map(d => {
    const x = d < 0 ? -2.5 : end + 2, g = group(parent, x, d < 0 ? 0 : ledges.at(-1).y, 0)
    g.scale.setScalar(0.55)
    const way = { x, s: 0, dx: d, ds: 0, quiet: true }
    wayOut(g, null, way, winter ? snow : [gold, cream, '#f8682a'])
    return way
  })
  return (t, reduce) => {
    if (!reduce) for (const way of exits) way.drift(t)
  }
}

function swing(parent, deck) {
  // A parallelogram linkage keeps the walking surface level.
  const [ax, ay] = deck.anchor, g = group(parent), m = new Cut()
  const ropes = []
  for (const d of [-1, 1]) {
    const pivot = group(parent, ax + d * 1.66, ay, -0.77), cord = new Cut()
    cord.tube(0, -8, 0, 0.048, 8, goldCord, 5)
    cord.tube(0, -6.87, 0, 0.089, 0.38, '#d03121', 6)
    cord.mesh(pivot)
    ropes.push(pivot)
    m.box(d * 1.66, -0.21, 0, 0.19, 0.49, 1.92, goldCord)
  }
  for (const z of [-0.64, 0, 0.64]) m.beam([-2, -0.27, z], [2, -0.27, z], 0.31, bark, 7)
  m.box(0, -0.06, 0, 4, 0.13, 1.76, '#e59543')
  m.mesh(g)
  lamp(g, 0, -0.84, 0, 0.58, true)
  return () => {
    g.position.set(deck.x, deck.y, 0)
    for (const rope of ropes) rope.rotation.z = Math.atan2(deck.x - ax, ay - deck.y)
  }
}

export function boughScenery(parent, run) {
  const animate = scenery(parent, run, false), r = random(189), m = new Cut()
  for (const { anchor: [x, y] } of run.movers) {
    m.beam([x - 5, y, -0.8], [x + 5, y, -0.8], 0.25, bark, 7)
    m.beam([x, y, -0.8], [x + 2, y + 4, -6], 0.42, bark, 6)
  }
  m.mesh(parent)
  const logs = run.movers.map(o => swing(parent, o))
  const lights = group(parent)
  const firstSnow = snowfall(parent, r, 35, 14, 32)
  const flicker = fireflies(lights, r, 66, () => [70 + r() * 30, 4 + 4 * r(), -2 + r() * 3])
  return (dt, reduce) => {
    const { time, won } = run.player
    animate(time, reduce)
    logs.forEach(move => move())
    firstSnow(reduce ? 0 : time, 104, 5, -3, 0.55)
    lights.visible = won
    if (won) flicker(reduce ? 0 : time, 0)
  }
}

export function crackedIce(parent, o) {
  const m = new Cut()
  m.box(0, -0.18, 0, o.width, 0.36, 2.17, '#439fc9')
  for (const d of [-1, 1]) {
    m.beam([d * 1.2, 0.014, -1], [d * 0.3, 0.014, 0.14], 0.044, '#cffaff', 4)
    m.beam([d * 0.3, 0.014, 0.14], [d * 0.77, 0.014, 1.09], 0.044, '#cffaff', 4)
    m.beam([d * 0.77, 0.014, 1.09], [d * 0.51, -0.33, 1.09], 0.044, '#cffaff', 4)
  }
  const mesh = m.mesh(parent, o.x, o.y, 0)
  return (t, reduce) => {
    const age = o.rot.mend - o.gone
    mesh.visible = !o.gone || age < 0.72 || o.gone < 0.48
    mesh.position.y = o.y - (o.gone ? Math.min(19 * age * age, o.gone * 6) : 0.13 * o.worn)
    mesh.rotation.z = reduce ? 0 : o.worn * 0.049 * Math.sin(46 * t)
  }
}

export function iceScenery(parent, run) {
  const animate = scenery(parent, run, true), r = random(713), m = new Cut()
  const sheets = run.movers.map(o => crackedIce(parent, o))
  const snowing = snowfall(parent, r, 56, 14, 122), plumes = []
  for (const { from, to } of run.level.winds) {
    const x = (from + to) / 2
    icefall(m, r, x, -9, -7, 9, 18 + x * 0.05)
    for (let j = 0; j < 6; j++) {
      const flakes = new Cut()
      for (let i = 0; i < 11; i++) {
        const a = (r() - 0.5) * 6, h = r() * 3, z = r() - 0.5
        flakes.blade([a, h, z], [a + 0.12, h + r() * 0.51 + 0.13, z], 0.053, '#dcffff')
      }
      plumes.push({ mesh: flakes.mesh(parent, x, 0, 0, 'light'), x, j })
    }
  }
  // Layer ice behind the ledge to tie the cache to the face of the fall.
  const { x, y } = run.level.chest
  for (const dx of [-0.84, 0, 0.84]) {
    m.beam([x + dx, y - 0.73, -0.8], [x + dx, y - 1.75, -7], 0.72, '#77bbdf', 6, 1.02)
    m.tube(x + dx, y - 2.64, 0.78, 0.02, 1.2, '#89cde1', 5, 0.45)
  }
  m.mesh(parent)
  return (dt, reduce, camera) => {
    const { time, won, power } = run.player, t = reduce ? 0 : time
    animate(t, reduce)
    for (const move of sheets) move(t, reduce)
    snowing(t, camera.position.x, 3, -3)
    for (const { mesh, x, j } of plumes) {
      const phase = (t * 0.56 + j / 6) % 1
      mesh.position.y = x * 0.05 + phase * 13 - 4
      mesh.position.x = x + Math.sin(phase * 5 + j)
      mesh.scale.y = 0.38 + Math.sin(phase * Math.PI) + (won ? clamp(1 - power, 0, 1) : 0)
    }
  }
}
