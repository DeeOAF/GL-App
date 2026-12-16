// Training illustrations, drawn in code: flat shapes in the brand palette (fills come from the
// .f-* classes in styles.css). No photos, no downloads: the pictures work offline and stay small.
//   cropArt(id)                     a 64x64 crop glyph (cards, nudges)
//   scene(crop, name)               a 320x180 lesson picture: field, seed, nursery, plant, care, pest, harvest, store
//   spacingDiagram({row, plant})    rows of plants with the two distances marked
//   timelineDiagram({total, marks}, pick, unitLabel)   weeks from planting/transplanting to harvest

const svg = (vb, body, label) => `<svg viewBox="${vb}" role="img" aria-label="${esc(label || '')}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---- crop glyphs, each drawn in a 64x64 box ----
const GLYPH = {
  potato: `<path class="f-leaf" d="M30 22c-6-10-2-18 4-20 2 8 0 14-4 20z"/><path class="f-leaf-2" d="M33 22c4-9 11-11 16-9-3 7-9 10-16 9z"/>
    <ellipse class="f-tuber" cx="32" cy="40" rx="22" ry="16"/><circle class="f-tuber-2" cx="22" cy="36" r="2"/><circle class="f-tuber-2" cx="38" cy="33" r="2"/><circle class="f-tuber-2" cx="34" cy="46" r="2"/><circle class="f-tuber-2" cx="45" cy="42" r="1.6"/>`,
  cabbage: `<circle class="f-leaf" cx="32" cy="36" r="26"/><path class="f-leaf-2" d="M8 40c6-2 12 2 14 10-8 0-13-4-14-10zM56 40c-6-2-12 2-14 10 8 0 13-4 14-10z"/>
    <circle class="f-pale" cx="32" cy="32" r="16"/><path class="f-leaf-3" d="M22 30c4-6 16-6 20 0-6-3-14-3-20 0z"/><path class="f-white" d="M26 36c4-3 8-3 12 0-4-1-8-1-12 0z"/>`,
  kale: `<rect class="f-leaf-2" x="30" y="24" width="4" height="36" rx="2"/>
    <path class="f-leaf" d="M30 40C16 42 6 32 8 18c12 0 22 8 22 22z"/><path class="f-leaf" d="M34 34c14 2 24-8 22-22-12 0-22 8-22 22z"/>
    <path class="f-leaf-3" d="M32 26c-6-6-6-16 0-22 6 6 6 16 0 22z"/><path class="f-leaf-2" d="M30 52c-10 2-18-4-18-12 9-1 16 4 18 12zM34 50c10 2 18-4 18-12-9-1-16 4-18 12z"/>`,
  nightshade: `<rect class="f-leaf-2" x="30" y="34" width="4" height="26" rx="2"/>
    <ellipse class="f-leaf" cx="20" cy="30" rx="13" ry="9" transform="rotate(-20 20 30)"/><ellipse class="f-leaf" cx="44" cy="28" rx="13" ry="9" transform="rotate(20 44 28)"/>
    <ellipse class="f-leaf-2" cx="32" cy="18" rx="10" ry="8"/><ellipse class="f-leaf-3" cx="24" cy="44" rx="10" ry="7" transform="rotate(15 24 44)"/><ellipse class="f-leaf-3" cx="42" cy="44" rx="10" ry="7" transform="rotate(-15 42 44)"/>
    <circle class="f-berry" cx="38" cy="38" r="3"/><circle class="f-berry" cx="43" cy="36" r="3"/><circle class="f-berry" cx="41" cy="41" r="3"/><circle class="f-white" cx="24" cy="22" r="2.5"/><circle class="f-sun" cx="24" cy="22" r="1"/>`,
  maize: `<rect class="f-leaf-2" x="30" y="6" width="4" height="54" rx="2"/><path class="f-leaf" d="M32 30C20 26 12 30 6 40c10-2 18-4 26-10zM32 22c12-4 20 0 26 10-10-2-18-4-26-10z"/>
    <ellipse class="f-sun" cx="40" cy="38" rx="6" ry="12" transform="rotate(20 40 38)"/><path class="f-leaf-3" d="M34 46c4-8 8-14 14-16-2 8-6 14-14 16z"/>`,
  beans: `<path class="f-leaf" d="M32 30c-12 0-20-8-18-18 10 0 18 8 18 18zM32 30c12 0 20-8 18-18-10 0-18 8-18 18z"/><rect class="f-leaf-2" x="30" y="28" width="4" height="32" rx="2"/>
    <path class="f-leaf-3" d="M18 40c4 10 12 16 20 16-2-8-10-14-20-16z"/><circle class="f-pale" cx="24" cy="45" r="2"/><circle class="f-pale" cx="29" cy="49" r="2"/>`,
  generic: `<path class="f-leaf" d="M12 54C12 30 28 12 54 10c0 26-16 44-42 44z"/><path class="f-pale" d="M14 52L44 22l2 2-30 30z"/>`,
};
const ALIAS = { soyabean: 'beans', groundnuts: 'beans', sunflower: 'generic', chia: 'generic', chilli: 'generic', managu: 'nightshade', sukuma: 'kale' };
const glyph = (id) => GLYPH[id] || GLYPH[ALIAS[id]] || GLYPH.generic;
const place = (id, x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${glyph(id)}</g>`;

