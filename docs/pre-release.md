# Paperworld Pre-release Checklist

Things to do before sharing the game widely. None of these need attention during everyday development. Ideas for the game itself belong in the [backlog](backlog.md).

## First load and performance

Measured 28 December 2026. A new player downloads about 3 MB, nearly all of it the first area's background painting. All the game code is 186 KB compressed and the fonts are 93 KB.

- [ ] **Measure again** — Check the sizes in `dist` after a fresh build, since the numbers above will drift as the game grows.
- [ ] **Compress the background paintings** — The five PNGs are 2.5–3.2 MB each. Try WebP, which may be 5–10 times smaller (an estimate), and compare by eye before replacing them. This also shrinks the 20 MB offline `Paperworld.html`, which has all five built in.
- [ ] **Load the next painting early** — Fetch the next area's painting while the player is still in the current one, so it is ready on arrival.
- [ ] **Put Three.js in its own file** — Returning players may then avoid downloading it again after each update. Check how the live site's caching is set up first.
- [ ] **Decide whether to split the code by area** — Not worthwhile at the current size. Vite's "chunks are larger than 500 kB" build warning is about size before compression and is safe to ignore for now.
- [ ] **Play on an older phone** — Check that the game runs smoothly, which is separate from how fast it downloads.

**Don't wait for release on this one:** if the game gains recorded music, voices, 3D models or many more paintings, load them per area from the start.
