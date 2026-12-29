// The river's surface. Falling in is free here, unlike in later areas.
export const water = -1.65
export const returnPlank = { x: 23, y: 1, width: 42 }
const bell = { x: 46, y: 1 }
export const banks = [
  { x: -2, y: 0, width: 11 },
  { x: 6.8, y: 0.55, width: 2.8 },
  { x: 20.7, y: 0.65, width: 6, checkpoint: true },
  { x: 27, y: 1.65, width: 2.6 },
  { x: 31.3, y: 0.3, width: 2.6 },
  { x: 46.4, y: bell.y, width: 7.8 },
]
export const wheels = [
  { x: 12.95, y: -0.32, radius: 3.3, speed: 0.53, count: 6 },
  { x: 37.55, y: -0.18, radius: 3.6, speed: 0.68, count: 5 },
]
const paddles = wheels.flatMap(wheel =>
  Array.from({ length: wheel.count }, (_, i) => ({
    wheel,
    width: 2.36,
    path(time) {
      const a = i * Math.PI * 2 / wheel.count + time * wheel.speed
      return [wheel.x + Math.sin(a) * wheel.radius, wheel.y + Math.cos(a) * wheel.radius]
    },
  })),
)

export const river = {
  bell,
  ledges: banks,
  movers: paddles,
  bottom: water,
  safeFalls: true,
  coins: [
    [3.1, 1.45], [4.5, 2.4], [5.9, 1.8],
    [11.4, 3.6], [13, 4.15], [14.6, 3.6],
    [23.3, 2.35], [24.8, 3.25], [26.3, 2.88], [27.7, 2.88], [29.3, 4.18],
    [36, 4.1], [37.55, 4.65], [39.1, 4.1], [43.6, 2.18],
  ],
  backdrop: { width: 0.85, height: 0.94, left: 0.3, top: 0, drift: 0.0017 },
  directions: 'Head right. Hold Space to jump higher and ride each wheel up. The lantern marks your checkpoint.',
  hint: 'Ride the paddles and strike the bell on the far bank. The lantern marks your checkpoint.',
}