export function cropArt(id, label) { return svg('0 0 64 64', glyph(id), label); }

// ---- scene pieces ----
const sky = `<rect class="f-sky" width="320" height="180" rx="18"/><circle class="f-sun" cx="276" cy="38" r="20"/>`;
const ground = (y = 126) => `<rect class="f-soil" x="0" y="${y}" width="320" height="${180 - y}"/>`;
const ridges = (y, n = 4) => Array.from({ length: n }, (_, i) => `<ellipse class="f-soil-2" cx="${40 + i * 80}" cy="${y}" rx="34" ry="9"/>`).join('');
const drops = (x, y) => [0, 1, 2].map(i => `<path class="f-water" d="M${x + i * 14} ${y + (i % 2) * 8}c4 6 6 9 6 12a6 6 0 0 1-12 0c0-3 2-6 6-12z"/>`).join('');
const seedling = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect class="f-leaf-2" x="-1.5" y="-14" width="3" height="14" rx="1.5"/><ellipse class="f-leaf" cx="-6" cy="-14" rx="6" ry="3.5" transform="rotate(-25 -6 -14)"/><ellipse class="f-leaf-3" cx="6" cy="-15" rx="6" ry="3.5" transform="rotate(25 6 -15)"/></g>`;
const bug = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse class="f-ink" cx="0" cy="0" rx="10" ry="14"/><circle class="f-ink" cx="0" cy="-16" r="6"/><ellipse class="f-red" cx="-4" cy="-2" rx="3" ry="5"/><ellipse class="f-red" cx="4" cy="2" rx="3" ry="5"/></g>`;
const basket = (x, y) => `<path class="f-tuber-2" d="M${x - 46} ${y - 30}h92l-12 40h-68z"/><rect class="f-soil-2" x="${x - 50}" y="${y - 36}" width="100" height="10" rx="5"/>`;
const sack = (x, y) => `<path class="f-white" d="M${x - 20} ${y}c-4-24 0-40 6-46h28c6 6 10 22 6 46z"/><rect class="f-soil-2" x="${x - 12}" y="${y - 50}" width="24" height="7" rx="3"/>`;
const tuber = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse class="f-tuber" cx="0" cy="0" rx="16" ry="11"/><circle class="f-tuber-2" cx="-6" cy="-2" r="1.6"/><circle class="f-tuber-2" cx="5" cy="3" r="1.6"/></g>`;
const sprouted = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${tuber(0, 0)}<rect class="f-leaf" x="-8" y="-20" width="4" height="10" rx="2"/><rect class="f-leaf" x="0" y="-22" width="4" height="12" rx="2"/><rect class="f-leaf-3" x="7" y="-18" width="4" height="8" rx="2"/></g>`;

