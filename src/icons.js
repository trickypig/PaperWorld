const svg = (paths, view = '0 0 32 32') =>
  '<svg aria-hidden="true" viewBox="' +
  view +
  '" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round">' +
  paths +
  '</svg>'
export const heart = svg(
  '<path fill="#842029" stroke="#451d22" stroke-width="4" d="M16 29 2 14 3 7 9 3 16 7 23 3 29 7 30 14Z"/><path stroke="#ffcf86" fill="#df1e34" d="M16 28 3 14 4 7 9 4 16 8 23 4 28 7 29 14Z"/><path stroke="none" fill="#ff6143" d="M4 14 5 8 10 5 16 9 10 11 9 17Z"/><path stroke="none" fill="#ab112a" d="M16 27 16 9 21 15 28 14Z"/><path stroke="#ffe7ac" d="M7 10 10 8"/>',
)
export const icons = {
  map: svg(
    '<path d="m3 7 9-3 8 4 9-3v20l-9 3-8-4-9 3zM12 4v20M20 8v20"/><path stroke-dasharray="1 3" d="M6 19q4-12 10-4t9-3"/><path d="m23 10 4 4m0-4-4 4"/>',
  ),
  bag: svg(
    '<path d="M12 7V5q4-5 8 0v2M6 14V9q1-4 10-3 10 0 10 4v5l2 2v9q-1 2-4 2H8q-4 0-4-3v-8z"/><path d="M6 13q10 7 20 0M10 27v-6h12v6"/><rect x="14" y="14" width="4" height="5" fill="#fdd57f"/>',
  ),
  menu: svg('<path stroke-width="2.5" d="M6 9h20M6 16h20M6 23h20"/>'),
  quest: svg(
    '<path fill="#d99d48" stroke="#ffe394" d="M4 5h24l-2 5-5 12 2 5H3l5-17z"/><path fill="#fff1bb" stroke="#9c5825" d="M3 4h24q4 1 2 6H6q3-5-3-6M3 22h19q-4 4 3 6H5q-5 0-2-6"/><path stroke="#884728" d="M11 14h9m-10 4h6"/><circle cx="22" cy="21" r="5" fill="#a82025" stroke="#ffbf5b"/>',
  ),
  coin: svg(
    '<path fill="#bf671d" stroke="#512529" stroke-width="3" d="m5 6 10-4 10 3 5 10-4 10-10 5-11-4L2 16Z"/><path stroke="#ffe7a2" fill="#ffa919" d="m6 7 9-4 10 3 4 9-4 9-10 4-9-4-3-9Z"/><path stroke="#bf6721" d="m9 10 6-3 7 2 3 6-3 7-7 2-6-3-2-6Z"/><path stroke="none" fill="#fff3ac" d="m16 8 4 7-4 7-4-7Z"/>',
  ),
  sword: svg('<path d="m8 20 14-16 7-1-1 7-16 14M5 17l10 10M10 22l-7 7"/>'),
  dodge: svg('<path d="m6 5 11 11L6 27M15 5l11 11-11 11"/>'),
  jump: svg('<path stroke-width="2.5" d="M6 15 16 4l10 11M16 5v18M7 28h18"/>'),
  marker: svg(
    '<path fill="#5b2820" stroke="#ffdb73" stroke-width="2" d="M16 1 29 16 16 31 3 16Z"/><path stroke-width="3" stroke="#ffe9a9" d="M16 9v8m0 5v.2"/>',
  ),
  leaf: svg(
    '<path d="M16 30V8" stroke="#ffcf63"/><path fill="#ffce66" stroke="none" d="M16 12Q10 7 16 1q6 6 0 11M15 20Q6 19 6 10q9 2 9 10m2 0q9-1 9-10-9 2-9 10M15 27Q4 26 2 17q9 1 13 10m2 0q11-1 13-10-9 1-13 10"/>',
  ),
}
