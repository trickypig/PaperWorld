import { Cut, cream, gold, ink } from '../paper.js'
import { center } from '../story.js'
import { tuning } from '../tuning.js'

function build(root, body, m) {
  m.rings(0, 0, 0, [
    [-0.4, 0.08], [-0.13, 0.28, 0.23], [0.16, 0.32, 0.25], [0.29, 0.13],
  ], 7, [ink, '#513463', '#764974'])
  m.rings(0, 0.17, 0.13, [
    [-0.21, 0.13], [-0.04, 0.37, 0.28], [0.16, 0.32, 0.26], [0.24, 0.16],
  ], 8, [ink, '#37213e', '#623f75'])
  const wings = []
  for (const side of [-1, 1]) {
    const p = (x, y, z) => [side * x, y, z]
    m.beam(p(0.09, -0.26, 0), p(0.1, -0.47, 0), 0.045, gold, 5)
    m.blade(p(0.13, 0.18, 0.15), p(0.47, 0.74, 0.04), 0.18, '#553466')
    m.blade(p(0.19, 0.29, 0.22), p(0.43, 0.63, 0.11), 0.1, '#fc5b64')
    m.blade(p(0.05, 0.16, 0.42), p(0.29, 0.27, 0.32), 0.078, gold)
    m.blade(p(0.12, 0.09, 0.39), p(0.09, -0.09, 0.4), 0.049, cream)
    m.blade(p(0, -0.25, 0.21), p(0.31, 0.04, 0.12), 0.08, '#d53156')

    // Pleats radiate from the thumb to the points of the scalloped wing.
    const wing = new Cut()
    const wrist = p(0.53, 0.49, 0.08)
    const edge = [
      p(0, 0, 0), p(0.1, -0.37, -0.12), p(0.34, -0.21, -0.19),
      p(0.64, -0.44, -0.09), p(0.75, -0.11, -0.23), p(1.07, -0.2, -0.12),
      p(1.08, 0.12, -0.25), p(1.42, 0.27, -0.21),
    ]
    for (let j = 1; j < edge.length; j++) {
      wing.triangle(wrist, edge[j - 1], edge[j], j % 2 ? '#a42d68' : '#6c275e')
      if (j % 2) wing.beam(wrist, edge[j], 0.034, '#341f48', 4, 0.014)
    }
    wing.beam(edge[0], wrist, 0.067, ink, 5, 0.05)
    wing.beam(wrist, edge.at(-1), 0.053, ink, 5, 0.014)
    wing.beam(wrist, p(0.49, 0.65, 0.09), 0.05, cream, 5, 0.003)
    wings.push({ side, mesh: wing.mesh(body, side * 0.21, 0.04) })
  }

  return (f, dt, t, reduce) => {
    const lift = Math.min(1, Math.min(f.flight, 1 - f.flight) * 4.5)
    const unfold = f.wind > 0 ? 1 - f.wind / tuning.enemies.bat.windup : f.flight > 0 && f.flight < 0.5 ? 1 : 0
    const open = lift + 0.45 * unfold * (1 - lift)
    const flap = reduce ? 0 : 0.57 * Math.sin(t * 21) * lift
    body.position.y = f.y
    body.rotation.z = f.side * (f.flight > 0.5 ? -1 : 1) * Math.PI * (1 - lift)
    body.rotation.y = -f.side * lift * 0.38
    body.rotation.x = f.flash > 0 ? -0.45 : 0
    for (const { side, mesh } of wings) {
      mesh.rotation.z = side * (flap - 1.49 * (1 - open))
      mesh.scale.setScalar(0.39 + 0.61 * open)
    }
  }
}

export const bat = {
  warning: 'lane',
  build,
  // The body banks with the flight path instead of turning to the knight.
  face: () => 0,
  // The lane marks the crossing from perch to perch.
  placeWarning(f, lane, zone) {
    lane.position.set(center(zone, f.s) + f.side * f.span, 0.087, -f.s)
    lane.rotation.y = (-f.side * Math.PI) / 2
    lane.scale.z = f.span * 2
    return f.wind > 0 || (f.flight > 0 && f.flight < 0.8 && !f.spent)
  },
  barHeight: (f) => f.y + 0.93,
}
