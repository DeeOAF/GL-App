// Msaidizi AI advice (server side only: it holds the API key).
// A Group Leader's crop photo, crop and note go to Claude with the web search tool; the reply is a
// short diagnosis and steps in Kiswahili and English, a confidence, and the web sources it used.
// Used by api/advice.js (Vercel) and server.js (local). Never import this file in the browser.
import Anthropic from '@anthropic-ai/sdk';

export const MODEL = process.env.ADVICE_MODEL || 'claude-opus-5-5';
export const CONTENT_VERSION = `ai:${MODEL}`;
const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // the API's per-image limit
const MEDIA = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

// Stable text first so it can be cached between requests.
export const SYSTEM = `You are Msaidizi, a farming helper for One Acre Fund (Tupande) Group Leaders in Kenya.
A Group Leader sends a photo from a smallholder farm, the crop, the area and a short note, often in Kiswahili.

How to work:
- Look at the photo carefully. Then search the web for the most likely causes, preferring these sources:
  KALRO (kalro.org), CABI PlantwisePlus (plantwiseplusknowledgebank.org), FAO (fao.org), KEPHIS (kephis.go.ke),
  the Pest Control Products Board (pcpb.go.ke), CIMMYT, ICIPE and Kenyan county or university extension pages.
  Use other sites only when these say nothing, and never product shops or forums.
- Give practical steps a smallholder farmer can take this week with what is usually available locally.
  Put cultural and low-cost steps first (scouting, removing infected plants, rotation, spacing, field hygiene).
- Pesticides: name the type or active ingredient only when a source you found recommends it for this problem
  in Kenya, never a dose or a mixing rate, and always add: use only a PCPB-registered product, follow the label,
  wear protective gear, keep children and animals away. Never suggest banned or unregistered products.
- If the photo is unclear, is not a crop, or you cannot tell the problem apart from others that need different
  action, say so: set status "no_answer" and ask for a clearer photo or for the TA to visit. Do not guess.
- Always end the steps with telling the TA if the problem spreads or the steps do not help.
- Write simply, for someone reading on a phone in the field. Kiswahili first, natural and plain, then English.
  At most 5 steps of one or two sentences each.

Reply with only one JSON object, no other text, in this shape:
{"status":"ok"|"no_answer",
 "diagnosis":{"sw":"...","en":"..."},
 "steps":[{"sw":"...","en":"..."}],
 "confidence":0.0-1.0,
 "photo_quality":"good"|"poor"}
confidence is how sure you are of the diagnosis given the photo and what you found, not how good the advice is.`;

/** Turns an incoming request body into a Claude user message. Throws {code} on bad input. */
export function buildUserContent({ crop, area, photo, note, lang } = {}) {
  const content = [];
  if (photo) {
    const m = /^data:(image\/[a-z+]+);base64,([A-Za-z0-9+/=]+)$/.exec(String(photo));
    if (!m || !MEDIA.has(m[1])) throw Object.assign(new Error('bad photo'), { code: 'bad_photo' });
    if (Math.floor(m[2].length * 3 / 4) > MAX_PHOTO_BYTES) throw Object.assign(new Error('photo too large'), { code: 'too_large' });
    content.push({ type: 'image', source: { type: 'base64', media_type: m[1], data: m[2] } });
  }
  // Area: place names only. GPS coordinates are dropped before anything leaves our server.
  const place = String(area || '').replace(/\(?\s*-?\d{1,3}\.\d+\s*,\s*-?\d{1,3}\.\d+\s*\)?/g, '').trim().slice(0, 120);
  const lines = [
    `Crop: ${crop ? String(crop).slice(0, 40) : 'not given'}`,
    `Area in Kenya: ${place || 'not given'}`,
    `Group Leader's note: ${note ? String(note).slice(0, 1500) : '(none)'}`,
    `App language: ${lang === 'en' ? 'English' : 'Kiswahili'}`,
    photo ? 'The photo is attached above.' : 'No photo was sent.',
  ];
  content.push({ type: 'text', text: lines.join('\n') });
  return content;
}

