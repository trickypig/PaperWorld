import * as T from 'three'
import { Cut, group, shadow } from './paper.js'

const labels = new Map()

// Hand-painted small capitals. Each line is a single pass of the brush.
const strokes = {
  A: ['1,10 4,0 7,10', '2,6 6,6'],
  D: ['1,0 1,10', '1,0 5,1 7,4 7,6 5,9 1,10'],
  E: ['6,0 1,0 1,10 6,10', '1,5 5,4.7'],
  I: ['2,0 2,10'],
  L: ['1,0 1,10 6,9.5'],
  M: ['1,10 1,0 4.5,6 8,0 8,10'],
  N: ['1,10 1,0 7,10 7,0'],
  O: ['4,0 1,2 1,7 3,10 6,9 7,6 7,2 4,0'],
  R: ['1,10 1,0 5,0 7,2 6,4 2,5 7,10'],
  S: ['6,1 4,0 1,2 1,4 6,6 6,8 4,10 1,9'],
  T: ['0,0 7,0', '3.5,0 3,10'],
  W: ['0,0 2,10 4.5,4 7,10 9,0'],
}

function paint(ctx, label) {
  const letters = [...label].map(c => {
    const lines = strokes[c.toUpperCase()]?.map(line => line.split(' ').map(point => point.split(',').map(Number)))
    const width = lines ? Math.max(...lines.flat().map(([x]) => x)) + 2.6 : 4
    return { lines, width, capital: c === c.toUpperCase() }
  })
  ctx.scale(980 / letters.reduce((sum, c) => sum + c.width, 0), 13)
  ctx.strokeStyle = '#412119'
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  let x = 2
  letters.forEach(({ lines, width, capital }, i) => {
    ctx.save()
    ctx.translate(x, (capital ? 1 : 2.6) + 0.3 * Math.sin(i * 4))
    ctx.rotate(0.055 * Math.cos(i * 2))
    ctx.scale(1, capital ? 1.2 : 1)
    ctx.lineWidth = 1.85 + 0.14 * Math.sin(i * 3.7)
    for (const line of lines ?? []) {
      ctx.beginPath()
      for (const [u, v] of line) ctx.lineTo(u, v)
      ctx.stroke()
    }
    ctx.restore()
    x += width
  })
}

// Mirror the plank, keeping the painted lettering readable in either direction.
function lettering(label) {
  if (!labels.has(label)) {
    const sheet = document.createElement('canvas')
    sheet.width = 1024
    sheet.height = 192
    const ctx = sheet.getContext('2d')
    paint(ctx, label)
    const map = new T.CanvasTexture(sheet)
    map.colorSpace = T.SRGBColorSpace
    labels.set(label, new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }))
  }
  return labels.get(label)
}

export function signpost(parent, { x, s, direction, label }) {
  const post = group(parent, x, 0, -s), m = new Cut()
  post.scale.setScalar(0.88)
  post.rotation.y = -direction * 0.23
  m.box(0, 0.87, 0, 0.18, 1.74, 0.18, '#814631')
  m.mesh(post)
  shadow(post, 0, 0, 0.74)

  const board = group(post, 0, 1.34, 0.15), face = new Cut()
  board.rotation.x = -0.4
  const pine = '#e2a45e'
  face.box(0, 0, 0, 2.42, 0.66, 0.12, pine)
  for (const z of [-0.06, 0.06])
    face.triangle([1.21, -0.33, z], [1.21, 0.33, z], [1.61, 0, z], pine)
  for (const side of [-1, 1]) {
    const y = side * 0.33
    face.quad([1.21, y, -0.06], [1.61, 0, -0.06], [1.61, 0, 0.06], [1.21, y, 0.06], '#a86235')
    face.beam([0, side * 0.25, 0.06], [0, side * 0.25, 0.08], 0.028, '#593627', 6)
    face.box(side * 0.72, side * 0.26, 0.062, 0.69, 0.014, 0.005, '#bd783f')
  }
  face.mesh(board).scale.x = direction
  const name = new T.Mesh(new T.PlaneGeometry(2.34, 0.51), lettering(label))
  name.position.z = 0.068
  board.add(name)
}
