// A camera that leans out over the view as the knight climbs. `area.outlook(x, s)` says how it
// should stand: `yaw` turns it from north toward the east, `lift` raises it, and the rest are its tilt and distances.
export function lookoutCamera({ outlook, elevation }, x, s) {
  const stand = (x, s) => ({ x, s, y: elevation(x, s), ...outlook(x, s) })
  const eye = stand(x, s)
  return {
    get x() { return eye.x },
    get s() { return eye.s },
    get yaw() { return eye.yaw },
    follow(camera, x, s, dt) {
      const goal = stand(x, s)
      for (const key in goal) eye[key] += (goal[key] - eye[key]) * (1 - Math.exp(-dt * (key === 'x' || key === 's' ? 9 : 3.2)))
      const sin = Math.sin(eye.yaw), cos = Math.cos(eye.yaw)
      const aside = eye.aside * (camera.aspect < 1 ? 0.35 : 1)
      const lookX = eye.x + sin * eye.ahead + cos * aside, lookS = eye.s + cos * eye.ahead - sin * aside
      const back = eye.distance * Math.cos(eye.tilt)
      camera.position.set(lookX - sin * back, eye.y * 0.85 + (eye.lift ?? 0) + eye.distance * Math.sin(eye.tilt), -(lookS - cos * back))
      camera.rotation.set(-eye.tilt, -eye.yaw, 0, 'YXZ')
    },
  }
}
