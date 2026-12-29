import * as T from 'three'

export const TAU = Math.PI * 2
export const gold = '#ffbf45',
  cream = '#ffe4a1',
  ink = '#241829',
  red = '#bf1332'
export function random(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
export const choose = (r, a) => a[Math.floor(r() * a.length)]
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const pigments = new Map()
const dye = (c) => {
  if (!pigments.has(c)) pigments.set(c, new T.Color(c))
  return pigments.get(c)
}
export const shade = (c, s) => dye(c).clone().multiplyScalar(s).getHex()

function paperTexture() {
  const size = 512,
    sheet = document.createElement('canvas')
  sheet.width = sheet.height = size
  const ctx = sheet.getContext('2d'),
    r = random(175)
  const data = ctx.createImageData(size, size)
  for (let i = 0; i < data.data.length; i += 4) {
    const v = 209 + 59 * (r() + r() - 1)
    data.data.set([v, v, v, 255], i)
  }
  ctx.putImageData(data, 0, 0)
  for (let i = 0; i < 27000; i++) {
    const x = r() * size,
      y = r() * size,
      a = r() * TAU,
      d = 1 + r() * 10
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(
      x + (Math.sin(a) * d) / 2 + r() * 3,
      y + (Math.cos(a) * d) / 2,
      x + Math.sin(a) * d,
      y + Math.cos(a) * d,
    )
    ctx.strokeStyle = r() > 0.45 ? '#ffffff88' : '#4b291326'
    ctx.lineWidth = 0.25 + r()
    ctx.stroke()
  }
  const t = new T.CanvasTexture(sheet)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.anisotropy = 4
  return t
}
const stock = paperTexture()
export const paper = new T.MeshLambertMaterial({ vertexColors: true, map: stock, side: T.DoubleSide })
paper.shadowSide = T.DoubleSide
const lit = new T.MeshBasicMaterial({ vertexColors: true, map: stock, side: T.DoubleSide })
const v = (x, y, z) => new T.Vector3(x, y, z)
const A = v(),
  B = v(),
  N = v()
const rot = new T.Euler(),
  mat = new T.Matrix4()
const unitBox = new T.BoxGeometry().toNonIndexed()

// Accumulate individual paper faces in one buffer per movable piece or scenery chunk.
export class Cut {
  constructor() {
    this.pos = []
    this.colors = []
    this.uv = []
  }
  triangle(a, b, c, color) {
    const pigment = dye(color)
    A.set(b[0] - a[0], b[1] - a[1], b[2] - a[2])
    B.set(c[0] - a[0], c[1] - a[1], c[2] - a[2])
    N.crossVectors(A, B)
    const u = Math.abs(N.x) > Math.abs(N.z) ? 2 : 0
    const w = Math.abs(N.y) > Math.max(Math.abs(N.x), Math.abs(N.z)) ? 2 : 1
    for (const p of [a, b, c]) {
      this.pos.push(...p)
      this.colors.push(pigment.r, pigment.g, pigment.b)
      this.uv.push(p[w === 2 ? 0 : u] * 0.175, p[w] * 0.175)
    }
  }
  quad(a, b, c, d, color) {
    this.triangle(a, b, c, color)
    this.triangle(c, d, a, color)
  }
  box(x, y, z, w, h, d, c, rz = 0, rx = 0, ry = 0) {
    mat
      .makeRotationFromEuler(rot.set(rx, ry, rz, 'YXZ'))
      .scale(v(w, h, d))
      .setPosition(x, y, z)
    const p = unitBox.attributes.position
    const at = (i) => v().fromBufferAttribute(p, i).applyMatrix4(mat).toArray()
    for (let i = 0; i < p.count; i += 3) this.triangle(at(i), at(i + 1), at(i + 2), c)
  }
  // Each horizontal section is [height, x radius, z radius, x shift, z shift].
  rings(x, y, z, layers, n, c, offset = 0) {
    let last
    for (let i = 0; i < layers.length; i++) {
      const [h, r, d = r, dx = 0, dz = 0] = layers[i],
        pts = []
      for (let j = 0; j < n; j++) {
        const a = (TAU * j) / n + offset
        pts.push([x + dx + r * Math.sin(a), y + h, z + dz + d * Math.cos(a)])
      }
      const paint = Array.isArray(c) ? c[Math.max(0, i - 1)] : c
      for (let j = 0; j < n; j++) {
        const k = (j + 1) % n
        if (last) this.quad(last[j], last[k], pts[k], pts[j], paint)
        if (!i || i === layers.length - 1) this.triangle(pts[j], pts[k], [x + dx, y + h, z + dz], paint)
      }
      last = pts
    }
  }
  tube(x, y, z, r, h, c, n = 10, top = r) {
    this.rings(
      x,
      y,
      z,
      [
        [0, r],
        [h, top],
      ],
      n,
      c,
      Math.PI / n,
    )
  }
  beam(a, b, r, c, n = 6, end = r) {
    const dir = v(...b)
        .sub(v(...a))
        .normalize(),
      ax = dir
        .clone()
        .cross(Math.abs(dir.y) < 0.99 ? v(0, 1, 0) : v(1, 0, 0))
        .normalize(),
      ay = dir.clone().cross(ax)
    const point = (p, t, s) =>
      v(...p)
        .addScaledVector(ax, s * Math.sin(t))
        .addScaledVector(ay, s * Math.cos(t))
        .toArray()
    for (let j = 0; j < n; j++) {
      const s = (TAU * j) / n,
        t = (TAU * (j + 1)) / n
      this.quad(point(a, s, r), point(a, t, r), point(b, t, end), point(b, s, end), c)
      this.triangle(point(b, s, end), point(b, t, end), b, c)
    }
  }
  // A folded blade, petal, or feather. The raised central ridge catches the light.
  blade(base, tip, width, c, bend = [0, 0, 0], axis = [0, 0, 1]) {
    const start = v(...base),
      dir = v(...tip).sub(start),
      middle = start
        .clone()
        .addScaledVector(dir, 0.44)
        .add(v(...bend))
    const across = dir
      .clone()
      .cross(v(...axis))
      .normalize()
      .multiplyScalar(width)
    const ridge = middle
      .clone()
      .addScaledVector(v(...axis), width * 0.38)
      .toArray()
    const l = middle.clone().sub(across).toArray(),
      r = middle.clone().add(across).toArray()
    this.quad(base, l, tip, ridge, c)
    this.quad(base, ridge, tip, r, shade(c, 0.79))
  }
  sprig(x, y, z, s, c = gold) {
    this.beam([x, y, z], [x, y + s * 0.78, z], s * 0.024, c, 4, s * 0.01)
    this.blade([x, y + s * 0.6, z], [x, y + s, z], s * 0.104, c)
    for (const sign of [-1, 1])
      for (const h of [0.12, 0.4]) {
        this.blade([x, y + h * s, z], [x + sign * s * (0.36 - h * 0.2), y + (h + 0.29) * s, z], s * 0.092, c)
      }
  }
  mesh(parent, x = 0, y = 0, z = 0, material = paper, shadow = true) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3))
    g.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    g.computeVertexNormals()
    const mesh = new T.Mesh(g, material === 'light' ? lit : material)
    mesh.position.set(x, y, z)
    mesh.castShadow = shadow && material !== 'light'
    mesh.receiveShadow = true
    parent.add(mesh)
    return mesh
  }
}
export function group(parent, x = 0, y = 0, z = 0) {
  const obj = new T.Group()
  parent.add(obj)
  obj.position.set(x, y, z)
  return obj
}

