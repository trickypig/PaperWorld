// Anything that floats and carries people. Places on it are `u` to the right of its middle and `v` toward its bow.
export const raft = (half, long) => ({
  half, long, x: 0, s: 0, yaw: 0, stains: [],
  spot(u, v) {
    const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw)
    return { x: this.x + u * cos + v * sin, s: this.s - u * sin + v * cos }
  },
  place(x, s) {
    const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw), dx = x - this.x, ds = s - this.s
    return { u: dx * cos - ds * sin, v: dx * sin + ds * cos }
  },
  holds(x, s, grow = 0) {
    const { u, v } = this.place(x, s)
    return Math.abs(u) <= half + grow && Math.abs(v) <= long + grow
  },
})
