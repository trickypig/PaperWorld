import { CanvasTexture } from 'three'
import { random, TAU } from '../../paper.js'

// Keep the horizon low and wooded until the mountains come into view at the lake.
export function winterSky(night, alpine = false) {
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
  if (alpine) {
    // Interlocking shadow faces and sunlit ridges continue past the near crags.
    const peak = (x, y, w, front) => {
      const face = (color, ...pts) => {
        c.fillStyle = color
        c.beginPath()
        c.moveTo(x, y)
        for (const [u, v] of pts) c.lineTo(x + u * w, y + v * w)
        c.fill()
      }
      const side = x < 1040 ? 1 : -1
      const fold = (r() - 0.5) * 0.4
      face(front ? '#65638a' : '#867ca3', [-side * 0.37, 0.31], [-side, 1.1], [-side * 1.2, 1.25], [-side * 1.2, 4], [side * fold, 4])
      face(front ? '#9286a8' : '#c38eaa', [side * fold, 4], [1.3 * side, 4], [1.3 * side, 1.26], [0.36 * side, 0.43])
      face(front ? '#a3b2d6' : '#d6b8c9', [-0.5 * side, 0.54], [-0.18 * side, 0.32], [-0.24 * side, 0.55], [side * fold * 0.15, 0.27])
      face(front ? '#ffe4ce' : '#ffcfbc', [side * fold * 0.15, 0.27], [0.2 * side, 0.59], [0.17 * side, 0.34], [0.36 * side, 0.43])
    }
    for (let j = 0; j < 2; j++) {
      for (let i = -1; i < 14; i++) {
        const u = i * 159 + r() * 48
        peak(u, 120 + 110 * j + 92 * r() + 132 * Math.max(0, 1 - Math.abs(u - x) / 410), 143 + r() * 123, j)
      }
    }
    const sea = c.createLinearGradient(0, 307, 0, 592)
    sea.addColorStop(0, '#aea0c600')
    sea.addColorStop(1, '#a39cc3')
    c.fillStyle = sea
    c.fillRect(0, 307, 1920, 493)
    return new CanvasTexture(sheet)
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
