import { Cut, group, gold, shade } from './paper.js'

// Each profile is a series of [height, half-width] folds above the grip.
const blades = [
  {
    name: 'Papersteel',
    color: '#fff1c9',
    edge: '#ffc763',
    trail: '#ffdd84',
    profile: [
      [0.22, 0.091],
      [1.09, 0.072],
      [1.33, 0],
    ],
  },
  {
    name: 'Frostbite',
    color: '#278ee9',
    edge: '#cbfbff',
    trail: '#65dcff',
    profile: [
      [0.22, 0.085],
      [0.39, 0.135],
      [1.14, 0.1],
      [1.45, 0],
    ],
  },
  {
    name: 'Briar',
    color: '#00ae76',
    edge: '#ceff99',
    trail: '#65ffb9',
    profile: [
      [0.22, 0.1],
      [0.36, 0.17],
      [0.51, 0.095],
      [0.96, 0.155],
      [1.25, 0.095],
      [1.51, 0],
    ],
  },
  {
    name: 'Nightfall',
    color: '#9944f6',
    edge: '#ffcbff',
    trail: '#cd8dff',
    profile: [
      [0.22, 0.11],
      [0.45, 0.175],
      [0.53, 0.11],
      [1.04, 0.11],
      [1.01, 0.195],
      [1.56, 0],
    ],
  },
  {
    name: 'Sunfire',
    color: '#ff451d',
    edge: '#ffe765',
    trail: '#ff9238',
    profile: [
      [0.22, 0.14],
      [0.42, 0.22],
      [0.55, 0.126],
      [0.76, 0.17],
      [0.84, 0.12],
      [1.24, 0.125],
      [1.62, 0],
    ],
  },
  {
    name: 'Dawnstar',
    color: '#fff7df',
    edge: '#ffb21d',
    inlay: '#00bfd9',
    trail: '#fff4a4',
    profile: [
      [0.22, 0.125],
      [0.51, 0.215],
      [0.62, 0.133],
      [1.15, 0.115],
      [1.08, 0.195],
      [1.68, 0],
    ],
  },
]

export function swordDesign(damage) {
  return blades[damage - 1] ?? blades[0]
}

function foldedBlade(parent, design) {
  const { profile, color, edge, inlay = edge } = design
  const steel = new Cut()
  // Mirror the folds and inlays so the blade also reads from behind the knight.
  for (const face of [-1, 1]) {
    for (const side of [-1, 1]) {
      const ridge = ([y, w]) => [0, y, face * (w ? 0.058 : 0)]
      const bevel = ([y, w]) => [side * w * 0.64, y, face * (w ? 0.032 : 0)]
      const rim = ([y, w]) => [side * w, y, 0]
      for (let j = 1; j < profile.length; j++) {
        const a = profile[j - 1],
          b = profile[j]
        steel.quad(ridge(a), bevel(a), bevel(b), ridge(b), side === face ? color : shade(color, 0.55))
        steel.quad(bevel(a), rim(a), rim(b), bevel(b), edge)
      }
    }
    steel.blade([0, 0.3, face * 0.061], [0, 0.66, face * 0.061], 0.048, inlay, [0, 0, 0], [0, 0, face])
    steel.blade([0, 0.68, face * 0.061], [0, 1.0, face * 0.061], 0.022, inlay, [0, 0, 0], [0, 0, face])
  }
  steel.rings(
    0,
    0,
    0,
    [
      [0.102, 0.01],
      [0.2, 0.096, 0.13],
      [0.304, 0.01],
    ],
    4,
    color,
  )
  steel.mesh(parent, 0, 0, 0, 'light')
}

export function equipSword(parent, damage) {
  const design = swordDesign(damage)
  const model = group(parent)
  const hilt = new Cut()
  hilt.tube(0, -0.28, 0, 0.05, 0.49, '#53232a', 8)
  hilt.tube(0, -0.3, 0, 0.074, 0.074, gold)
  if (damage === 1) {
    hilt.box(0, 0.19, 0, 0.45, 0.078, 0.095, gold)
    hilt.rings(
      0,
      0,
      0,
      [
        [0.22, 0.091, 0.041],
        [1.09, 0.072, 0.03],
        [1.33, 0.001, 0.001],
      ],
      4,
      design.color,
    )
    hilt.blade([0, 0.226, 0.044], [0, 1.31, 0.003], 0.03, design.edge)
  } else {
    // Roll the flat of the sword towards the chase camera.
    model.rotation.y = 1.02
    foldedBlade(model, design)
    const span = 0.24 + damage * 0.03
    for (const side of [-1, 1]) {
      hilt.blade([0, 0.17, 0], [side * span, 0.32, 0], 0.082, gold)
      if (damage >= 3) hilt.blade([0, 0.18, 0], [side * span * 0.73, 0.47, 0], 0.064, gold)
      if (damage >= 5) hilt.blade([0, 0.16, 0], [side * span * 0.9, 0.085, 0], 0.056, '#ff923b')
    }
    hilt.rings(
      0,
      0,
      0,
      [
        [0.06, 0.024],
        [0.2, 0.163, 0.1],
        [0.36, 0.012],
      ],
      4,
      gold,
    )
  }
  hilt.mesh(model)
  return model
}

export function swordPreview(damage) {
  const { profile, color, edge, inlay = edge } = swordDesign(damage)
  const outline = (scale) =>
    [
      ...profile.map(([y, w]) => [y, -w * scale]),
      ...profile
        .slice()
        .reverse()
        .map(([y, w]) => [y, w * scale]),
    ].join(' ')
  const span = damage === 1 ? 0.225 : 0.24 + damage * 0.03
  const left = (profile.at(-1)[0] - 0.345 - 2.16) / 2
  return `<div class="sword-preview"><svg aria-hidden="true" viewBox="${left} -0.46 2.16 0.92">
    <path stroke="#ab6542" stroke-width=".11" d="M-.25 0H.22"/>
    <circle cx="-.26" r=".085" fill="${gold}"/>
    <polygon points="${outline(1)}" fill="${edge}"/>
    <polygon points="${outline(0.64)}" fill="${color}"/>
    <path d="M.3 0L.46 -.048 .66 0 .46 .048Z M.68 0L.82 -.022 1 0 .82 .022Z" fill="${inlay}"/>
    <path d="M.15 0L.31 -${span} .28 0 .31 ${span}Z" fill="${gold}"/>
    <path d="M.06 0L.2 -.12 .34 0 .2 .12Z" fill="${color}" stroke="${gold}" stroke-width=".03"/>
  </svg></div>`
}
