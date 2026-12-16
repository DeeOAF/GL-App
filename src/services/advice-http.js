// Browser side of the Msaidizi AI helper (static/Vercel mode). Sends the question to our own
// endpoint (api/advice), which holds the API key and calls Claude. Never talks to Anthropic directly.
// Any failure becomes a "no answer" result, so the screen offers Send to TA instead of guessing.
export class HttpAdviceService {
  constructor({ url = 'api/advice', timeoutMs = 120000, lang = () => 'sw', fetchFn = (...a) => globalThis.fetch(...a) } = {}) {
    Object.assign(this, { url, timeoutMs, lang, fetchFn });
  }
  async getAdvice({ crop, area, photo, note }) {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), this.timeoutMs);
    try {
      const r = await this.fetchFn(this.url, {
        method: 'POST', signal: ctl.signal, cache: 'no-store',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ crop, area, photo, note, lang: this.lang() }),
      });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j?.ok) return { status: 'no_answer', kind: 'ai', reason: j?.error || (r.status === 404 ? 'ai_unreachable' : 'ai_error'), contentVersion: 'ai' };
      return j.data;
    } catch {
      return { status: 'no_answer', kind: 'ai', reason: 'ai_unreachable', contentVersion: 'ai' };
    } finally { clearTimeout(t); }
  }
}
