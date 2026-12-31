const smooth = t => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u) }

// How far the camera has pulled back for a level's view at `x`, from 0 to 1.
export const opening = (vista, x) =>
  vista ? smooth((x - vista.from) / vista.ease) * smooth((vista.to - x) / vista.ease) : 0
