import * as T from 'three'

const lean = new T.Quaternion(), turn = new T.Quaternion()
const X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0)

// Lay a flat patch on a road that climbs at `angle`. `yaw` is how far its parent has turned.
export function layFlat(patch, angle, yaw = 0) {
  patch.quaternion.copy(turn.setFromAxisAngle(Y, -yaw)).multiply(lean.setFromAxisAngle(X, angle - Math.PI / 2))
}

// Bend a warning over uneven ground, so none of it sinks into the hill. The mesh is either a
// ring stood on its edge and tipped flat, or a lane drawn flat along z.
export function drape(mesh, elevation) {
  const { position } = mesh.geometry.attributes
  const flat = (mesh.userData.flat ??= position.array.slice())
  const tipped = mesh.rotation.x !== 0, base = elevation(mesh.position.x, -mesh.position.z)
  const sin = Math.sin(mesh.rotation.y), cos = Math.cos(mesh.rotation.y)
  mesh.frustumCulled = false
  for (let i = 0; i < position.count; i++) {
    const x = flat[i * 3] * mesh.scale.x, across = tipped ? -flat[i * 3 + 1] * mesh.scale.y : flat[i * 3 + 2] * mesh.scale.z
    const wx = mesh.position.x + x * cos + across * sin, ws = -mesh.position.z + x * sin - across * cos
    const lift = elevation(wx, ws) - base
    if (tipped) position.setZ(i, flat[i * 3 + 2] + lift)
    else position.setY(i, flat[i * 3 + 1] + lift)
  }
  position.needsUpdate = true
}