const SCENES = {
  field: (c) => `${sky}${ground(112)}${ridges(130)}${ridges(160)}<ellipse class="f-tuber-2" cx="74" cy="104" rx="26" ry="12"/><ellipse class="f-tuber-2" cx="190" cy="106" rx="20" ry="10"/>`,
  seed: (c) => c === 'potato'
    ? `${sky}${ground(120)}${sprouted(90, 120, 2.2)}${sprouted(180, 132, 1.8)}${sprouted(250, 118, 1.6)}`
    : `${sky}${ground(120)}<rect class="f-white" x="70" y="40" width="70" height="90" rx="10"/>${place(c, 81, 52, .75)}<circle class="f-tuber-2" cx="190" cy="134" r="4"/><circle class="f-tuber-2" cx="206" cy="140" r="4"/><circle class="f-tuber-2" cx="222" cy="132" r="4"/><circle class="f-tuber-2" cx="238" cy="142" r="4"/>`,
  nursery: () => `${sky}${ground(128)}<rect class="f-pale" x="40" y="44" width="240" height="14" rx="7"/><rect class="f-tuber-2" x="56" y="56" width="8" height="74" rx="4"/><rect class="f-tuber-2" x="256" y="56" width="8" height="74" rx="4"/>
    <rect class="f-soil-2" x="40" y="118" width="240" height="26" rx="13"/>${Array.from({ length: 4 }, (_, r) => Array.from({ length: 9 }, (_, i) => seedling(70 + i * 23 + (r % 2) * 8, 122 + r * 6, .55 + r * .05)).join('')).join('')}`,
  plant: (c) => `${sky}${ground(110)}${ridges(128)}${ridges(160)}${[50, 130, 210, 290].map(x => place(c, x - 20, 86, .62)).join('')}${[50, 130, 210, 290].map(x => place(c, x - 16, 124, .5)).join('')}`,
  care: (c) => `${sky}${ground(118)}${c === 'potato' ? ridges(132) : ''}${[60, 160, 260].map(x => place(c, x - 34, 58, 1.05)).join('')}${drops(28, 30)}${drops(190, 22)}`,
  pest: (c) => `${sky}${ground(140)}<path class="f-leaf" d="M70 150C40 90 90 30 210 30c20 70-30 130-140 120z"/><circle class="f-sky" cx="130" cy="78" r="9"/><circle class="f-sky" cx="160" cy="96" r="6"/><circle class="f-sky" cx="112" cy="110" r="7"/>
    <path class="f-tuber-2" d="M150 62c10 6 18 6 26 0-2 10-14 14-26 0z" opacity=".6"/>${bug(222, 120, 1.3)}<circle class="f-white" cx="262" cy="70" r="26"/><circle class="f-sky" cx="262" cy="70" r="18"/>${bug(262, 74, .55)}<rect class="f-tuber-2" x="278" y="88" width="10" height="34" rx="5" transform="rotate(-40 283 105)"/>`,
  harvest: (c) => `${sky}${ground(124)}${[40, 270].map(x => place(c, x - 26, 64, .85)).join('')}${basket(160, 150)}${c === 'potato' ? [tuber(130, 108), tuber(160, 102, 1.1), tuber(190, 110)].join('') : [place(c, 118, 70, .6), place(c, 160, 66, .6)].join('')}`,
  store: (c) => `${sky}${ground(140)}<path class="f-tuber-2" d="M60 70L160 22l100 48z"/><rect class="f-white" x="74" y="68" width="172" height="80" rx="6"/><rect class="f-pale" x="92" y="80" width="42" height="18" rx="4"/>
    <rect class="f-soil-2" x="146" y="96" width="34" height="52" rx="4"/>${sack(220, 148)}${c === 'potato' ? tuber(112, 134, .9) + tuber(126, 140, .8) : place(c, 92, 110, .5)}`,
};

