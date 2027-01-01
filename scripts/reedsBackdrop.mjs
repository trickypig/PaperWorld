// Cuts the Reedlands sky out of paper and saves it as public/reeds.png. Run it again after a change:
//   node scripts/reedsBackdrop.mjs
import { join, resolve } from 'node:path'
import { chromium } from 'playwright'

const wide = 1942, tall = 809, root = resolve(import.meta.dirname, '..')
let seed = 5900
const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
const pick = list => list[Math.floor(r() * list.length)]
const sheet = (points, fill, extra = '') => `<path d="M${points.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')}Z" fill="${fill}" ${extra}/>`
const layer = (body, drop = 7, blur = 6, dark = 0.2) => `<g style="filter:drop-shadow(0 ${-drop / 2}px ${blur}px rgba(38,62,58,${dark}))">${body}</g>`

// A torn edge right across the picture, filled down to the bottom.
function band(y, sway, fill, rough = 5, step = 24) {
  const points = [[-20, tall + 20]], a = r() * 6, b = r() * 6
  for (let x = -20; x <= wide + 20; x += step) points.push([x, y + Math.sin(x * 0.0032 + a) * sway + Math.sin(x * 0.011 + b) * sway * 0.35 + (r() - 0.5) * rough])
  return sheet([...points, [wide + 20, tall + 20]], fill)
}
const cloud = (x, y, w, h, fill) => {
  const points = []
  for (let j = 0; j <= 26; j++) { const u = j / 26; points.push([x + u * w, y - Math.sin(u * Math.PI) ** 0.6 * h * (0.7 + 0.3 * Math.sin(u * 17 + x))]) }
  return sheet([...points, [x + w * 0.9, y + h * 0.16], [x + w * 0.1, y + h * 0.16]], fill)
}
function reeds(y, height, n, tones, plumes) {
  let out = ''
  for (let j = 0; j < n; j++) {
    const x = (j + r()) * wide / n, h = height * (0.5 + r() * 0.7) * (0.75 + 0.25 * Math.sin(x * 0.006 + y)), lean = (r() - 0.35) * h * 0.24, w = 2.4 + height * 0.024
    out += `<path d="M${x - w} ${y}Q${x + lean * 0.2 - w} ${y - h * 0.6} ${x + lean} ${y - h}Q${x + lean * 0.2 + w} ${y - h * 0.6} ${x + w} ${y}Z" fill="${pick(tones)}"/>`
    if (r() < 0.5) out += `<path d="M${x + lean * 0.5} ${y - h * 0.62}q${h * 0.16} ${-h * 0.1} ${h * 0.26} ${h * 0.05}q${-h * 0.14} ${-h * 0.01} ${-h * 0.26} ${h * 0.02}Z" fill="${pick(tones)}"/>`
    if (plumes && r() < 0.35) for (const k of [-1, 0, 1]) out += `<path d="M${x + lean} ${y - h + 4}q${k * 7 + 3} -16 ${k * 9 + 8} ${-h * 0.24}q${-k * 2 - 9} ${h * 0.1} ${-k * 9 - 8} ${h * 0.24}Z" fill="${pick(plumes)}"/>`
  }
  return out
}
// Trees that the herons took over, with a nest in every fork that would hold one.
function tree(x, y, h, fill, nested) {
  const w = h * 0.045, parts = [sheet([[x - w, y], [x - w * 0.55, y - h * 0.6], [x + h * 0.02, y - h], [x + w * 0.55, y - h * 0.55], [x + w, y]], fill)]
  for (let j = 0; j < 7; j++) {
    const side = j % 2 ? 1 : -1, u = 0.38 + j * 0.085, out = h * (0.3 - j * 0.026), a = y - h * u
    parts.push(sheet([[x, a + w * 0.5], [x + side * out * 0.6, a - h * 0.05], [x + side * out, a - h * 0.14], [x + side * out * 0.55, a - h * 0.075], [x, a - w * 0.5]], fill))
    if (nested[j]) {
      const u = x + side * out * 0.62, v = a - h * 0.065, n = h * 0.072
      parts.push(sheet([[u - n, v - n * 0.5], [u - n * 0.5, v + n * 0.22], [u + n * 0.5, v + n * 0.22], [u + n, v - n * 0.5], [u + n * 0.3, v - n * 0.32], [u - n * 0.3, v - n * 0.32]], '#67736f'))
    }
  }
  return parts.join('')
}
const heron = (x, y, s, fill) => `<path transform="translate(${x} ${y}) scale(${s})" fill="${fill}" d="M-64 3L-20 -1Q-8 -5 -2 -4Q-14 -30 -46 -40Q-10 -38 8 -8Q20 -36 52 -50Q32 -22 22 -3Q30 -4 35 -9Q41 -13 45 -9L70 -5L44 -4Q36 4 20 5Q0 9 -20 3Z"/>`

