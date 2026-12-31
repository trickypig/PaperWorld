import { AdditiveBlending, BufferGeometry, Float32BufferAttribute, Mesh, ShaderMaterial } from 'three'
import { TAU } from '../../paper.js'
import { cuts, drop, elevation } from './layout.js'

// One batch of soft pinpoints. The lights stay put in the rock while
// their brightness varies independently, even when the knight is still.
const gleam = new ShaderMaterial({
  transparent: true, depthWrite: false, blending: AdditiveBlending,
  uniforms: { time: { value: 0 }, reply: { value: 0 } },
  vertexShader: `
    uniform float time, reply;
    attribute vec3 flicker;
    varying float brightness;
    varying vec2 offset;
    void main() {
      float wave = 0.5 + 0.5 * sin(flicker.y + time * flicker.z);
      brightness = 0.16 + 0.84 * pow(wave, 3.) + reply * 0.35;
      vec4 center = modelViewMatrix * vec4(position, 1.);
      offset = uv;
      center.xy += uv * flicker.x * (0.8 + 0.45 * wave);
      gl_Position = projectionMatrix * center;
    }
  `,
  fragmentShader: `
    varying float brightness;
    varying vec2 offset;
    void main() {
      float d = dot(offset, offset);
      float core = exp(-d * 95.);
      float halo = exp(-d * 5.);
      gl_FragColor = vec4(vec3(1., 0.95, 0.81) * core + vec3(0.12, 0.17, 0.28) * halo, brightness);
    }
  `,
})

export function twinkles(parent, r, distant = false) {
  const positions = [], corners = [], flicker = []
  let index = 0
  function light(x, y, z, size) {
    const phase = r() * TAU, speed = 0.9 + r() * 2.3
    // Thin the field after sampling so the remaining lights keep their positions and timing.
    if (++index % 5 === 0) return
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
      positions.push(x, y, z)
      corners.push(u, v)
      flicker.push(size, phase, speed)
    }
  }
  if (distant) {
    for (let j = 0; j < 145; j++)
      light(r() * 28 - 14, -21 - r() * 5, -34 - r() * 33, 0.09 + r() * 0.19)
  } else {
    for (const [i, s] of cuts.entries()) {
      for (let j = 0; j < 95; j++) {
        const x = r() * 11.9 - 5.95
        light(x, elevation(x, s) - 0.6 - r() * 6, -s + 2.7, 0.16 + r() ** 2 * 0.49)
      }
      for (let j = 0; j < 130; j++) {
        light(r() * 11 - 5.5, -(i + 1) * drop - r() * 4, -s - 3 - r() * 8, 0.14 + r() * 0.43)
      }
    }
    // Far wall behind the footprint, and the darkness inside the arch.
    for (let j = 0; j < 240; j++)
      light(r() * 20 - 15, -17 + r() * 15, -43 - r() * 3, 0.19 + r() * 0.48)
    for (let j = 0; j < 55; j++) {
      const a = Math.PI * r(), d = Math.sqrt(r())
      light(9 + Math.cos(a) * d * 1.35, -3 * drop + 0.14 + Math.sin(a) * d * 2.8, -44.9, 0.085 + r() * 0.21)
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(corners, 2))
  geometry.setAttribute('flicker', new Float32BufferAttribute(flicker, 3))
  parent.add(new Mesh(geometry, gleam))
  return (dt, pulse, reduce) => {
    if (!reduce) gleam.uniforms.time.value += dt
    gleam.uniforms.reply.value = reduce ? 0 : pulse
  }
}
