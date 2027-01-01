import { CanvasTexture } from 'three'
import { TAU, random } from '../../paper.js'

// Layered silhouettes behind Firefly Path. Keep the low ridge close to the
// color of the distance fog, where it meets the last row of real cedars.
export function evening() {
  const sheet = document.createElement('canvas'), r = random(561)
  sheet.width = 1600
  sheet.height = 900
  const c = sheet.getContext('2d')
  const sky = c.createLinearGradient(0, 0, 0, 450)
  sky.addColorStop(0, '#292852')
  sky.addColorStop(0.45, '#99618a')
  sky.addColorStop(0.78, '#ffa67b')
  sky.addColorStop(1, '#6b759d')
  c.fillStyle = sky
  c.fillRect(0, 0, 1600, 900)
  const x = 748, y = 202
  const halo = c.createRadialGradient(x, y, 48, x, y, 244)
  halo.addColorStop(0, '#ffb656c0')
  halo.addColorStop(1, '#ff834100')
  c.fillStyle = halo
  c.fillRect(0, 0, 1600, 500)
  c.fillStyle = '#ffe9a7'
  c.beginPath()
  c.arc(x, y, 66, 0, TAU)
  c.fill()
  for (let i = 0; i < 66; i++) {
    c.fillStyle = i % 2 ? '#ffc49b38' : '#ffdea435'
    c.beginPath()
    c.ellipse(r() * 1600, r() * 270, 32 + r() * 130, 1 + r() * 4, 0, 0, TAU)
    c.fill()
  }
  for (let j = 0; j < 4; j++) {
    c.fillStyle = ['#aa6c87', '#815b83', '#625574', '#586389'][j]
    const ridge = x => 239 + 54 * j + Math.cos(x * 0.015 + j) * 27 + Math.sin(x * 0.022 - j) * 15
    c.beginPath()
    c.moveTo(0, 900)
    for (let x = 0; x <= 1600; x += 16) c.lineTo(x, ridge(x) + r() * 11)
    c.lineTo(1600, 900)
    c.fill()
    for (let x = 0; x < 1600; x += 4 + 2 * j) {
      const h = (j + 1) * (2 + r() * 18), y = ridge(x)
      c.beginPath()
      c.moveTo(x, y - h)
      c.lineTo(x - 0.25 * h, y + 16)
      c.lineTo(x + 0.25 * h, y + 16)
      c.fill()
    }
  }
  return new CanvasTexture(sheet)
}
