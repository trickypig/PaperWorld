import { CanvasTexture } from 'three'
import { random, TAU } from '../../../paper.js'

// A continuous panorama. The curtain has a sharp lower edge, with longer
// pleats where it doubles back on itself above the peaks.
export function glacierSky() {
  const sheet = document.createElement('canvas'), r = random(753)
  sheet.width = 2400
  sheet.height = 1000
  const c = sheet.getContext('2d')
  const wash = (top, bottom, ...colors) => {
    const g = c.createLinearGradient(0, top, 0, bottom)
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
    c.fillStyle = g
  }
  wash(0, 780, '#0d1848', '#253c74', '#84badb', '#faabc0', '#617ca6')
  c.fillRect(0, 0, 2400, 1000)
  for (let k = 0; k < 2; k++) {
    for (let i = -100; i < 2750; i++) {
      const a = i * 0.008 + k * 3.2, b = i * 0.017 + k
      const x = i + 94 * Math.cos(a) + 20 * Math.sin(b)
      const y = 171 + Math.sin(a) * 83 + Math.sin(b) * 34 - k * 50
      const h = 165 + r() * 43 + 22 * Math.cos(b * 3)
      wash(y - h, y, '#a9a6ff00', k ? '#afa8ff15' : '#41fcdb29', k ? '#6ce4ff27' : '#61ffcc66')
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x + 1.6, y)
      c.lineTo(x + 39, y - h)
      c.lineTo(x + 36, y - h)
      c.fill()
    }
  }
  for (let i = 0; i < 460; i++) {
    const x = r() * 2400, y = r() * 346, d = 0.65 + r() * 1.75
    c.fillStyle = i % 3 ? '#ffffffae' : '#ffedbc'
    c.fillRect(x, y, d, d)
    if (i % 14 === 1) {
      c.fillRect(x - 3, y, 7, 1.24)
      c.fillRect(x, y - 5, 1.36, 11)
    }
  }
  const moon = 1330, halo = c.createRadialGradient(moon, 177, 42, moon, 177, 229)
  halo.addColorStop(0, '#e2ffffa8')
  halo.addColorStop(1, '#e4ffef00')
  c.fillStyle = halo
  c.fillRect(moon - 230, 0, 460, 412)
  c.fillStyle = '#fffadf'
  c.beginPath()
  c.arc(moon, 177, 48, 0, TAU)
  c.fill()
  for (let row = 0; row < 3; row++) {
    const face = (color, ...points) => {
      c.fillStyle = color
      c.beginPath()
      for (const pt of points) c.lineTo(...pt)
      c.fill()
    }
    for (let i = -2; i < 18; i++) {
      const x = i * 172 + r() * 124, y = 208 + 104 * row + r() * 102 + 60 * Math.cos(0.013 * x + row)
      const w = 110 + 184 * r(), side = x < moon ? 1 : -1
      const tip = [x, y], at = (u, v) => [x + side * u * w, y + v * w]
      const spine = [at(-0.13, 0.31), at(-0.06, 0.46), at(-0.46, 0.91), at(-0.72, 2)]
      face(['#4b548b', '#354777', '#28325e'][row], tip, ...spine, at(-2, 2), at(-0.91, 0.92), at(-0.4, 0.51))
      face(['#92b6d4', '#658cb4', '#3d6293'][row], tip, ...spine, at(2, 2), at(0.88, 0.8), at(0.47, 0.34), at(0.21, 0.22))
      face('#9ab6df', tip, at(-0.31, 0.4), at(-0.15, 0.3), at(-0.18, 0.41), spine[0])
      face('#d5faff', tip, spine[0], at(0.03, 0.17), at(0.36, 0.44), at(0.28, 0.3), at(0.47, 0.34), at(0.21, 0.22))
    }
    wash(260 + 106 * row, 501 + 100 * row, '#87a0ce00', '#789cc7')
    c.fillRect(0, 260 + 106 * row, 2400, 780)
  }
  wash(646, 870, '#7ce5e3', '#548bb8', '#344779')
  c.fillRect(0, 646, 2400, 354)
  for (let j = 0; j < 270; j++) {
    c.fillStyle = j % 3 ? '#d2fffa5f' : '#b7e7f449'
    c.fillRect(r() * 2400, 646 + r() * 360, 4 + r() * 134, 1 + r() * 3)
  }
  return new CanvasTexture(sheet)
}
