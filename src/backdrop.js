import * as T from 'three'
import { zones } from './story.js'
import { skies } from './skies.js'

// The backdrop image, fog and light for an area.
export function sky(scene, index) {
  const z = zones[index],
    theme = skies[z.sky]
  const light = z.clearing?.light
  let texture
  if (z.diorama) {
    scene.fog = light ? new T.Fog(light.haze, light.near, light.far) : new T.Fog('#e79985', 26, 44)
    scene.background = scene.fog.color
  } else {
    scene.fog = new T.Fog(z.fog ?? theme.fog, theme.near, theme.far)
    texture = theme.backdrop?.() ?? new T.TextureLoader().load(window.paperworldArt?.[z.sky] || './' + z.sky + '.png')
    texture.colorSpace = T.SRGBColorSpace
    scene.background = texture
  }
  const sun = new T.DirectionalLight(theme.sun, theme.power)
  const fill = new T.DirectionalLight(theme.fill, 1.08)
  fill.position.set(4, 6, 5)
  scene.add(
    sun,
    sun.target,
    fill,
    new T.HemisphereLight(theme.above, theme.below, theme.glow),
  )
  sun.castShadow = true
  const span = light?.span ?? 14
  Object.assign(sun.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 0.4, far: 60 })
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.bias = -0.00032
  sun.shadow.normalBias = 0.018
  sun.shadow.radius = 2
  return {
    update(x, s, aspect, y = 0, pitch = 0) {
      if (light) {
        // Over a long level, the sun and its shadows keep up with the knight.
        const [a, b] = light.follow ? [x, -s] : [0, 0], at = ([u, y, w]) => [a + u, y, b + w]
        sun.position.set(...at(light.sun))
        sun.target.position.set(...at(light.target))
        return
      }
      if (z.diorama) {
        sun.target.position.set(x, 0, -s - 2)
        sun.position.set(x - 12, 21, -s - 10)
        return
      }
      sun.target.position.set(x, y, -s - 6)
      sun.position.set(x - 9, y + 16, -s - 14)
      const crop = Math.min(0.967, aspect * theme.span)
      texture.repeat.set(crop, theme.tall)
      texture.offset.set((1 - crop) * 0.54 + x * 0.002, theme.drop + pitch * 0.9)
    },
    dispose() {
      texture?.dispose()
      sun.shadow.dispose()
    },
  }
}
