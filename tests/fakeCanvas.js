// Paper textures are painted on a canvas at import. Import this first in tests that only need geometry.
const paint = new Proxy({}, {
  get: (_, key) =>
    key === 'createImageData' || key === 'getImageData'
      ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) })
      : () => paint,
  set: () => true,
})
globalThis.document = { createElement: () => ({ getContext: () => paint }) }