export function scene(crop, name, label) {
  const draw = SCENES[name] || SCENES.plant;
  return svg('0 0 320 180', draw(crop), label);
}

/** Rows of plants with the row and plant distances marked (filled markers, not lines). */
export function spacingDiagram({ row, plant, unit = 'cm', crop = 'generic' }, label) {
  const sx = 70, sy = 62, x0 = 60, y0 = 44;
  let body = `<rect class="f-sky" width="320" height="200" rx="18"/>`;
  for (let r = 0; r < 3; r++) {
    body += `<rect class="f-soil" x="24" y="${y0 + r * sy - 6}" width="272" height="34" rx="17"/>`;
    for (let i = 0; i < 4; i++) body += place(crop, x0 + i * sx - 16, y0 + r * sy - 18, .5);
  }
  // plant-to-plant marker (between the first two plants of the top row)
  body += `<rect class="f-dim" x="${x0 + 2}" y="${y0 - 24}" width="${sx - 4}" height="5" rx="2.5"/><circle class="f-dim" cx="${x0}" cy="${y0 - 21.5}" r="5"/><circle class="f-dim" cx="${x0 + sx}" cy="${y0 - 21.5}" r="5"/>`;
  body += `<text class="t-label" x="${x0 + sx / 2}" y="${y0 - 30}" text-anchor="middle">${plant} ${unit}</text>`;
  // row-to-row marker (right side, between first and second row)
  const xr = x0 + 3 * sx + 34;
  body += `<rect class="f-dim" x="${xr - 2.5}" y="${y0 + 12}" width="5" height="${sy - 4}" rx="2.5"/><circle class="f-dim" cx="${xr}" cy="${y0 + 10}" r="5"/><circle class="f-dim" cx="${xr}" cy="${y0 + 10 + sy}" r="5"/>`;
  body += `<text class="t-label" x="${xr - 10}" y="${y0 + 10 + sy / 2 + 5}" text-anchor="end">${row} ${unit}</text>`;
  return svg('0 0 320 200', body, label);
}

/** A season bar from week 0 to `total`, with labelled marks. */
export function timelineDiagram({ total, marks }, pick, unitLabel = 'wk', label) {
  const x0 = 24, w = 272, y = 70;
  const at = (n) => x0 + (Math.min(n, total) / total) * w;
  let body = `<rect class="f-sky" width="320" height="150" rx="18"/><rect class="f-pale" x="${x0}" y="${y - 7}" width="${w}" height="14" rx="7"/>`;
  const last = marks.length ? at(marks[marks.length - 1].at) : x0;
  body += `<rect class="f-leaf-3" x="${x0}" y="${y - 7}" width="${Math.max(14, last - x0)}" height="14" rx="7"/>`;
  marks.forEach((m, i) => {
    const x = at(m.at), up = i % 2 === 0;
    body += `<circle class="${m.harvest ? 'f-sun' : 'f-leaf'}" cx="${x}" cy="${y}" r="11"/><text class="t-small" x="${x}" y="${y + 4}" text-anchor="middle" style="fill:var(--on-dark);font-size:10px">${m.at}</text>`;
    body += `<text class="t-small" x="${Math.min(Math.max(x, 50), 270)}" y="${up ? y - 22 : y + 34}" text-anchor="middle">${esc(pick(m.label))}</text>`;
  });
  body += `<text class="t-small" x="${x0}" y="${y + 62}">0</text><text class="t-small" x="${x0 + w}" y="${y + 62}" text-anchor="end">${total} ${esc(unitLabel)}</text>`;
  return svg('0 0 320 150', body, label);
}
