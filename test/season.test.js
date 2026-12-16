// Season nudges, guru score and the curated trainings.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readJson, makeWorld, loggedIn } from './helpers.js';
import { phaseOn, nudgeFor, groupCropOrder, stagePhase, PHASES } from '../src/core/season.js';
import { leaderboard, levelFor, bestByCrop } from '../src/core/guru.js';

const cal = readJson('config/season-calendar.json');
const content = readJson('fixtures/content.json');

test('season calendar covers every day of the year for every region, with known phases', () => {
  for (const [region, rows] of Object.entries(cal.regions)) {
    if (!Array.isArray(rows)) continue;
    for (let d = new Date('2027-01-01T09:00:00Z'); d.getUTCFullYear() === 2027; d = new Date(d.getTime() + 864e5)) {
      const p = phaseOn(d, cal, region);
      assert.ok(p && PHASES.includes(p.phase), `${region} ${d.toISOString().slice(0, 10)}`);
    }
  }
});

test('phaseOn: planting in Mount Kenya in late March, harvest in July; unknown regions use the default; EAT date', () => {
  assert.equal(phaseOn('2027-03-25T08:00:00Z', cal, 'Mount Kenya').phase, 'planting');
  assert.equal(phaseOn('2027-07-15T08:00:00Z', cal, 'Mount Kenya').phase, 'harvest');
  assert.equal(phaseOn('2027-07-15T08:00:00Z', cal, 'Nowhere').phase, 'harvest');
  // 22:30 UTC on 10 March is 01:30 on 11 March in Nairobi: planting has started
  assert.equal(phaseOn('2027-03-10T22:30:00Z', cal, 'Mount Kenya').phase, 'planting');
  assert.equal(phaseOn('2027-03-10T20:00:00Z', cal, 'Mount Kenya').phase, 'land_prep');
});

test('nudgeFor: planting points at the GL\'s main crop\'s planting lesson, unread first; harvest at harvest', () => {
  const catalog = { crops: content.crops.map(c => ({ ...c, inRegion: c.regions.includes('Mount Kenya') })) };
  const n = nudgeFor({ phase: 'planting', catalog, cropOrder: ['potato'] });
  assert.equal(n.crop.id, 'potato'); assert.equal(stagePhase(n.stage), 'planting'); assert.equal(n.done, false);
  const first = n.lesson.id;
  const n2 = nudgeFor({ phase: 'planting', catalog, cropOrder: ['potato'], done: { [first]: 'x' } });
  assert.notEqual(n2.lesson.id, first);
  const h = nudgeFor({ phase: 'harvest', catalog, cropOrder: ['kale'] });
  assert.equal(h.crop.id, 'kale'); assert.equal(stagePhase(h.stage), 'harvest');
  const allDone = Object.fromEntries(content.crops.flatMap(c => c.stages.flatMap(s => s.lessons.map(l => [l.id, 'x']))));
  assert.equal(nudgeFor({ phase: 'harvest', catalog, cropOrder: ['kale'], done: allDone }).done, true);
  assert.equal(nudgeFor({ phase: null, catalog }), null);
});

test('groupCropOrder ranks crops by how many members grow them', () => {
  assert.deepEqual(groupCropOrder([{ crops: [{ crop: 'beans' }] }, { crops: [{ crop: 'maize' }, { crop: 'beans' }] }]), ['beans', 'maize']);
});