const sun = [1120, 300]
const art = [
  '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fc0b2"/><stop offset=".34" stop-color="#bcd9bf"/><stop offset=".62" stop-color="#f0e8bd"/><stop offset="1" stop-color="#f5dfa3"/></linearGradient></defs>',
  `<rect width="${wide}" height="${tall}" fill="url(#sky)"/>`,
  // Pale rings around a low sun.
  ...[330, 250, 180].map((d, j) => `<circle cx="${sun[0]}" cy="${sun[1]}" r="${d}" fill="#fff4cb" opacity="${0.13 + j * 0.06}"/>`),
  layer(`<circle cx="${sun[0]}" cy="${sun[1]}" r="104" fill="#fff3c6"/>`, 2, 22, 0.1),
  layer([[60, 190, 560, 62, '#e7efd4'], [1330, 160, 620, 70, '#e3edd3'], [640, 118, 420, 40, '#d6e7d0']].map(c => cloud(...c)).join(''), 4, 7, 0.1),
  layer([[-80, 268, 520, 54, '#f4f1d3'], [1500, 262, 520, 56, '#f6efca'], [690, 372, 560, 34, '#fbf3cf']].map(c => cloud(...c)).join(''), 5, 7, 0.12),
  layer([[330, 214, 1], [412, 250, 0.72], [268, 262, 0.62], [1508, 352, 0.56], [1572, 332, 0.44]].map(h => heron(...h, '#7c93a0')).join(''), 2, 2, 0.14),
  layer(band(452, 22, '#b9d2b4', 4), 6, 8, 0.12),
  // The heronry stands up out of the haze on the right.
  layer([[1392, 486, 196, [0, 1, 0, 1]], [1464, 492, 268, [1, 0, 1, 1, 0, 1]], [1556, 490, 222, [0, 1, 1, 0, 1]], [1634, 492, 160, [1, 0, 0, 1]], [508, 484, 130, [0, 1, 0, 0, 1]]].map(t => tree(t[0], t[1], t[2], '#93a9a6', t[3])).join(''), 4, 5, 0.14),
  layer(band(488, 15, '#a5c4a2', 5), 6, 8, 0.14),
  layer(reeds(512, 62, 150, ['#9cb789', '#aebd84', '#8fae88'], ['#cdbf85']), 3, 3, 0.1),
  layer(band(514, 7, '#a9d3c0', 2), 5, 5, 0.14),
  // Its light lies along the water, a strip at a time.
  Array.from({ length: 34 }, (_, j) => `<rect x="${sun[0] - 30 - r() * (40 + j * 6)}" y="${526 + j * 4.6}" width="${60 + r() * (60 + j * 9)}" height="2.6" rx="1.3" fill="#fff3c6" opacity="${0.85 - j * 0.017}"/>`).join(''),
  layer(band(572, 9, '#86bda9', 3), 5, 5, 0.16),
  Array.from({ length: 70 }, () => `<rect x="${r() * wide}" y="${580 + r() * 90}" width="${30 + r() * 130}" height="2.4" rx="1.2" fill="${pick(['#d9eed9', '#bfe0cf', '#fff3c6'])}" opacity=".6"/>`).join(''),
  layer(reeds(622, 118, 105, ['#8fa056', '#a3ac5c', '#7c9355', '#b7ad4f'], ['#d3b56b', '#c9a35a']), 4, 4, 0.16),
  layer(band(620, 11, '#7f9a5c', 5), 5, 5, 0.18),
  layer(band(668, 8, '#5d9f94', 3), 5, 5, 0.2),
  layer(reeds(744, 168, 74, ['#6f8a4a', '#587a4d', '#8e9a45', '#4d7052'], ['#c9a35a', '#b98f4a']), 5, 5, 0.22),
  layer(band(742, 12, '#4d7052', 6), 6, 6, 0.24),
  // The grain of the paper.
  `<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="2" seed="5"/><feColorMatrix values="0 0 0 0 .3  0 0 0 0 .28  0 0 0 0 .2  0 0 0 .16 0"/></filter><rect width="${wide}" height="${tall}" filter="url(#grain)" opacity=".5"/>`,
].join('')

const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
const page = await browser.newPage({ viewport: { width: wide, height: tall } })
await page.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${wide}" height="${tall}" style="display:block">${art}</svg>`)
await page.screenshot({ path: join(root, 'public/reeds.png') })
await browser.close()
console.log('Wrote public/reeds.png')
