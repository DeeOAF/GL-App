// Vercel serverless function: POST /api/advice -> Msaidizi AI advice (Claude with web search).
// Needs ANTHROPIC_API_KEY in the Vercel project's environment variables. The key never reaches the browser.
// The static app has no server-side GL session, so this endpoint is open to anyone who can reach the site:
// keep the deployment behind Vercel Deployment Protection and set a spend limit on the Anthropic key.
import { getClaudeAdvice, errorCode } from '../lib/claude-advice.js';
import { createLogger } from '../src/core/log.js';

const log = createLogger((l) => process.stdout.write(l + '\n'), { svc: 'gl-app-advice' });
const MAX_BODY = 4 * 1024 * 1024; // Vercel's request cap is 4.5 MB; photos are compressed on the phone
const WINDOW_MS = 10 * 60 * 1000, MAX_PER_WINDOW = Number(process.env.ADVICE_MAX_PER_10MIN || 20);
const hits = new Map(); // best effort: per function instance only

function limited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter(t => now - t < WINDOW_MS);
  list.push(now); hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > MAX_PER_WINDOW;
}

export default async function handler(req, res) {
  const t0 = Date.now();
  const reply = (status, body) => { res.setHeader('cache-control', 'no-store'); res.status(status).json(body); };
  if (req.method !== 'POST') return reply(405, { ok: false, error: 'method' });
  const origin = req.headers.origin;
  if (origin && new URL(origin).host !== req.headers.host) return reply(403, { ok: false, error: 'origin' });
  if (Number(req.headers['content-length'] || 0) > MAX_BODY) return reply(413, { ok: false, error: 'too_large' });
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (limited(ip)) return reply(429, { ok: false, error: 'ai_busy' });
  if (!process.env.ANTHROPIC_API_KEY) return reply(503, { ok: false, error: 'ai_not_configured' });
  let body;
  try { body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {}); } catch { return reply(400, { ok: false, error: 'bad_json' }); }
  try {
    const data = await getClaudeAdvice(body, { log });
    log.info('advice', { ok: true, status: data.status, ms: Date.now() - t0 });
    return reply(200, { ok: true, data });
  } catch (err) {
    const code = errorCode(err);
    log.error('advice', { ok: false, error: code, status: err?.status, ms: Date.now() - t0 }); // no request content in logs
    return reply(code === 'bad_photo' || code === 'too_large' ? 400 : 502, { ok: false, error: code });
  }
}
