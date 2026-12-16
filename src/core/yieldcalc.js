// Quick yield estimate (AC-Y1..Y6). yield = f(region, variety, acreage) with a factor table
// loaded from config. The fixture factors are FICTIONAL.
export function perAcreFactor(table, crop, region, variety) {
  const c = table.crops[crop];
  if (!c) return null;
  const r = c.regions?.[region];
  return r?.varieties?.[variety] ?? r?.perAcre ?? c.varieties?.[variety] ?? c.perAcre ?? null;
}

export function harvestCount(table, crop) { return table.crops[crop]?.harvests ?? 1; }

/** One farmer, one crop. Splits the season total across harvests (chilli: 3). */
export function estimate(table, { crop, region, variety, acres }) {
  const c = table.crops[crop];
  const f = perAcreFactor(table, crop, region, variety);
  if (!c || f == null || !(acres > 0)) return null;
  const total = f * acres;
  const n = c.harvests ?? 1;
  const shares = c.harvestShares?.length === n ? c.harvestShares : Array(n).fill(1 / n);
  const w = c.rangePct ?? 0.25;
  return {
    crop, unit: c.unit, perAcre: f, acres, total,
    low: total * (1 - w), high: total * (1 + w),
    harvests: shares.map((s, i) => ({ n: i + 1, estimate: total * s })),
    factorVersion: table.version,
  };
}

/** Planted acres estimated from seed bought (kg) and a placeholder seed rate (kg/acre). */
export function acresFromSeed(rates, crop, seedKg) {
  const r = rates?.crops?.[crop];
  if (!(r > 0) || !(seedKg > 0)) return null;
  const a = seedKg / r;
  return Math.min(Math.round(a * 100) / 100, rates.maxAcres ?? Infinity);
}

/** Acres to use for one plot: GL correction first, then recorded acres, then the seed estimate. */
export function plotAcres(rates, plot, override = {}) {
  if (override.acres > 0) return { acres: override.acres, source: 'gl' };
  if (plot.acres > 0) return { acres: plot.acres, source: 'recorded' };
  const a = acresFromSeed(rates, plot.crop, plot.seedKg);
  return a ? { acres: a, source: 'seed' } : { acres: null, source: null };
}

/** Expected yield per crop for one member (members screen). */
export function memberEstimates(table, rates, member, region, overrides = {}) {
  return (member.crops || []).map(p => {
    const o = overrides[`${member.id}:${p.crop}`] || {};
    const { acres, source } = plotAcres(rates, p, o);
    const variety = o.variety ?? p.variety;
    const hasFactor = perAcreFactor(table, p.crop, region, variety) != null;
    return { crop: p.crop, variety, acres, acresSource: source, hasFactor, estimate: estimate(table, { crop: p.crop, region, variety, acres }) };
  });
}

/** Group view: members growing the crop, ranked by estimate. */
export function groupEstimate(table, members, crop, region, overrides = {}, rates = null) {
  const rows = [], missing = []; // missing: grows the crop but has no acreage yet
  for (const m of members) {
    for (const p of m.crops || []) {
      if (p.crop !== crop) continue;
      const o = overrides[`${m.id}:${crop}`] || {};
      const { acres, source } = plotAcres(rates, p, o);
      const e = estimate(table, { crop, region, variety: o.variety ?? p.variety, acres });
      if (e) rows.push({ member: m, variety: o.variety ?? p.variety, acresSource: source, ...e });
      else missing.push({ member: m, variety: o.variety ?? p.variety });
    }
  }
  rows.sort((a, b) => b.total - a.total);
  const sum = (k) => rows.reduce((s, r) => s + r[k], 0);
  const acres = sum('acres');
  return {
    crop, rows, missing, acres,
    total: sum('total'), low: sum('low'), high: sum('high'),
    perAcre: acres ? sum('total') / acres : 0,
    unit: table.crops[crop]?.unit,
  };
}

/** Actuals per farmer per harvest, totalled, compared with the estimate (AC-Y4, AC-Y5). */
export function compareActuals(est, actuals) {
  const byHarvest = new Map();
  for (const a of actuals) {
    const prev = byHarvest.get(a.harvest);
    if (!prev || new Date(a.at) >= new Date(prev.at)) byHarvest.set(a.harvest, a);
  }
  const recorded = [...byHarvest.values()];
  const actualTotal = recorded.reduce((s, a) => s + Number(a.amount || 0), 0);
  const complete = est ? recorded.length >= est.harvests.length : false;
  return { actualTotal, harvestsRecorded: recorded.length, complete, diff: est ? actualTotal - est.total : null };
}
