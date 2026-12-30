// A miner's helmet with its lamp facing the camera.
export function helmet(m, x, y, z, color) {
  m.rings(x, y, z, [[0, 0.34, 0.37], [0.05, 0.34, 0.37], [0.05, 0.26, 0.28], [0.2, 0.22, 0.24], [0.3, 0.09]], 9, color)
  m.beam([x, y + 0.15, z + 0.22], [x, y + 0.15, z + 0.33], 0.085, '#ffe39a', 8)
}