test('curated crops: draft, cited, every stage has a phase, tests have explanations and valid answers', () => {
  const curated = content.crops.filter(c => c.status === 'draft');
  assert.deepEqual(curated.map(c => c.id).sort(), ['cabbage', 'kale', 'nightshade', 'potato']);
  for (const c of curated) {
    assert.ok(c.test.questions.length >= 5, c.id);
    for (const s of c.stages) {
      assert.ok(PHASES.includes(stagePhase(s)), `${c.id}/${s.id}`);
      for (const l of s.lessons) {
        assert.ok(l.title.sw && l.title.en && l.body.sw && l.body.en, l.id);
        assert.ok(l.sources?.length && l.sources.every(x => /^https:\/\//.test(x.url)), `${l.id} cites sources`);
      }
    }
    for (const q of c.test.questions) {
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, q.id);
      assert.ok(q.explain?.sw && q.explain?.en, q.id);
      assert.ok(c.stages.some(s => s.id === q.topic), `${q.id} topic is a stage`);
    }
  }
});

const GLS = [
  { id: 'a', groupId: 'g1' }, { id: 'b', groupId: 'g1' }, { id: 'c', groupId: 'g2' }, { id: 'd', groupId: 'g2' }, { id: 'e', groupId: 'g1', status: 'inactive' },
];
const GROUPS = [{ id: 'g1', region: 'Coast' }, { id: 'g2', region: 'Mount Kenya' }];
const T = (glId, crop, score, total = 5) => ({ glId, crop, score, total });

test('guru score: best attempt per crop, summed; ranks in territory and country; averages', () => {
  const tests = [T('a', 'kale', 3), T('a', 'kale', 5), T('a', 'potato', 4), T('b', 'kale', 2), T('c', 'kale', 5), T('c', 'potato', 5), T('c', 'cabbage', 5)];
  assert.deepEqual(bestByCrop(tests, 'a'), { kale: 100, potato: 80 });
  const lb = leaderboard({ gls: GLS, groups: GROUPS, tests, me: 'a', crops: ['kale', 'potato', 'cabbage'] });
  assert.equal(lb.me.points, 180);
  assert.equal(lb.me.level, levelFor(180));
  assert.equal(lb.region, 'Coast');
  assert.equal(lb.me.regionRank, 1); assert.equal(lb.me.regionSize, 2);
  assert.equal(lb.me.countryRank, 2); assert.equal(lb.me.countrySize, 4, 'inactive GLs are left out');
  assert.equal(lb.maxPoints, 300);
  assert.deepEqual(lb.regions.map(r => [r.region, r.average]), [['Coast', 110], ['Mount Kenya', 150]].sort((x, y) => y[1] - x[1]));
  assert.equal(lb.countryAverage, Math.round((180 + 40 + 300 + 0) / 4));
  assert.equal(lb.sample, false);
});

test('guru board is pseudonymous and always shows the GL\'s own row', () => {
  const many = Array.from({ length: 9 }, (_, i) => ({ id: `g${i}`, groupId: 'g1' }));
  const tests = many.slice(0, 8).map((g, i) => T(g.id, 'kale', 5 - (i % 5)));
  const lb = leaderboard({ gls: many, groups: GROUPS, tests, me: 'g8', crops: ['kale'], top: 3 });
  assert.equal(lb.territory.length, 4);
  assert.equal(lb.territory.at(-1).me, true); assert.equal(lb.territory.at(-1).pos, 9);
  for (const r of [...lb.territory, ...lb.country]) assert.deepEqual(Object.keys(r).sort(), ['label', 'me', 'points', 'pos', 'sample']);
});

test('guru sample scores appear only with demo controls, never for the GL themself, and are stable', () => {
  const a = leaderboard({ gls: GLS, groups: GROUPS, tests: [], me: 'a', crops: ['kale', 'potato'], sample: true });
  const b = leaderboard({ gls: GLS, groups: GROUPS, tests: [], me: 'a', crops: ['kale', 'potato'], sample: true });
  assert.deepEqual(a, b);
  assert.equal(a.me.points, 0); assert.equal(a.sample, true);
  assert.ok(a.country.filter(r => !r.me).every(r => r.sample && r.points > 0));
  assert.equal(leaderboard({ gls: GLS, groups: GROUPS, tests: [], me: 'a', crops: ['kale'] }).sample, false);
});

test('learn.leaderboard op: needs a session, uses synced test results, leaks no names or ids', async () => {
  const w = makeWorld();
  assert.equal((await w.backend.handle('learn.leaderboard', {}, {})).error, 'unauthorized');
  const d = await loggedIn(w);
  await d.sync.enqueue('test_result', { crop: 'kale', testId: 't', attempt: 1, score: 6, total: 6, pct: 1, passed: true, topicsToRevisit: [] });
  await d.sync.flush();
  const r = await w.backend.handle('learn.leaderboard', {}, { token: d.api.token });
  assert.equal(r.ok, true);
  assert.equal(r.data.me.points, 100);
  const text = JSON.stringify(r.data);
  for (const g of readJson('fixtures/register.json').gls) { assert.ok(!text.includes(g.name), 'no names'); assert.ok(!text.includes(g.id), 'no ids'); assert.ok(!text.includes(g.phone), 'no phones'); }
});
