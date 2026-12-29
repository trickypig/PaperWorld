import { Cut, choose, cream, gold, red } from '../../paper.js'
import { lantern } from '../../village.js'
import { landing, water } from './layout.js'

const lacquer = '#a72034', oak = '#753a31', iron = '#462338'

// Cut the arch from both elevations of the bridge, joining the inside faces
// into a continuous stone vault. A deeper keystone carries the sun seal.
function vault(m, r) {
  const count = 19
  function stone(j, outer, z) {
    const a = Math.PI * j / count
    return [-(outer ? 3.83 : 3.25) * Math.cos(a),
      water - 0.14 + (outer ? 3.06 : 2.52) * Math.sin(a), z]
  }
  for (let j = 0; j < count; j++) {
    const p = (k, z) => stone(j + k, false, z)
    m.quad(p(0, -11.1), p(1, -11.1), p(1, -6.9), p(0, -6.9), j % 2 ? '#826071' : '#74566b')
    for (const side of [-1, 1]) {
      const z = -9 + 2.1 * side
      const q = k => stone(j + k, true, z)
      const top = k => [q(k)[0], -0.07, z]
      m.quad(q(0), q(1), top(1), top(0), choose(r, ['#cba78e', '#e0bfa2', '#d6af91']))
      m.quad(p(0, z), p(1, z), q(1), q(0), j % 2 ? '#fff4d2' : '#f6dfbd')
      m.beam(p(0, z), q(0), 0.014, '#936969', 4)
      m.beam(q(0), q(1), 0.048, cream)
    }
  }
  for (const sign of [-1, 1]) {
    for (let j = 0; j < 6; j++)
      m.box(sign * 3.88, water + 0.24 + j * 0.5, -9, 0.9, 0.49, 4.39, j % 2 ? '#d6b49a' : '#f4d8b4')
    for (const side of [-1, 1]) {
      const z = -9 + side * 2.18
      m.box(sign * 3.88, -0.25, z, 1, 0.34, 0.52, cream)
      m.box(sign * 3.88, -0.54, z, 0.81, 0.23, 0.33, '#a56a50')
      m.box(sign * 3.88, -0.54, z, 0.85, 0.08, 0.35, gold)
    }
  }
  // White coping, a dark drip line and a red, gold-edged sun medallion.
  for (const side of [-1, 1]) {
    const z = -9 + side * 2.11
    m.box(0, -0.15, z, 8.72, 0.12, 0.21, '#905751')
    m.box(0, -0.063, z, 8.72, 0.12, 0.31, '#fff1d1')
    m.beam([0, -0.3, z], [0, -0.3, z + side * 0.2], 0.39, gold, 8)
    m.beam([0, -0.3, z], [0, -0.3, z + side * 0.23], 0.32, red, 8)
    m.sprig(0, -0.52, z + 0.25, 0.47, cream)
  }
}

function deck(parent, m, r) {
  m.box(0, -0.073, -9, 8.8, 0.116, 4.2, '#a67b68')
  const colors = ['#f4d6b1', '#ffe6be', '#f4c89b', '#f4dbae', '#fff2ce']
  for (let i = 0; i < 12; i++) {
    const x = (i - 5.5) * 0.73
    for (let j = -3; j <= 3; j++)
      m.box(x, -0.01, -9 + j * 0.57, 0.716, 0.052, 0.557, choose(r, colors))
    for (const side of [-1, 1]) {
      const z = -9 + side * 1.62
      m.box(x, 0.023, z, 0.73, 0.01, 0.32, '#ba6946')
      m.box(x, 0.033, z, 0.22, 0.01, 0.22, cream, 0, 0, Math.PI / 4)
    }
  }
  for (const side of [-1, 1]) {
    const z = -9 + side * 2
    for (let i = -4; i <= 4; i++) {
      const x = i * 0.98, end = Math.abs(i) === 4
      const w = end ? 0.34 : 0.16
      m.box(x, 0.48, z, w, 1.04, w, '#832137')
      m.box(x, 0.12, z, w + 0.11, 0.24, w + 0.11, iron)
      m.box(x, 1.01, z, w + 0.08, 0.11, w + 0.08, gold)
      if (end) {
        m.box(x, 1.13, z, 0.51, 0.15, 0.51, iron)
        lantern(parent, x, 1.2, z, 1.05)
      } else m.tube(x, 1.07, z, 0.104, 0.13, gold, 5, 0)
    }
    m.box(0, 0.37, z, 7.92, 0.1, 0.11, lacquer)
    m.box(0, 0.86, z, 8.44, 0.14, 0.19, lacquer)
    m.box(0, 0.94, z, 8.46, 0.03, 0.18, '#ed8047')
    for (let j = -4; j < 4; j++) {
      const x = j * 0.98 + 0.49
      for (const sign of [-1, 1])
        for (const end of [-1, 1])
          m.beam([x, 0.59 + sign * 0.19, z], [x + end * 0.28, 0.59, z], 0.032, gold, 4)
    }
  }
}

function steps(m, r) {
  for (let j = 0; j < 12; j++) {
    const h = landing * (j + 0.5) / 12
    m.box(-5.22, h - 0.083, -7 + (j + 0.5) * 3.2 / 12, 2.32, 0.32, 0.27, j % 2 ? '#e8bf8b' : '#f8cf92')
  }
  for (const x of [-6.38, -4.06]) {
    for (const j of [0, 0.5, 1]) {
      m.box(x, landing * j + 0.35, -7 + 3.2 * j, 0.15, 1.18, 0.15, oak)
      m.box(x, landing * j + 0.96, -7 + 3.2 * j, 0.19, 0.1, 0.19, gold)
    }
    m.beam([x, 0.86, -7], [x, landing + 0.86, -3.8], 0.09, lacquer, 6)
  }
  const planks = ['#bd7140', '#ca8550', '#975337', '#d18c56']
  for (let i = 0; i < 9; i++)
    m.box(-4.72 + i * 0.34, landing - 0.065, -3.2, 0.33, 0.17, 1.58, choose(r, planks))
  for (let i = 0; i < 14; i++) {
    const z = -2.57 - i * 0.326
    m.box(-1, landing - 0.065, z, 1.76, 0.17, 0.31, choose(r, planks))
    for (const x of [-1.69, -0.31]) m.tube(x, landing + 0.025, z, 0.032, 0.014, iron, 5)
  }
  for (const [x, s] of [[-0.2, 2.48], [-0.2, 5.95], [-1.8, 2.48], [-1.8, 5.95], [-3.3, 2.48]]) {
    m.tube(x, water, -s, 0.112, 1.07, oak, 7)
    for (let j = 0; j < 3; j++) m.tube(x, water + 0.8 + j * 0.065, -s, 0.13, 0.045, gold, 7)
  }
}

export function crossing(parent, r) {
  const m = new Cut()
  vault(m, r)
  deck(parent, m, r)
  steps(m, r)
  m.mesh(parent)
}
