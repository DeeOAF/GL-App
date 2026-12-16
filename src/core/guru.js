// Guru score: how well a GL has learned the crop trainings, and how that compares in their
// territory (the group's region) and across the country.
//   points per crop = best test score on that crop, 0-100
//   guru points     = sum over crops
// Names never leave the server: other GLs appear as "Kiongozi NN" by their position in the register.
// With demo controls on, GLs with no results get a deterministic sample score, marked sample: true,
// so the board can be shown before real results exist. Sample scores are never mixed into a real
// deployment because demo controls are off there.

export const GURU_LEVELS = [
  { id: 'starter', min: 0 },
  { id: 'learner', min: 100 },
  { id: 'skilled', min: 250 },
  { id: 'guru', min: 450 },
];

export function levelFor(points) {
  let lvl = GURU_LEVELS[0].id;
  for (const l of GURU_LEVELS) if (points >= l.min) lvl = l.id;
  return lvl;
}

/** Best percentage (0-100) per crop for one GL. */
export function bestByCrop(tests, glId) {
  const best = {};
  for (const t of tests) {
    if (t.glId !== glId || !t.total) continue;
    const pct = Math.round((t.score / t.total) * 100);
    if (!(t.crop in best) || pct > best[t.crop]) best[t.crop] = pct;
  }
  return best;
}

// Small deterministic hash so sample scores are stable between syncs.
function hash(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

function sampleScore(glId, crops) {
  const h = hash(glId);
  const n = 1 + (h % Math.min(4, crops.length || 1));
  let pts = 0;
  for (let i = 0; i < n; i++) pts += 40 + (hash(glId + crops[(h + i) % crops.length]) % 61);
  return pts;
}

const avg = (xs) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : 0);

/**
 * @param {{gls:{id:string,groupId:string,status?:string}[], groups:{id:string,region:string}[], tests:object[],
 *          me:string, crops:string[], sample?:boolean, top?:number}} p
 */
export function leaderboard({ gls, groups, tests, me, crops, sample = false, top = 5 }) {
  const regionOf = Object.fromEntries(groups.map(g => [g.id, g.region]));
  const rows = gls.filter(g => g.status !== 'inactive').map((g, i) => {
    const best = bestByCrop(tests, g.id);
    let points = Object.values(best).reduce((a, b) => a + b, 0);
    let isSample = false;
    if (!points && sample && g.id !== me) { points = sampleScore(g.id, crops); isSample = true; }
    return { glId: g.id, label: String(i + 1).padStart(2, '0'), region: regionOf[g.groupId] || '-', points, crops: Object.keys(best).length, sample: isSample };
  });
  rows.sort((a, b) => b.points - a.points || a.label.localeCompare(b.label));
  const mine = rows.find(r => r.glId === me);
  const myRegion = mine?.region;
  const inRegion = rows.filter(r => r.region === myRegion);
  const rank = (list) => list.findIndex(r => r.glId === me) + 1;
  const pub = (r, i) => ({ pos: i + 1, label: r.label, points: r.points, me: r.glId === me, sample: r.sample });
  // Top N, plus the GL's own row when they sit below it.
  const board = (list) => { const out = list.slice(0, top).map(pub); const r = rank(list); if (r > top) out.push(pub(list[r - 1], r - 1)); return out; };
  const regions = [...new Set(rows.map(r => r.region))].map(region => {
    const list = rows.filter(r => r.region === region);
    return { region, average: avg(list.map(r => r.points)), gls: list.length, me: region === myRegion };
  }).sort((a, b) => b.average - a.average);
  return {
    me: { points: mine?.points || 0, level: levelFor(mine?.points || 0), best: bestByCrop(tests, me), regionRank: rank(inRegion), regionSize: inRegion.length, countryRank: rank(rows), countrySize: rows.length },
    region: myRegion,
    territory: board(inRegion),
    country: board(rows),
    regions,
    countryAverage: avg(rows.map(r => r.points)),
    maxPoints: crops.length * 100,
    sample: rows.some(r => r.sample),
  };
}
