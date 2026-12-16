// Pilot dataset (fixtures/pilot/): built from Odoo, must stay de-identified and consistent.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { datasetPath } from '../src/core/dataset.js';
import { Backend } from '../src/services/backend.js';

const read = (p) => JSON.parse(fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const register = read('fixtures/pilot/register.json');
const { members } = read('fixtures/pilot/members.json');
const { plans } = read('fixtures/pilot/workplan.json');

test('datasetPath picks pilot files only for register, members and workplan', () => {
  assert.equal(datasetPath({ DATASET: 'pilot' }, 'members'), 'fixtures/pilot/members.json');
  assert.equal(datasetPath({ DATASET: 'pilot' }, 'content'), 'fixtures/content.json');
  assert.equal(datasetPath({ DATASET: 'fictional' }, 'register'), 'fixtures/register.json');
  assert.equal(datasetPath({}, 'register'), 'fixtures/register.json');
});

test('pilot people are codes, not real names or phone numbers', () => {
  for (const gl of register.gls) {
    if (gl.internalDemo) { assert.equal(gl.name, 'Demo ya ndani'); assert.equal(gl.phone, '0700000000'); continue; }
    assert.match(gl.name, /^Kiongozi \d{2}$/);
    assert.match(gl.phone, /^07000000\d{2}$/);
  }
  for (const m of members) {
    assert.match(m.name, /^Mkulima \d{2}$/);
    assert.match(m.phone, /^07110\d{2}0\d{2}$/);
    assert.match(m.id, m.groupId === 'grp-demo' ? /^m-d\d{3}$/ : /^m-p\d{4}$/);
  }
  const keys = new Set(members.flatMap(m => [...Object.keys(m), ...Object.keys(m.loan)]));
  for (const k of ['partner_id', 'partner', 'external_id', 'odooId']) assert.ok(!keys.has(k), `unexpected key ${k}`);
});

test('pilot members carry Odoo loan, delivery and repayment fields', () => {
  assert.ok(members.length > 0);
  for (const m of members) {
    assert.ok(['delivered', 'partial', 'pending'].includes(m.loan.delivery));
    assert.match(m.loan.enrolledOn, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(m.loan.enrolledOn >= '2026-10-01');
    assert.ok(m.loan.amount >= 0 && m.loan.repaid >= 0);
    assert.equal(m.repaidPct, m.loan.amount > 0 ? Math.round((m.loan.repaid / m.loan.amount) * 100) : 0);
  }
});

test('every pilot group has a GL, members and a weekly plan that points at its own farmers', () => {
  const groupIds = new Set(register.groups.map(g => g.id));
  assert.equal(groupIds.size, register.groups.length);
  for (const g of register.groups) {
    assert.ok(['Mount Kenya', 'Coast'].includes(g.region));
    const gl = register.gls.find(x => x.id === g.glId);
    assert.ok(gl && gl.groupId === g.id);
    const mine = new Set(members.filter(m => m.groupId === g.id).map(m => m.id));
    assert.ok(mine.size > 0, `${g.id} has no members`);
    for (const t of plans[g.glId]) if (Array.isArray(t.farmerIds)) for (const f of t.farmerIds) assert.ok(mine.has(f), `${t.id} → ${f}`);
  }
});

test('the mock backend starts from the pilot dataset and logs a pilot GL in', async () => {
  const appConfig = { ...read('config/app-config.json'), PIN_HASH_ITERATIONS: 1000, LOCAL_KEY_ITERATIONS: 1000 };
  const fx = {
    register, members: read('fixtures/pilot/members.json'), workplan: read('fixtures/pilot/workplan.json'),
    content: read('fixtures/content.json'), advice: read('fixtures/advice.json'), flags: read('config/flags.json'),
    appConfig, taskTypes: read('config/task-types.json'),
  };
  const be = new Backend(fx, { adminKey: 'k' });
  const gl = register.gls[0];
  const act = await be.handle('auth.activate', { phone: gl.phone, code: gl.activationCode, pin: gl.pin, deviceId: 'dev-1' }, {});
  assert.ok(act.ok, JSON.stringify(act));
  const g = await be.handle('group.members', { groupId: gl.groupId }, { token: act.data.token });
  assert.ok(g.ok, JSON.stringify(g));
  assert.equal(g.data.members.length, members.filter(m => m.groupId === gl.groupId).length);
  assert.ok(g.data.members[0].loan);
});

test('the internal demo login is a de-identified copy of one real pilot group', () => {
  const gl = register.gls.find(x => x.internalDemo);
  assert.ok(gl, 'internal demo GL missing');
  assert.equal(register.gls.filter(x => x.internalDemo).length, 1);
  const g = register.groups.find(x => x.id === gl.groupId);
  assert.equal(g.glId, gl.id);
  const src = register.groups.find(x => x.id === g.demoOf);
  assert.ok(src && !src.demoOf, 'demo must copy a real pilot group');
  const copy = members.filter(m => m.groupId === g.id);
  const orig = members.filter(m => m.groupId === src.id);
  assert.equal(copy.length, orig.length);
  assert.deepEqual(copy.map(m => m.crops), orig.map(m => m.crops));
  assert.ok(copy.some(m => m.crops.some(p => p.seedKg > 0)), 'demo group should carry seed quantities from Odoo');
});

test('crop entries carry seed kg from Odoo, never a made-up acreage', () => {
  for (const m of members) for (const p of m.crops) {
    assert.equal(p.acres, null);
    assert.ok(p.seedKg === null || p.seedKg >= 0);
  }
});
