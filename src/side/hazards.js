import { DoubleSide, Mesh, MeshBasicMaterial, RingGeometry } from 'three'
import { Cut, TAU, choose, clamp, cream, group, random, shadow } from '../paper.js'
import { parchment, star, starlight } from '../clearings/oldQuarry/stone.js'
import { makeEnemy } from '../looks/index.js'
import { statsOf } from '../behaviors/shared.js'
import { small } from '../behaviors/blot.js'
import { ahead, radius } from './boulders.js'
import { sideFoes } from './foes/index.js'

const stone = ['#59627f', '#6f7996', '#4a5270', '#8690aa'], chalk = '#eef0f2'

// A lump of slate with a chalky band, so that its roll can be seen. A `flat` one can be stood on,
// and a `plain` one has never rolled anywhere.
export function lump(size, seed, { flat = false, plain = false } = {}) {
  const m = new Cut(), r = random(seed), n = 9
  const layers = [[-0.96, 0.34], [-0.72, 0.72], [-0.3, 0.98], [0.12, 1.02], ...flat ? [[0.55, 0.98], [0.84, 0.88], [0.97, 0.7]] : [[0.55, 0.86], [0.86, 0.52], [0.97, 0.36]]]
  let last
  layers.forEach(([h, d], k) => {
    const ring = Array.from({ length: n }, (_, j) => {
      const a = (j + (k % 2) / 2) * TAU / n, out = size * d * (0.95 + r() * 0.1)
      return [Math.sin(a) * out, h * size, Math.cos(a) * out]
    })
    ring.forEach((a, j) => {
      const b = ring[(j + 1) % n]
      if (last) {
        const tone = k === 3 && j % 3 ? '#b9c0cf' : choose(r, stone)
        m.quad(last[j], last[(j + 1) % n], b, a, tone)
      }
      if (!k || k === layers.length - 1) m.triangle(a, b, [0, h * size, 0], choose(r, stone))
    })
    last = ring
  })
  if (plain) return m
  // White where it has struck, and one glint of the gold everyone came for.
  for (const [a, h] of [[0.2, 0.3], [2.4, -0.35], [4.3, 0.5]]) {
    const d = size * 1.02, x = Math.sin(a) * d * Math.cos(h), y = d * Math.sin(h), z = Math.cos(a) * d * Math.cos(h)
    for (let j = 0; j < 4; j++) m.beam([x, y, z], [x + (r() - 0.5) * size * 0.7, y + (r() - 0.5) * size * 0.7, z * 0.97], size * 0.035, chalk, 3)
  }
  star(m, size * 0.25, -size * 0.2, size * 1.03, size * 0.2, starlight, { up: true })
  return m
}

const grit = [parchment, chalk, '#c5ccda', '#9aa3ba']
function pebbles(parent, seed) {
  const g = group(parent), r = random(seed)
  g.name = 'pebbles'
  const stones = Array.from({ length: 11 }, (_, j) => {
    const m = new Cut(), size = 0.07 + r() * 0.08
    m.rings(0, 0, 0, [[0, size], [size, size * 1.1], [size * 1.7, size * 0.5]], 5, choose(r, grit), r() * 6)
    return { mesh: m.mesh(g, 0, 0, 0, 'light', false), late: j * 0.05, z: 0.55 - r() * 1.1, beat: 2 + r() * 3 }
  })
  return { g, stones }
}

const guard = new MeshBasicMaterial({ color: 0xffdd84, opacity: 0.8, transparent: true, side: DoubleSide, depthWrite: false })

