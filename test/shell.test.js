// NFR1: every app file is in the service worker's offline shell; NFR8: health endpoint.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, makeWorld } from './helpers.js';

test('service worker caches every source, config, fixture and i18n file', () => {
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const walk = (d) => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]));
  const files = ['src', 'config', 'fixtures', 'i18n'].flatMap(walk);
  assert.deepEqual(files.filter(f => !sw.includes(`'${f}'`)), []);
});

test('health op answers', async () => {
  const w = makeWorld();
  const r = await w.backend.handle('health');
  assert.equal(r.ok, true); assert.equal(r.data.status, 'ok');
});

test('audit trail records who did what and when, without secrets', async () => {
  const w = makeWorld();
  await w.backend.handle('auth.login', { phone: '0700000001', pin: '0000', deviceId: 'd' });
  await w.backend.handle('admin.unlock', { glId: 'gl-001' }, { adminKey: 'test-admin-key' });
  const a = w.backend.db.audit;
  assert.deepEqual(a.map(x => x.op), ['login_failed', 'unlock']);
  assert.ok(a.every(x => x.at && x.actor));
  assert.equal(JSON.stringify(a).includes('0000'), false);
});

test('colours come from the palette tokens in styles.css only', () => {
  const css = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  const rootEnd = css.indexOf('}', css.indexOf(':root')) + 1;
  const root = css.slice(0, rootEnd), rest = css.slice(rootEnd);
  const hex = rest.match(/#[0-9a-fA-F]{3,8}\b/g) || [];
  assert.deepEqual(hex, [], `hard-coded colours outside :root: ${hex.join(', ')}`);
  const palette = new Set((root.match(/#[0-9a-fA-F]{6}\b/g) || []).map(c => c.toUpperCase()));
  const rules = JSON.parse(fs.readFileSync(new URL('../config/status-rules.json', import.meta.url), 'utf8'));
  for (const [k, c] of Object.entries(rules.colours)) assert.ok(palette.has(c.toUpperCase()), `status colour ${k} ${c} is not in the palette`);
  for (const s of ['on_track', 'watch', 'needs_visit', 'done', 'partly_done', 'not_done']) assert.ok(rules.colours[s], `no colour for ${s}`);
});
