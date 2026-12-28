import * as T from 'three'
import { Cut, group, TAU } from '../paper.js'
import { tuning } from '../tuning.js'

const { rockfall } = tuning.enemies.king

const red = new T.MeshBasicMaterial({
  color: 0xff351a, transparent: true, opacity: 0.28, depthWrite: false,
})
const rim = new T.MeshBasicMaterial({ color: 0xff4522 })
const timer = new T.MeshBasicMaterial({ color: 0xffce66 })

function marker(parent, inner, outer, y, material) {
  const ring = new T.Mesh(new T.RingGeometry(inner, outer, 48), material)
  ring.rotation.x = -Math.PI / 2
  ring.position.y = y
  parent.add(ring)
  return ring
}

function strike(parent, index) {
  const root = group(parent)
  const warning = group(root)
  marker(warning, 0, rockfall.radius, 0.075, red)
  marker(warning, rockfall.radius - 0.095, rockfall.radius, 0.08, rim)
  const countdown = marker(warning, rockfall.radius - 0.055, rockfall.radius, 0.085, timer)
  const m = new Cut()
  // The local origin is the tip, so every spire touches its mark at the same time.
  m.rings(0, 0, 0, [
    [0, 0.008], [0.86, 0.22, 0.19, 0.04], [1.08, 0.25, 0.23, 0.06],
    [1.14, 0.28, 0.25, 0.06], [2.25, 0.48, 0.43, -0.06], [2.52, 0.34, 0.31, -0.1],
  ], 7, ['#efcfff', '#a989eb', '#f9ddff', '#705393', '#433964'])
  for (let j = 0; j < 4; j++) {
    const a = j * TAU / 4
    const x = Math.sin(a), z = Math.cos(a)
    m.beam([x * 0.42, 2.23, z * 0.42], [x * 0.37, 0.55 + j * 0.22, z * 0.37],
      0.17, j % 2 ? '#8661b7' : '#b48cea', 5, 0.005)
  }
  const spike = m.mesh(root)
  spike.rotation.y = index * 2.4
  const chips = new Cut()
  for (let j = 0; j < 7; j++) {
    const a = j * TAU / 7
    const x = Math.sin(a), z = Math.cos(a)
    chips.beam([x * 0.2, 0, z * 0.2], [x * 0.43, 0.24 + (j % 3) * 0.12, z * 0.43],
      0.14, j % 2 ? '#c498ed' : '#7555a8', 4, 0.015)
  }
  const fragments = chips.mesh(root)
  return { root, warning, countdown, spike, fragments }
}

// Reuse the same meshes for successive slams. All timing follows the simulation clock.
export function rockfallView(parent) {
  const pool = []
  return (fall, camera, reduce) => {
    const sites = fall?.sites ?? []
    while (pool.length < sites.length) pool.push(strike(parent, pool.length))
    const age = fall?.age ?? 0
    const impact = age - rockfall.fallTime
    const drop = T.MathUtils.clamp(1 + impact / 0.72, 0, 1)
    for (const [i, part] of pool.entries()) {
      const site = sites[i]
      part.root.visible = !!site
      if (!site) continue
      part.root.position.set(site.x, 0, -site.s)
      part.warning.visible = impact < 0
      part.countdown.scale.setScalar(0.1 + 0.9 * Math.min(1, age / rockfall.fallTime))
      part.spike.visible = drop > 0
      part.spike.position.y = 6.5 * (1 - drop * drop)
      part.spike.scale.y = (0.9 + (i % 3) * 0.12) * (1 - T.MathUtils.smoothstep(impact, 0.06, 0.27))
      part.fragments.visible = impact >= 0
      if (impact >= 0) {
        const t = impact / 0.45
        part.fragments.position.y = 2.4 * t * (1 - t)
        part.fragments.scale.set(1 + t * 2, 1 - t, 1 + t * 2)
      }
    }
    if (!fall || reduce) return
    const strength = impact < 0 ? 0.022 + 0.115 * Math.exp(-6 * age) : 0.16 * Math.exp(-9 * impact)
    camera.position.x += strength * Math.sin(age * 71)
    camera.position.y += strength * Math.cos(age * 53)
  }
}
