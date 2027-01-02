import { Cut, TAU, clamp, cream, group, ink } from '../paper.js'

const silver = { steel: ['#c9d6da', '#8ea5ae', '#6b838f'], edge: '#f7fbf4', grip: '#6d4629', gaze: [cream, ink] }
// After seven days in the ink. Only the edge still shines.
const black = { steel: ['#3d4468', '#2b2a4a', '#231f3a'], edge: '#aab6e2', grip: '#34365a', gaze: ['#aab6e2', '#14122a'] }

// Long, silver and sharp along one side, with a handle where its tail should be. It faces along x.
export function pike(parent, { steel, edge, grip, gaze: [white, eye] } = silver) {
  const g = group(parent), m = new Cut()
  g.name = 'pike'
  const back = [[-0.52, 0.1], [-0.2, 0.17], [0.3, 0.16], [0.62, 0.07], [0.98, -0.02]]
  const belly = [[-0.52, -0.1], [-0.2, -0.19], [0.3, -0.18], [0.62, -0.09], [0.98, -0.02]]
  for (const s of [-1, 1]) {
    for (let j = 0; j < back.length - 1; j++) {
      const [a, b] = [back[j], back[j + 1]], [c, d] = [belly[j], belly[j + 1]], wide = k => s * 0.1 * (1 - k / 4)
      const mid = (p, q, k) => [p[0], (p[1] + q[1]) / 2, wide(k)]
      m.quad([...a, 0], [...b, 0], mid(b, d, j + 1), mid(a, c, j), steel[j % 2])
      m.quad(mid(a, c, j), mid(b, d, j + 1), [d[0], d[1], 0], [c[0], c[1], 0], j % 2 ? steel[2] : steel[1])
    }
    // The cutting edge, and the line of an eye that has seen better letters.
    m.beam([0.66, 0.02, s * 0.045], [0.66, 0.02, s * 0.075], 0.045, white, 8)
    m.beam([0.66, 0.02, s * 0.075], [0.66, 0.02, s * 0.085], 0.022, eye, 6)
    m.beam([0.94, -0.03, s * 0.012], [0.7, -0.07, s * 0.05], 0.01, eye, 3)
    m.blade([-0.02, -0.02, s * 0.08], [-0.3, -0.14, s * 0.2], 0.07, steel[1])
  }
  for (let j = 0; j < belly.length - 1; j++) m.beam([...belly[j], 0], [...belly[j + 1], 0], 0.022, edge, 4)
  m.blade([0.16, 0.14, 0], [-0.26, 0.36, 0], 0.12, steel[2])
  // The handle, with its two rivets.
  m.beam([-0.5, 0, 0], [-0.98, 0.02, 0], 0.085, grip, 7, 0.11)
  for (const x of [-0.63, -0.83]) m.beam([x, 0.01, -0.12], [x, 0.01, 0.12], 0.026, '#e3b557', 6)
  m.mesh(g)
  return g
}

export function ring(parent, color = '#f3fbf0') {
  const m = new Cut(), at = (j, r) => [r * Math.sin(j * TAU / 20), 0, r * Math.cos(j * TAU / 20)]
  for (let j = 0; j < 20; j++) if (j % 5) m.quad(at(j, 1), at(j + 1, 1), at(j + 1, 0.86), at(j, 0.86), color)
  const mesh = m.mesh(parent, 0, 0, 0, 'light', false)
  mesh.visible = false
  return mesh
}

// Draw the pikes, the bubbles that come up before each, and the rings they leave on the water at height
// `water`, or wherever the `tide` has got to. Before a black one there's only a ring, spreading.
// Returns (dt, t, reduce) => {}.
export function pikeView(stage, { leapers, player: p, level }) {
  const pale = '#c3cbee'
  const shoal = leapers.map((o, i) => {
    const spread = o.black ? [ring(stage, pale), ring(stage, pale), ring(stage, pale)] : []
    const beads = Array.from({ length: o.black ? 0 : 9 }, (_, j) => {
      const m = new Cut(), r = 0.035 + (j * 7 % 5) * 0.015
      m.rings(0, 0, 0, [[-r, r * 0.4], [-r * 0.6, r * 0.85], [0, r], [r * 0.6, r * 0.85], [r, r * 0.4]], 9, j % 2 ? '#f3fbf0' : '#cfe9df')
      return { mesh: m.mesh(stage, 0, 0, 0, 'light', false), at: j * 2.4, late: (j * 5 % 9) / 9 }
    })
    const tone = o.black ? pale : undefined
    return { o, model: pike(stage, o.black ? black : silver), beads, spread, rings: [ring(stage, tone), ring(stage, tone)], gone: 9, from: [0, 0], was: false, i }
  })
  return (dt, t, reduce) => {
    const water = level.tide?.level(t) ?? level.water
    for (const one of shoal) {
      const { o, model, beads, spread, rings } = one
      const swatted = o.swatted !== undefined ? t - o.swatted : 9
      model.visible = o.out || swatted < 0.9 && !reduce
      if (o.out) {
        const [x, y] = o.path(t + 0.02) ?? [o.x + o.way * 0.05, o.y - 0.2]
        model.position.set(o.x, o.y, 0)
        model.rotation.set(0, o.way < 0 ? Math.PI : 0, 0)
        model.rotation.z = Math.atan2(y - o.y, Math.abs(x - o.x))
      } else if (model.visible) {
        // Swatted, it goes over and over and back into the water.
        model.position.y += dt * (5 - swatted * 22)
        model.position.x += dt * 5 * (model.position.x < p.x ? -1 : 1)
        model.rotation.z += dt * 16
        if (model.position.y < water) model.visible = false
      }
      const up = o.rising
      beads.forEach(({ mesh, at, late }) => {
        mesh.visible = !!up
        if (!up) return
        const u = reduce ? late : (t * 1.7 + late) % 1
        mesh.position.set(up[0] + Math.sin(at) * 0.42, water + 0.05 + u * 0.32, Math.cos(at) * 0.5)
        mesh.scale.setScalar(0.7 + u * 0.9)
      })
      spread.forEach((mesh, k) => {
        mesh.visible = !!up
        if (!up) return
        // It starts as a dimple, and each ring goes out further than the last.
        const u = reduce ? (k + 1) / 3 : (t * 1.3 + k / 3) % 1
        mesh.position.set(up[0], water + 0.05, 0)
        mesh.scale.set(0.15 + u * 1.15, 1, 0.12 + u * 0.85)
      })
      // One ring where it leaves the water, and another where it goes back in.
      if (one.was !== o.out && !(o.sent !== null && o.sent === o.turn(t))) {
        one.gone = 0
        one.from = [o.x, o.out ? 0 : 1]
      }
      one.was = o.out
      one.gone += dt
      rings.forEach((mesh, k) => {
        const u = clamp(one.gone / 0.8 - k * 0.22, 0, 1)
        mesh.visible = u > 0 && u < 1 && !reduce
        mesh.position.set(one.from[0], water + 0.04, 0)
        mesh.scale.set(0.3 + u * 1.3, 1, 0.3 + u)
      })
    }
  }
}