function radialTexture(soft) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d'),
    grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, 'white')
  grad.addColorStop(0.38, soft ? '#ffffff30' : '#ffffffa0')
  grad.addColorStop(1, '#ffffff00')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, 128, 128)
  return new T.CanvasTexture(canvas)
}
const halo = new T.SpriteMaterial({
  map: radialTexture(true),
  blending: T.AdditiveBlending,
  transparent: true,
  depthWrite: false,
  opacity: 0.65,
  color: 0xff9222,
})
const blob = new T.MeshBasicMaterial({
  map: radialTexture(false),
  transparent: true,
  depthWrite: false,
  color: 0x260e28,
  opacity: 0.62,
})
const plane = new T.PlaneGeometry()
export function glow(parent, x, y, z, s) {
  const m = new T.Sprite(halo)
  m.position.set(x, y, z)
  m.scale.setScalar(s)
  parent.add(m)
}
export function shadow(parent, x, z, w, d = w) {
  const m = new T.Mesh(plane, blob)
  m.position.set(x, 0.055, z)
  m.rotation.x = -Math.PI / 2
  m.scale.set(w, d, 1)
  parent.add(m)
  return m
}
// Warm light lying on the ground.
const sunlit = [0.3, 0.62].map(opacity => new T.MeshBasicMaterial({
  map: halo.map, blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false, color: 0xffc266, opacity,
}))
export function lightPool(parent, w, d, faint = false) {
  const m = new T.Mesh(plane, sunlit[faint ? 0 : 1])
  m.position.y = 0.08
  m.rotation.x = -Math.PI / 2
  m.scale.set(w, d, 1)
  parent.add(m)
}
export function dispose(group) {
  group.traverse((obj) => {
    if (obj.isMesh && obj.geometry !== plane && !obj.userData.shared) obj.geometry.dispose()
  })
  group.removeFromParent()
}