/** Web sources Claude used: cited ones first, then search results, deduplicated, at most 5. */
export function sourcesOf(message) {
  const out = new Map();
  for (const b of message.content || []) {
    if (b.type === 'text') for (const c of b.citations || []) if (c.url && !out.has(c.url)) out.set(c.url, { title: c.title || c.url, url: c.url, cited: true });
  }
  for (const b of message.content || []) {
    if (b.type === 'web_search_tool_result' && Array.isArray(b.content)) {
      for (const r of b.content) if (r.type === 'web_search_result' && r.url && !out.has(r.url)) out.set(r.url, { title: r.title || r.url, url: r.url, cited: false });
    }
  }
  return [...out.values()].filter(s => /^https:\/\//.test(s.url)).slice(0, 5);
}

const pair = (x) => (x && typeof x === 'object' ? { sw: String(x.sw || x.en || '').slice(0, 600), en: String(x.en || x.sw || '').slice(0, 600) } : null);

/** Reads Claude's reply into the AdviceService result shape (src/services/interfaces.js). */
export function parseAdvice(message) {
  const none = (reason) => ({ status: 'no_answer', contentVersion: CONTENT_VERSION, confidence: null, kind: 'ai', reason });
  if (message.stop_reason === 'refusal') return none('refusal');
  const text = (message.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) return none('unreadable');
  let j; try { j = JSON.parse(m[0]); } catch { return none('unreadable'); }
  const diagnosis = pair(j.diagnosis);
  const steps = (Array.isArray(j.steps) ? j.steps : []).map(pair).filter(s => s && (s.sw || s.en)).slice(0, 6);
  const confidence = Math.max(0, Math.min(1, Number(j.confidence) || 0));
  const sources = sourcesOf(message);
  if (j.status !== 'ok' || !diagnosis || !steps.length) return { ...none('model_unsure'), confidence, diagnosis, steps, sources };
  return { status: 'ok', advice: { diagnosis, steps }, confidence, sources, contentVersion: CONTENT_VERSION, kind: 'ai' };
}

let shared;
const defaultClient = () => (shared ??= new Anthropic()); // reads ANTHROPIC_API_KEY

/**
 * One advice request. Server-side web search runs inside the call; a long search can pause the turn,
 * which is resumed by sending the paused reply back unchanged.
 */
export async function getClaudeAdvice(input, { client = defaultClient(), log } = {}) {
  const messages = [{ role: 'user', content: buildUserContent(input) }];
  let message;
  for (let i = 0; i < 4; i++) {
    message = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 16000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default', // if a safety check declines, the API retries on a fallback model in the same call
      output_config: { effort: 'medium' },
      cache_control: { type: 'ephemeral' },
      system: SYSTEM,
      tools: [{ type: 'web_search_20260318', name: 'web_search', max_uses: 5, user_location: { type: 'approximate', country: 'KE' } }],
      messages,
    });
    if (message.stop_reason !== 'pause_turn') break;
    messages.push({ role: 'assistant', content: message.content });
  }
  const result = parseAdvice(message);
  log?.info?.('advice_ai', { status: result.status, confidence: result.confidence, sources: result.sources?.length ?? 0, stop: message.stop_reason, inTok: message.usage?.input_tokens, outTok: message.usage?.output_tokens });
  return result;
}

/** Maps SDK errors to short codes for the app (most specific first). */
export function errorCode(err) {
  if (err?.code === 'bad_photo' || err?.code === 'too_large') return err.code;
  if (err instanceof Anthropic.AuthenticationError) return 'ai_not_configured';
  if (err instanceof Anthropic.RateLimitError) return 'ai_busy';
  if (err instanceof Anthropic.BadRequestError) return 'ai_bad_request';
  if (err instanceof Anthropic.APIConnectionError) return 'ai_unreachable';
  if (err instanceof Anthropic.APIError) return 'ai_error';
  if (err instanceof Anthropic.AnthropicError) return 'ai_not_configured'; // e.g. no API key set
  return 'ai_error';
}
