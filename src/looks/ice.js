import { MeshBasicMaterial } from 'three'
import { Cut, TAU, group } from '../paper.js'

const glass = new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.42, depthWrite: false })
const polar = ['#236ad0', '#63e6ff', '#e5fcff']

// A hexagonal prism with a sharp tip. The spider carries smaller ones on its back.
export function crystal(m, x, y, z, w, height, lean = 0) {
  m.rings(x, y, z, [[0, w * 0.55], [height * 0.2, w, w, lean * 0.24],
    [height * 0.68, w * 0.74, w * 0.74, lean * 0.66], [height, 0.003, 0.003, lean]], 6, polar)
}

// The same snowflake grows between the fangs and spins down the trail.
export function iceShot(parent) {
  const m = new Cut()
  m.rings(0, 0, 0, [[-0.26, 0.01], [0, 0.27], [0.26, 0.01]], 6, ['#156bda', '#5cecff'])
  for (let j = 0; j < 6; j++) {
    const a = TAU * j / 6
    const at = (d, off = 0) => [d * Math.sin(a + off), d * Math.cos(a + off), 0.07]
    m.blade(at(0), at(0.52), 0.089, '#a2ffff')
    m.beam(at(0.18), at(0.49), 0.025, '#fffaff', 4)
    for (const side of [-1, 1]) m.beam(at(0.28), at(0.42, side * 0.33), 0.027, '#3cd9ff', 4)
  }
  const mesh = m.mesh(parent, 0, 0, 0, 'light', false)
  mesh.rotation.x = -0.52
  return mesh
}

// Keep the face and scarf visible through a shell of blue ice. The solid
// crystals grow from the boots, then split apart just before control returns.
export function iceShell(parent) {
  const shell = group(parent), skin = new Cut(), rim = new Cut()
  skin.rings(0, 0, 0, [[0.02, 0.81], [0.54, 1], [2.25, 1.05], [2.57, 0.61], [2.76, 0.03]],
    7, ['#3279ca', '#51ceff', '#85efff', '#e4ffff'])
  skin.mesh(shell, 0, 0, 0, glass, false)
  for (let i = 0; i < 7; i++) {
    const a = i * TAU / 7, edge = (y, r) => [Math.sin(a) * r, y, Math.cos(a) * r]
    rim.beam(edge(0.54, 1), edge(2.25, 1.05), 0.014, '#61e2fa', 3)
    rim.beam(edge(2.25, 1.05), edge(2.57, 0.61), 0.022, '#deffff', 3)
    crystal(rim, ...edge(0, 0.87), 0.23, 0.61 + Math.abs(Math.sin(a)) * 0.66, Math.sin(a) * 0.28)
  }
  rim.mesh(shell, 0, 0, 0, 'light', false)
  return (left, reduce) => {
    shell.visible = left > 0
    const split = reduce ? 0 : Math.max(0, 1 - left / 0.16)
    shell.scale.set(1 + split * 0.28, 1 - split * 0.91, 1 + split * 0.28)
  }
}
