import * as T from 'three'
import { zones } from './story.js'
import { skies } from './skies.js'

// The backdrop image, fog and light for an area.
export function sky(scene, index) {
  const z = zones[index],
    theme = skies[z.sky]
  let texture
  if (z.diorama) {
    scene.fog = new T.Fog('#e79985', 26, 44)
    scene.background = scene.fog.color
  } else {
    scene.fog = new T.Fog(z.fog ?? theme.fog, theme.near, theme.far)
    texture = new T.TextureLoader().load(window.paperworldArt?.[z.sky] || './' + z.sky + '.png')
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
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 0.4, far: 55 })
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.bias = -0.00032
  sun.shadow.normalBias = 0.018
  sun.shadow.radius = 2
  return {
    update(x, s, aspect) {
      if (z.diorama) {
        sun.target.position.set(x, 0, -s - 2)
        sun.position.set(x - 12, 21, -s - 10)
        return
      }
      sun.target.position.set(x, 0, -s - 6)
      sun.position.set(x - 9, 16, -s - 14)
      const span = Math.min(0.967, aspect * theme.span)
      texture.repeat.set(span, theme.tall)
      texture.offset.set((1 - span) * 0.54 + x * 0.002, theme.drop)
    },
    dispose() {
      texture?.dispose()
      sun.shadow.dispose()
    },
  }
}
