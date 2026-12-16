// Msaidizi AI helper: request shape, reply parsing, sources, privacy and failure handling.
// Uses a fake Anthropic client: no network, no API key.
import test from 'node:test';
import assert from 'node:assert/strict';
import { getClaudeAdvice, parseAdvice, buildUserContent, sourcesOf, errorCode, MODEL } from '../lib/claude-advice.js';
import { HttpAdviceService } from '../src/services/advice-http.js';
import Anthropic from '@anthropic-ai/sdk';
import { makeWorld, loggedIn } from './helpers.js';

const PHOTO = 'data:image/jpeg;base64,' + Buffer.from('fake-jpeg').toString('base64');
const answer = (obj, extra = []) => ({
  stop_reason: 'end_turn', usage: { input_tokens: 10, output_tokens: 5 },
  content: [
    ...extra,
    { type: 'text', text: JSON.stringify(obj), citations: [{ type: 'web_search_result_location', url: 'https://www.kalro.org/a', title: 'KALRO note', cited_text: 'x' }] },
  ],
});
const searchBlock = { type: 'web_search_tool_result', tool_use_id: 't1', content: [
  { type: 'web_search_result', url: 'https://www.kalro.org/a', title: 'KALRO note', encrypted_content: 'e' },
  { type: 'web_search_result', url: 'https://plantwiseplusknowledgebank.org/b', title: 'Plantwise', encrypted_content: 'e' },
  { type: 'web_search_result', url: 'http://insecure.example/c', title: 'Not https', encrypted_content: 'e' },
] };
const GOOD = { status: 'ok', diagnosis: { sw: 'Viwavijeshi vamizi', en: 'Fall armyworm' }, steps: [{ sw: 'Kagua shamba', en: 'Scout the field' }, { sw: 'Mwambie TA', en: 'Tell the TA' }], confidence: 0.86 };

function fakeClient(replies) {
  const calls = [];
  return { calls, beta: { messages: { create: async (req) => { calls.push(structuredClone(req)); return replies.shift(); } } } };
}

test('request: model, web search, effort, fallbacks, photo as an image block, GPS stripped', async () => {
  const client = fakeClient([answer(GOOD, [searchBlock])]);
  await getClaudeAdvice({ crop: 'maize', area: 'Sample ward (-0.12345, 37.65432)', photo: PHOTO, note: 'majani yametobolewa', lang: 'sw' }, { client });
  const req = client.calls[0];
  assert.equal(req.model, MODEL);
  assert.equal(req.output_config.effort, 'medium');
  assert.equal(req.fallbacks, 'default'); assert.deepEqual(req.betas, ['server-side-fallback-2026-07-01']);
  assert.equal(req.tools[0].type, 'web_search_20260318'); assert.equal(req.tools[0].user_location.country, 'KE');
  assert.equal(req.thinking, undefined, 'thinking left to the model default');
  const [img, txt] = req.messages[0].content;
  assert.equal(img.type, 'image'); assert.equal(img.source.media_type, 'image/jpeg');
  assert.match(txt.text, /Crop: maize/); assert.match(txt.text, /Sample ward/);
  assert.doesNotMatch(JSON.stringify(req), /37\.65432|-0\.12345/, 'GPS never leaves the server');
});

test('parse: ok answer with diagnosis, steps, confidence and https sources (cited first, deduplicated)', async () => {
  const r = await getClaudeAdvice({ crop: 'maize', photo: PHOTO }, { client: fakeClient([answer(GOOD, [searchBlock])]) });
  assert.equal(r.status, 'ok'); assert.equal(r.kind, 'ai'); assert.equal(r.confidence, 0.86);
  assert.equal(r.advice.diagnosis.en, 'Fall armyworm'); assert.equal(r.advice.steps.length, 2);
  assert.deepEqual(r.sources.map(s => s.url), ['https://www.kalro.org/a', 'https://plantwiseplusknowledgebank.org/b']);
});

test('pause_turn: the paused reply is sent back and the call continues', async () => {
  const client = fakeClient([{ stop_reason: 'pause_turn', content: [searchBlock] }, answer(GOOD)]);
  const r = await getClaudeAdvice({ crop: 'beans', note: 'swali' }, { client });
  assert.equal(r.status, 'ok'); assert.equal(client.calls.length, 2);
  assert.equal(client.calls[1].messages.at(-1).role, 'assistant');
});

