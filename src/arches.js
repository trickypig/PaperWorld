import { Cut, cream, gold, ink, shade, TAU } from './paper.js'
import { banner } from './village.js'
import { skies } from './skies.js'

export function arch(parent, x, z, w, h, c, bannered) {
  const b = new Cut()
  for (const s of [-1, 1]) {
    const dx = s * w
    b.box(dx, h / 2, 0, 0.75, h, 0.82, c)
    b.box(dx, 0.47, 0, 1.1, 0.94, 1.138, shade(c, 0.79))
    for (const y of [1, h - 0.29, h]) b.box(dx, y, 0, 1, 0.176, 1, gold === c ? cream : shade(c, 1.25))
    const p = (t) => [dx * Math.cos(t), h + Math.sin(t) * w * 0.83, 0]
    for (let j = 0; j < 10; j++)
      b.beam(p((j * TAU) / 40), p(((j + 1) * TAU) / 40), 0.452, j % 2 ? c : shade(c, 0.816), 6)
    if (bannered) banner(b, dx, h + 0.14, 0.569, 1.36)
  }
  b.blade([0, h + w * 0.83 - 0.88, 0.428], [0, h + w * 0.83 + 0.589, 0.438], 0.44, gold)
  return b.mesh(parent, x, 0, z)
}

// The double doors at the end of an area. Returns a function that swings them from 0 (shut) to 1 (open).
export function questGate(parent, w, sky) {
  const { arch: stone, door: paint } = skies[sky]
  arch(parent, 0, 0, w, 2.7, stone, true)
  const trim = '#4d2633',
    bronze = '#c37635'
  const door = new Cut(),
    span = w - 0.36
  // Fold the boards along their centers and crop the tops to the curve of the arch.
  const top = (x) => 2.7 + 0.83 * Math.sqrt((w - 0.29) ** 2 - (span - x) ** 2)
  const boards = Math.ceil(span / 0.53)
  for (let j = 0; j < boards; j++) {
    const a = (span * j) / boards,
      b = (span * (j + 1)) / boards,
      mid = (a + b) / 2
    const low = [mid, 0.04, 0.09],
      high = [mid, top(mid), 0.09]
    door.quad([a, 0.04, 0], low, high, [a, top(a), 0], paint)
    door.quad(low, [b, 0.04, 0], [b, top(b), 0], high, shade(paint, 0.69))
    door.beam([a, top(a) - 0.19, 0.1], [b, top(b) - 0.19, 0.1], 0.056, gold)
  }
  door.box(span - 0.085, top(span) / 2, 0.06, 0.17, top(span), 0.22, trim)
  door.box(span - 0.143, top(span) / 2, 0.18, 0.034, top(span), 0.04, gold)
  for (const y of [0.55, 2.28, 3.47]) {
    door.box(span / 2, y, 0.13, span, 0.23, 0.12, trim)
    door.box(span / 2, y, 0.196, span, 0.045, 0.024, bronze)
    for (let j = 0; j < boards; j++)
      door.box(((j + 0.5) * span) / boards, y, 0.218, 0.096, 0.096, 0.06, gold, Math.PI / 4)
  }
  const y = 2.28
  for (let j = -3; j <= 3; j++) {
    const angle = (j * Math.PI) / 8,
      ray = j % 2 ? 1.09 : 1.54
    door.blade(
      [span, y, 0.26],
      [span - ray * Math.cos(angle), y + ray * Math.sin(angle), 0.26],
      j % 2 ? 0.096 : 0.155,
      j % 2 ? bronze : gold,
    )
  }
  const left = door.mesh(parent, -span, 0, -0.13)
  const right = left.clone()
  right.userData.shared = true
  right.scale.x = -1
  right.position.x = span
  parent.add(right)

  // A single stamped seal holds both leaves together until the latch releases.
  const seal = new Cut()
  seal.beam([0, 0, 0], [0, 0, 0.12], 0.79, bronze, 12, 0.72)
  seal.beam([0, 0, 0.12], [0, 0, 0.17], 0.71, gold, 12)
  seal.beam([0, 0, 0.17], [0, 0, 0.21], 0.59, '#b92031', 12)
  seal.beam([0, 0.12, 0.21], [0, 0.12, 0.24], 0.206, ink, 10)
  seal.quad([-0.17, -0.35, 0.246], [0.17, -0.35, 0.246], [0.076, 0.06, 0.246], [-0.076, 0.06, 0.246], ink)
  const lock = seal.mesh(parent, 0, y, 0.24)
  return (open) => {
    const release = Math.min(1, open / 0.22)
    lock.visible = release < 1
    lock.scale.setScalar((1 - release ** 3) * (1 + 0.22 * Math.sin(Math.PI * release)))
    lock.position.z = 0.24 + release * 0.36
    const swing = Math.max(0, (open - 0.18) / 0.82)
    left.rotation.y = 1.63 * swing * swing * (3 - 2 * swing)
    right.rotation.y = -left.rotation.y
  }
}
