// Season phases and training nudges. Pure functions (tested in test/season.test.js).
// The calendar is config/season-calendar.json (placeholder, TO CONFIRM).

export const PHASES = ['land_prep', 'planting', 'growing', 'harvest'];
// Placeholder crops name their stages but have no phase: map them by stage id.
const PHASE_OF_STAGE = { soil_preparation: 'land_prep', managing_soil_acidity: 'land_prep', land_prep: 'land_prep', planting: 'planting', seed: 'planting', nursery: 'planting', transplanting: 'planting', ipm: 'growing', care: 'growing', pests: 'growing', harvesting: 'harvest', harvest: 'harvest', drying: 'harvest' };
export const stagePhase = (stage) => stage.phase || PHASE_OF_STAGE[stage.id] || null;

const md = (d) => `${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;

/** The season phase for a date in a region: { phase, from, to } or null. Dates are compared in EAT. */
export function phaseOn(date, calendar, region) {
  const regions = calendar?.regions || {};
  let rows = regions[region];
  if (!Array.isArray(rows)) rows = regions[regions.default];
  if (!Array.isArray(rows)) return null;
  const eat = new Date(new Date(date).getTime() + 3 * 3600e3); // East Africa Time, UTC+3
  const k = md(eat);
  const row = rows.find(r => r.from <= k && k <= r.to);
  return row ? { phase: row.phase, from: row.from, to: row.to } : null;
}

/**
 * What to nudge the GL to study now: the first of their crops (in preference order) with a
 * stage for this phase, preferring a lesson they have not opened yet.
 * Returns { phase, crop, stage, lesson, done } or null.
 */
export function nudgeFor({ phase, catalog, cropOrder = [], done = {} }) {
  if (!phase || !catalog?.crops?.length) return null;
  const crops = [...catalog.crops].sort((a, b) => rank(a, cropOrder) - rank(b, cropOrder));
  let fallback = null;
  for (const crop of crops) {
    for (const stage of [...crop.stages].sort((a, b) => a.order - b.order)) {
      if (stagePhase(stage) !== phase || !stage.lessons.length) continue;
      const fresh = stage.lessons.find(l => !done[l.id]);
      if (fresh) return { phase, crop, stage, lesson: fresh, done: false };
      fallback ??= { phase, crop, stage, lesson: stage.lessons[0], done: true };
    }
  }
  return fallback;
}

function rank(crop, order) {
  const i = order.indexOf(crop.id);
  if (i >= 0) return i;
  return order.length + (crop.inRegion ? 0 : 1000);
}

/** The GL's crops, most grown in the group first (from the members list). */
export function groupCropOrder(members = []) {
  const n = {};
  for (const m of members) for (const c of m.crops || []) n[c.crop] = (n[c.crop] || 0) + 1;
  return Object.keys(n).sort((a, b) => n[b] - n[a]);
}