test('no answer: model unsure, refusal, prose without JSON, missing steps', () => {
  assert.equal(parseAdvice(answer({ ...GOOD, status: 'no_answer', confidence: 0.3 })).reason, 'model_unsure');
  assert.equal(parseAdvice({ stop_reason: 'refusal', content: [] }).reason, 'refusal');
  assert.equal(parseAdvice({ stop_reason: 'end_turn', content: [{ type: 'text', text: 'I think it is armyworm.' }] }).reason, 'unreadable');
  assert.equal(parseAdvice(answer({ ...GOOD, steps: [] })).status, 'no_answer');
  const fenced = { stop_reason: 'end_turn', content: [{ type: 'text', text: 'Here:\n```json\n' + JSON.stringify(GOOD) + '\n```' }] };
  assert.equal(parseAdvice(fenced).status, 'ok', 'JSON inside a code fence is still read');
});

test('input checks: only image data URLs, size cap, note trimmed', () => {
  assert.throws(() => buildUserContent({ photo: 'https://x/y.jpg' }), { code: 'bad_photo' });
  assert.throws(() => buildUserContent({ photo: 'data:image/svg+xml;base64,AAAA' }), { code: 'bad_photo' });
  assert.throws(() => buildUserContent({ photo: 'data:image/jpeg;base64,' + 'A'.repeat(7_000_001) }), { code: 'too_large' });
  const [t] = buildUserContent({ note: 'x'.repeat(5000) });
  assert.ok(t.text.length < 1800);
  assert.deepEqual(sourcesOf({ content: [] }), []);
});

test('errors map to short codes for the app', () => {
  assert.equal(errorCode(new Anthropic.AuthenticationError(401, {}, 'bad key', new Headers())), 'ai_not_configured');
  assert.equal(errorCode(new Anthropic.RateLimitError(429, {}, 'slow down', new Headers())), 'ai_busy');
  assert.equal(errorCode(new Anthropic.APIConnectionError({ message: 'down' })), 'ai_unreachable');
  assert.equal(errorCode(new Error('x')), 'ai_error');
});

test('browser adapter: posts to api/advice with the language; failures become no_answer', async () => {
  let sent;
  const ok = new HttpAdviceService({ lang: () => 'en', fetchFn: async (url, init) => { sent = { url, body: JSON.parse(init.body) }; return new Response(JSON.stringify({ ok: true, data: { status: 'ok', kind: 'ai', confidence: 0.9 } })); } });
  assert.equal((await ok.getAdvice({ crop: 'maize', photo: PHOTO })).status, 'ok');
  assert.equal(sent.url, 'api/advice'); assert.equal(sent.body.lang, 'en');
  const missing = new HttpAdviceService({ fetchFn: async () => new Response('nope', { status: 404 }) });
  assert.deepEqual([(await missing.getAdvice({})).status, (await missing.getAdvice({})).reason], ['no_answer', 'ai_unreachable']);
  const noKey = new HttpAdviceService({ fetchFn: async () => new Response(JSON.stringify({ ok: false, error: 'ai_not_configured' }), { status: 503 }) });
  assert.equal((await noKey.getAdvice({})).reason, 'ai_not_configured');
  const down = new HttpAdviceService({ fetchFn: async () => { throw new TypeError('offline'); } });
  assert.equal((await down.getAdvice({})).reason, 'ai_unreachable');
});

test('backend: AI advice passes through with sources; low confidence and failures become no_answer for the TA', async () => {
  const replies = [
    { status: 'ok', kind: 'ai', advice: { diagnosis: GOOD.diagnosis, steps: GOOD.steps }, confidence: 0.9, sources: [{ title: 'K', url: 'https://www.kalro.org/a' }], contentVersion: 'ai:test' },
    { status: 'ok', kind: 'ai', advice: { diagnosis: GOOD.diagnosis, steps: GOOD.steps }, confidence: 0.5, sources: [], contentVersion: 'ai:test' },
  ];
  const w = makeWorld();
  w.backend.a.advice = { getAdvice: async () => { if (!replies.length) throw new Error('boom'); return replies.shift(); } };
  const d = await loggedIn(w);
  const token = d.api.token;
  const call = () => w.backend.handle('advice.get', { crop: 'maize', area: 'X', photo: PHOTO }, { token });
  const a = (await call()).data; assert.equal(a.status, 'ok'); assert.equal(a.sources.length, 1); assert.ok(a.caseId);
  const b = (await call()).data; assert.equal(b.status, 'no_answer'); assert.equal(b.reason, 'low_confidence'); assert.equal(b.advice, undefined);
  const c = (await call()).data; assert.equal(c.status, 'no_answer'); assert.equal(c.reason, 'ai_error');
});

test('the API key and SDK stay server side: nothing under src/ imports the SDK or names the key', async () => {
  const fs = await import('node:fs'); const path = await import('node:path');
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
  for (const f of walk('src').filter(f => f.endsWith('.js'))) {
    const s = fs.readFileSync(f, 'utf8');
    assert.doesNotMatch(s, /@anthropic-ai|ANTHROPIC_API_KEY|api\.anthropic\.com/, f);
  }
});
