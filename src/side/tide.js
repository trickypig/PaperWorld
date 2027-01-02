// Ink that comes up and goes back down under a side-on level. It's a fixed wave over time, as the pikes and the
// moving platforms are, so everybody can wait for it and every test can time it.
const smooth = u => { const k = Math.max(0, Math.min(1, u)); return k * k * (3 - 2 * k) }

// Between `low` and `high`, in seconds: `falling`, then `out`, then `rising`, then `full`. A level starts as it
// begins to fall, so the first thing it does is get out of the way.
export function tide({ low, high, falling, out, rising, full }) {
  const every = falling + out + rising + full
  // How far in it is, from 0 to 1.
  const share = t => {
    const u = t - Math.floor(t / every) * every
    if (u < falling) return 1 - smooth(u / falling)
    return u < falling + out ? 0 : smooth((u - falling - out) / rising)
  }
  return {
    low, high, every, full, share,
    level: t => low + (high - low) * share(t),
    // When it's first all the way in.
    brim: falling + out + rising,
  }
}
