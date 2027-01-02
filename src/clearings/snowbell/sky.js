import { CanvasTexture } from 'three'
import { random, TAU } from '../../paper.js'

// Keep the horizon low and wooded until the mountains come into view at the lake.
export function winterSky(night) {
  const sheet = document.createElement('canvas'), r = random(203)
  sheet.width = 1920
  sheet.height = 800
  const c = sheet.getContext('2d'), sky = c.createLinearGradient(0, 0, 0, 450)
  sky.addColorStop(0, night ? '#101b40' : '#404980')
  sky.addColorStop(0.54, night ? '#414981' : '#cc8dab')
  sky.addColorStop(0.82, night ? '#6faac1' : '#ffd5b1')
  sky.addColorStop(1, night ? '#596c92' : '#aaaecd')
  c.fillStyle = sky
  c.fillRect(0, 0, 1920, 800)
  for (let i = 0; i < 310; i++) {
    c.fillStyle = i % 3 ? '#e1fff88a' : '#fff0e5'
    c.fillRect(1920 * r(), r() * 256, 1.6, 1.6)
  }
  const x = 1040, y = 185
  const halo = c.createRadialGradient(x, y, 40, x, y, 212)
  halo.addColorStop(0, '#ffe9cd97')
  halo.addColorStop(1, '#ffffff00')
  c.fillStyle = halo
  c.fillRect(x - 220, 0, 440, 450)
  c.fillStyle = night ? '#e2ffff' : '#fff7d6'
  c.beginPath()
  c.arc(x, y, 49, 0, TAU)
  c.fill()
  for (let n = 0; n < 45; n++) {
    c.fillStyle = '#fff5ea29'
    c.beginPath()
    c.ellipse(r() * 1920, 150 + r() * 210, 40 + r() * 160, 1 + r() * 3, -0.015, 0, TAU)
    c.fill()
  }
  const colors = night ? ['#50649a', '#374570', '#283961', '#596c92'] : ['#c598ae', '#948ab2', '#707fa3', '#aaaecd']
  for (const [j, color] of colors.entries()) {
    c.fillStyle = color
    c.beginPath()
    c.moveTo(0, 800)
    for (let x = 0; x < 1930; x += 6) {
      const ridge = 303 + j * 54 + 47 * Math.sin(x * 0.009 + j) + 28 * Math.cos(x * 0.025 - j)
      c.lineTo(x, ridge)
      c.lineTo(x + 3, ridge - (1 + j) * (3 + r() * 10))
      c.lineTo(x + 7, ridge)
    }
    c.lineTo(1920, 800)
    c.fill()
  }
  return new CanvasTexture(sheet)
}
