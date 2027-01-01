import './map.css'
import landmarks from './landmarks.svg?raw'
import terrain from './terrain.svg?raw'
import { accessible, zones } from '../../story.js'
import { icons } from '../../icons.js'
import { $ } from '../dom.js'
import { travel } from '../journey.js'
import { button, modal } from '../panel.js'
import { session } from '../session.js'
import { atlas, currentRegion, openPlaces, regionOf, routes } from './atlas.js'

const picture = key =>
  `<svg class="landmark" aria-hidden="true" viewBox="0 0 220 128"><use href="#map-${key}"/></svg>`
const flag = '<svg class="flag" aria-hidden="true" viewBox="-4 -34 38 38"><use href="#pennant"/></svg>'
const lock = `<svg class="lock" aria-hidden="true" viewBox="0 0 20 22" fill="currentColor">
  <path fill="none" stroke="currentColor" stroke-width="3" d="M5 10V7a5 5 0 0110 0v3"/>
  <path fill-rule="evenodd" d="M2 9h16v12H2zm7 4v5h2v-5z"/></svg>`

function sheet(title, hint, region = 'world') {
  modal(title, landmarks +
    `<div class="map-sheet" data-region="${region}">${terrain}<div class="map-content"></div></div>
     <div class="map-foot"></div>`, 'map')
  const foot = $('.map-foot')
  const here = button('', showMap, foot)
  here.innerHTML = flag + `<b id="current-location">${zones[session.p.zone].name}</b>`
  here.title = 'Show current region'
  here.setAttribute('aria-label', here.title)
  here.setAttribute('aria-describedby', 'current-location')
  foot.insertAdjacentHTML('beforeend', `<span>${hint}</span>`)
  return $('.map-content')
}

function place(el, [x, y], prefix = '') {
  el.style.setProperty('--' + prefix + 'x', x + '%')
  el.style.setProperty('--' + prefix + 'y', y + '%')
}

// Stretch the route coordinates with the paper but keep the ink the same width.
function drawRoutes(links, position, shape = '') {
  if (!links.length) return ''
  const lines = links.map(([name, a, b]) => {
    const [x, y] = position(a), [u, v] = position(b)
    const bend = shape ? .1 : .036
    const cx = (x + u) / 2 + (v - y) * bend, cy = (y + v) / 2 - (u - x) * bend
    const crossing = !shape && typeof b === 'string'
    return `<path data-route="${name}"${crossing ? ' class="crossing"' : ''} d="M${x} ${y} Q${cx} ${cy} ${u} ${v}"/>`
  })
  return `<svg class="map-lines ${shape}" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">${lines.join('')}</svg>`
}

export function showMap() {
  zoom(currentRegion(session.p))
}

function showWorld(focus) {
  const p = session.p, here = currentRegion(p)
  const paper = sheet('The Folded Kingdom', 'Choose a region to see its paths')
  const links = routes(p)
  for (const shape of ['wide', 'tall'])
    paper.insertAdjacentHTML('beforeend', drawRoutes(links, key => atlas[key][shape], shape))
  for (const [key, area] of Object.entries(atlas)) {
    const count = openPlaces(p, area)
    const unit = key === 'road' ? 'story stops' : 'places'
    const status = area.locked && !count ? lock + ' Locked' : `${count} / ${area.places.length} ${unit}`
    const el = button('', () => zoom(key), paper)
    el.className = 'region'
    el.dataset.area = key
    place(el, area.wide)
    place(el, area.tall, 'tall-')
    if (key === here) el.setAttribute('aria-current', 'location')
    el.innerHTML = picture(key) + `<strong>${area.name}</strong><small>${key === here ? flag : ''}${status}</small>`
  }
  paper.querySelector(`[data-area="${focus}"]`).focus({ preventScroll: true })
}

function stop(paper, i, label, hidden = false) {
  const { p } = session
  const known = accessible(p, i)
  const el = button('', () => travel(i), paper, !known)
  el.className = 'stop'
  if (hidden && !known) {
    el.classList.add('unknown')
    el.textContent = '?'
    el.setAttribute('aria-label', 'Undiscovered place')
    return el
  }
  el.setAttribute('aria-label', zones[i].name)
  if (p.zone === i && currentRegion(p) === regionOf(i)) el.setAttribute('aria-current', 'location')
  el.innerHTML = `<b>${label}</b><span>${zones[i].name}${known ? '' : lock}</span>`
  return el
}

function signpost(paper, key) {
  const el = button('', () => zoom(key), paper)
  el.className = 'map-link'
  el.dataset.area = key
  el.setAttribute('aria-label', `Open ${atlas[key].name} map`)
  el.innerHTML = `<span>${icons.map}${atlas[key].name}</span>`
  return el
}

function landscape(paper, key, area, links) {
  const crossings = links.filter(([, , end]) => typeof end === 'string')
  const { points, columns } = crossings.length ? area.linkedGrid : area.grid
  paper.style.setProperty('--columns', columns)
  paper.innerHTML = picture(key) + drawRoutes(links, i => points.get(i))
  for (const i of area.places) {
    const el = stop(paper, i, i === session.p.zone ? flag : '◆', true)
    place(el, points.get(i))
  }
  for (const end of new Set(crossings.map(link => link[2]))) place(signpost(paper, end), points.get(end))
}

function itinerary(paper, key, places, links) {
  const main = places.filter(i => zones[i].from === undefined)
  const trails = places.filter(i => zones[i].from !== undefined)
  paper.innerHTML = (key === 'road' ? '' : picture(key)) + '<div class="stages"></div>'
  const stages = paper.querySelector('.stages')
  main.forEach((i, n) => stop(stages, i, zones[i].stage ?? n + 1))
  // The cave route leaves from the first stage, directly below its card.
  for (const link of links) {
    const [, i, end] = link
    const sign = signpost(stages, end)
    sign.style.gridColumn = main.indexOf(i) + 1
    sign.insertAdjacentHTML('afterbegin', drawRoutes([link], id => id === i ? [50, 0] : [50, 100]))
  }
  if (trails.length) {
    paper.insertAdjacentHTML('beforeend', '<div class="forks"><strong>Blue signposts</strong></div>')
    const forks = paper.querySelector('.forks')
    for (const i of trails) {
      const el = stop(forks, i, '✦')
      const origin = 'From ' + zones[zones[i].from].name
      el.insertAdjacentHTML('beforeend', '<small>' + origin + '</small>')
      el.setAttribute('aria-label', zones[i].name + ', ' + origin)
    }
  }
}

function zoom(key) {
  const area = atlas[key], count = openPlaces(session.p, area)
  const hint = area.locked && !count ? area.locked :
    count ? 'Travel to a known place to restore your hearts' : key === 'road'
      ? 'Continue from Lantern Wood to open the road' : 'Walk here to discover places and paths'
  const paper = sheet(area.name, hint, key)
  place(paper, area.wide)
  place(paper, area.tall, 'tall-')
  const back = button('', () => showWorld(key), $('#panel'))
  back.className = 'map-back'
  back.innerHTML = icons.map + 'World'
  back.setAttribute('aria-label', 'Back to world map')
  $('.map-sheet').before(back)
  const links = routes(session.p, key)
  if (area.grid) landscape(paper, key, area, links)
  else itinerary(paper, key, area.places, links)
  back.focus({ preventScroll: true })
}