// Boulders, creatures and whatever flies off them. `pin` puts health bars on the screen: `make()` one,
// then `place(bar, x, y, share)` it, or hide it with a share of 0. Returns (dt, t, reduce) => {}, with a
// `burst(x, y, n)` of flecks for anything else worth a flourish.
export function hazardView(stage, run, pin) {
  const { player: p, boulders, foes, level } = run
  if (!boulders.length && !foes.length) return Object.assign(() => {}, { burst() {} })
  const under = (x, y) => level.ledges.reduce((best, l) => Math.abs(x - l.x) <= l.width / 2 && l.y <= y + 0.1 && l.y > best ? l.y : best, -Infinity)

  const rolling = boulders.filter(b => !b.icicle).map((b, i) => {
    const mesh = lump(radius, 811 + i * 37).mesh(stage)
    mesh.name = 'boulder'
    return { b, mesh, patch: shadow(stage, 0, 0, 1.5), ...pebbles(stage, 97 + i * 13) }
  })
  const crowd = foes.map(f => {
    const model = makeEnemy(stage, f.type, 1)
    model.root.name = f.type
    if (model.ring) model.ring.name = model.look.warning
    // Some creatures have a say in their own shadow.
    f.shadePatch = model.shadePatch
    return { f, ...model, bar: pin?.make(), hp: f.hp, parry: f.parry, spin: 0 }
  })
  const ward = new Mesh(new RingGeometry(0.62, 0.72, 32), guard)
  ward.rotation.x = -Math.PI / 2
  stage.add(ward)

  // A handful of flecks, used again and again.
  const chip = new Cut()
  chip.blade([-0.05, -0.1, 0], [0.05, 0.1, 0], 0.055, cream)
  const first = chip.mesh(stage, 0, 0, 0, 'light', false)
  first.visible = false
  const flecks = Array.from({ length: 48 }, () => {
    const mesh = first.clone()
    mesh.userData.shared = true
    stage.add(mesh)
    return { mesh, age: 1, vx: 0, vy: 0 }
  })
  let next = 0
  function burst(x, y, n, force = 3) {
    for (let i = 0; i < n; i++) {
      const fleck = flecks[next = (next + 1) % flecks.length], a = Math.random() * Math.PI
      Object.assign(fleck, { age: 0, vx: Math.cos(a) * force, vy: Math.sin(a) * force * 1.2 })
      fleck.mesh.position.set(x, y, 0.5 + Math.random() * 0.6)
    }
  }

  return Object.assign((dt, t, reduce) => {
    for (const { b, mesh, patch, g, stones } of rolling) {
      mesh.visible = patch.visible = b.out
      if (b.out) {
        mesh.position.set(b.x, b.y, 0)
        mesh.rotation.z = -b.x / radius
        const floor = under(b.x, b.y - radius)
        patch.visible = Number.isFinite(floor)
        if (patch.visible) {
          const near = clamp(1.15 - (b.y - radius - floor) * 0.2, 0.5, 1.15)
          patch.position.set(b.x, floor + 0.04, 0)
          patch.scale.set(1.6 * near, 1.5 * near, 1)
        }
        const scuff = !reduce && b.struck(t, dt)
        if (scuff) burst(scuff[0], scuff[1] + 0.1, 8)
      }
      g.visible = !!b.pebbles || b.out
      if (g.visible) for (const { mesh: pebble, late, z, beat } of stones) {
        const spot = b.trail(t + ahead - late)
        pebble.visible = !!spot
        if (!spot) continue
        const skip = Math.abs(Math.sin((t - late) * 9 + beat)) * 0.16
        pebble.position.set(spot[0], spot[1] + skip, z)
        pebble.rotation.set(t * 9 + beat, 0, t * 12)
      }
    }

    for (const one of crowd) {
      const { f, root, shadePatch, look, walk, bar, ring } = one
      if (!reduce && f.hp < one.hp) burst(f.x, f.y + 0.7, f.hp ? 6 : 20)
      if (!reduce && f.parry !== one.parry) burst(f.x + f.facing * 0.9, f.y + 0.8, 5, 2)
      Object.assign(one, { hp: f.hp, parry: f.parry })
      root.visible = f.hp > 0 || f.flat > 0 || f.fall > 0
      const share = f.hp && f.hp < f.max ? f.hp / f.max : 0
      if (bar) pin.place(bar, f.x, f.y + look.barHeight(f), share)
      // The lane of a charge runs to whatever will stop it, or on out over the edge.
      if (ring) ring.visible = f.wind > 0 || f.mood === 'leap'
      // A jump shows where it's going to land.
      if (ring?.visible && f.aim?.deck) {
        ring.position.set(f.aim.x, f.aim.y + 0.07, f.aim.deck.depth ?? 0)
        ring.scale.setScalar(statsOf(f).range * (f.small ? small + 0.15 : 1))
      } else if (ring?.visible) {
        const { way, end, open } = f.charge
        ring.position.set(f.x, f.y + 0.09, 0)
        ring.rotation.y = way * Math.PI / 2
        ring.scale.z = Math.max(0.1, (end - f.x) * way + (open ? 1 : sideFoes[f.type].width))
      }
      one.drawEffects?.(f, { active: root.visible, reduce })
      if (!root.visible) continue
      root.position.set(f.x, f.y, f.z)
      one.spin = f.fall && !f.hang && !reduce ? one.spin + dt * 5 : 0
      root.rotation.z = -Math.sign(f.vx ?? 0) * one.spin
      // It turns around by way of the camera, which shows its claws and then its back.
      const turned = f.turn ? 1 - f.turn / statsOf(f).turnTime : 0
      root.rotation.y = f.facing * 1.32 * Math.cos(turned * Math.PI)
      shadePatch.visible = !f.flat && !f.fall
      walk(f, dt, t, reduce)
    }

    ward.visible = p.safe > 0.01 && !p.fall
    if (ward.visible) {
      ward.position.set(p.x, p.y + 0.08, 0)
      ward.scale.setScalar(reduce ? 1 : 1 + 0.07 * Math.sin(t * 13))
    }
    for (const fleck of flecks) {
      fleck.age += dt
      fleck.mesh.visible = fleck.age < 0.6
      if (!fleck.mesh.visible) continue
      fleck.vy -= dt * 13
      fleck.mesh.position.x += fleck.vx * dt
      fleck.mesh.position.y += fleck.vy * dt
      fleck.mesh.rotation.set(t * 5, t * 8, t * 6)
    }
  }, { burst })
}
