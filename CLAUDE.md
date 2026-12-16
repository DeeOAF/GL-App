# GL App (LR27 pilot)

Offline-first PWA for Group Leaders. Source of truth: the build spec (requirement IDs FR1 to FR9, NFR1 to NFR8;
cite them in commits and tests). Defaults for TO CONFIRM items: DECISIONS.md. How to run: README.md.

## Rules that must hold
- No build step. ES modules served as files. `npm test` = `node --test test/*.test.js`. The only dependency is `@anthropic-ai/sdk`, used server side only (`lib/`, `api/`, `server.js`); browser code under src/ never imports it.
- Content is fictional or placeholder: never invent agronomy, test questions, advice or yield factors. Exception: the curated draft crops (potato, nightshade, kale, cabbage) in `scripts/curated-crops.mjs`, taken from cited public sources, marked draft, pending agronomy review (DECISIONS 9a). Change them there and rebuild with `node scripts/build-content.mjs`; every lesson keeps its sources.
- Real data only through `scripts/build-pilot-dataset.mjs`: group names, loan, delivery and repayment figures may be real; farmer and GL names, phone numbers and Odoo ids must never be committed. Raw Odoo exports stay outside the repo.
- Every user-visible string goes through `app.t()` with keys in both `i18n/sw.json` and `i18n/en.json` (test/i18n.test.js enforces parity and that keys used in src/ui exist). Kiswahili is the default.
- Anything TO CONFIRM is a named constant in `config/app-config.json`, a flag in `config/flags.json`, or a config file, and is listed in DECISIONS.md.
- External systems only through the section 7 interfaces (`src/services/interfaces.js`); mocks in `src/services/mocks.js`; contract tests in `test/contracts.test.js`.
- Scoping is enforced in `src/services/backend.js` (API layer), never only in the UI. Every GL op resolves the GL from the session token.
- GL actions are events in the outbox (`app.enqueue(type, payload)`), each with an idempotency key; the server dedupes by `${glId}:${key}`. Event types are handled in `Backend.processEvent`.
- Never log PINs, tokens, codes, names, phone numbers or free text: use `createLogger` (redacts by field name) and log ids only.
- Local data is AES-GCM encrypted (`SecureStore`); the device key is wrapped by the PIN. Deactivation wipes.
- Advice: approved content with its version, or (ADVICE_SOURCE "ai") the Claude AI helper, always labelled "not approved" with sources and a check-with-your-TA line. No answer, AI unsure or low confidence means only "Send to TA". The API key (`ANTHROPIC_API_KEY`) lives only in server env; never send GPS, names or phones to the AI. See DECISIONS section 4.
- Voice transcripts go into editable fields and are never auto-sent; voice must never block a task.
- Look and feel: follow the tupande-design skill (Georama + Source Sans 3, 48px targets) with this app's clean system: every screen opens with `page()`/`pageHead()` (green band), then white surfaces on the canvas. No borders, rules or divider lines; show state with fills. Illustrations are drawn in code in `src/ui/art.js`.
- When adding a file under src/, add it to SHELL in `sw.js` (test/shell.test.js checks this).
