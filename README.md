# GL App (LR27 pilot)

A standalone project, separate from Work Planning and the Farm Planner.

An offline-first mobile web app (PWA) for Group Leaders, for smartphones and tablets. Built from
*GL App: Build Specification v0.1* (9 December 2026). Kiswahili by default, English on one tap.
Every external system runs on **mock adapters**. The app starts from the **pilot dataset**
(`fixtures/pilot/`): 40 real Mount Kenya and Coast groups from Odoo, with their real loan products,
enrollment dates, delivery status and repayment. Group names are real; **every farmer and Group
Leader name and phone number is replaced with a code**. Advice, yield factors and seed rates (used to estimate acres from seed bought) are still placeholders.
Trainings: the seven original crops are placeholders; **potato, managu, kale and cabbage are curated drafts** from
public sources (KALRO, SHEP, CIP and others), with drawn pictures, a quiz with explanations, season nudges and a
Guru score. They need agronomy and Kiswahili review before GLs use them (DECISIONS 9a-9c).

Defaults for every TO CONFIRM item are in [`DECISIONS.md`](DECISIONS.md).

## Run it

Needs Node 20 or later. Run `npm install` once (the only dependency is the Anthropic SDK, used server side by the Msaidizi AI helper).

**With the mock server** (API over HTTP, health endpoint, state kept in `data/state.json`):

```bash
ADMIN_KEY=choose-a-local-key node server.js
```

Open http://localhost:8080. On a phone on the same Wi-Fi, open `http://<your-computer-ip>:8080`.
Note: voice input, the camera, GPS and the service worker need HTTPS or `localhost`; on a phone over plain
HTTP the app still works but falls back to typing.

**Static, no server** (the mock backend runs inside the browser, saved in localStorage): serve the folder
with any static server, for example `python3 -m http.server 8080`, or deploy the repo to Vercel (static, no build
step; `vercel.json` is included). The app detects that there is no `/api` and switches to in-browser mocks.

### Msaidizi AI helper (Claude with web search)

When a GL asks Msaidizi a question, with or without a photo, the app sends it to Claude, which looks at the
photo, searches trusted farming sources on the web and replies in Kiswahili and English with sources. The
answer is labelled "AI advice, not approved" and the GL is told to check with the TA. Details and defaults:
DECISIONS.md section 4.

- **On Vercel:** add `ANTHROPIC_API_KEY` under Project, Settings, Environment Variables, then redeploy. The
  function is `api/advice.js`. Turn on Deployment Protection, because in static mode the endpoint cannot check
  the GL's login, and set a spend limit on the key in the Claude Console.
- **With the mock server:** `ANTHROPIC_API_KEY=... ADMIN_KEY=... node server.js`. Without the key it uses the
  placeholder fixtures.
- **Static server (python):** there is no `api/advice`, so Msaidizi answers "no answer" and offers Send to TA.
- Set `ADVICE_SOURCE` to `"mock"` in `config/app-config.json` to go back to the placeholder fixtures, or turn
  off `ai_advice_enabled` to hide Msaidizi.

### Try it (pilot dataset)

Each of the 40 groups has a made-up Group Leader login: phone `07000000NN`, where NN is the group
number below, PIN `1234`, activation code `111111` (first login on a device).

| NN | Region | Groups |
|---|---|---|
| 01–20 | Mount Kenya | e.g. 01 325015_KATHAMBALANI GROUP (MK B 2026 SR), 02 G3 2027 (chilli), 12 Kimuri Kiangatia Group (part delivered), 16 Muchicha (all delivered) |
| 21–40 | Coast | e.g. 21 Dida Nyuki, 29 Manda Farmers, 40 UPENDO GROUP MISSIONS OF HOPE |

**Internal demo login:** phone `0700000000`, PIN `1234`, code `111111`. It opens a de-identified copy of the
best-filled Odoo group (Githaraini Group, 22 members) with expected yield worked out from seed bought.
For internal demos only (DECISIONS.md 8b).

The full list is in `fixtures/pilot/register.json`. Codes are one-time. Issue a new one with
`node admin.js issue-code gl-p01` or on the demo controls page.

The original fictional fixtures (`fixtures/*.json`, logins 0700000001 / 1234 / 111111 and so on) are kept for
the tests; set `"DATASET": "fictional"` in `config/app-config.json` to run the app on them.

### Rebuilding the pilot dataset from Odoo

`node scripts/build-pilot-dataset.mjs <orders.json> <lines.json> <groups_meta.json>` rebuilds
`fixtures/pilot/` from Odoo exports (the script header lists the fields). The exports hold real names
and phone numbers: **keep them outside this repo** and delete them after the build. Only the
de-identified output is committed.

**Demo controls** (link under the login form, or `#/demo`) stand in for the admin tool and the TA side:
simulate no network, unlock or reset PINs, deactivate a GL (their phone wipes on its next sync), switch
feature flags (turn on `ai_advice_enabled` to see Msaidizi), reply to reports as the TA, add a priority, read
the MEL completion measure and download the MEL export. With `server.js` it asks for the `ADMIN_KEY`.

## Admin CLI

```bash
ADMIN_KEY=choose-a-local-key node admin.js list
```

Commands: `list`, `register`, `deactivate`, `reactivate`, `unlock`, `reset-pin`, `issue-code`, `flag`,
`flags`, `audit`, `mel`, `export`. Run `node admin.js` for help.

## Tests

```bash
npm test
```

Runs the acceptance tests with Node's built-in runner (`test/*.test.js`): auth and lockout, API-layer
scoping, sync and idempotency, priorities and completions, reports and replies, the advice flag and the
"no approved answer" path, yield, training, i18n parity, log redaction, and contract tests for every
section 7 interface. CI runs them on every push (`.github/workflows/test.yml`).

Browser smoke test on a phone and a tablet viewport (needs Playwright, not a dependency of this project):

```bash
node e2e/smoke.mjs http://localhost:8080/
```

## What is where

| Path | What |
|---|---|
| `index.html`, `styles.css`, `sw.js`, `manifest.webmanifest` | App shell, Tupande styling, offline cache, install |
| `src/app.js` | Boot, mode detection, router, sync wiring, inactivity lock |
| `src/ui/screens/` | Login, lock, consent, Welcome and priorities, Group members, Yield, Ask Msaidizi, Trainings, Reports, Settings, Demo controls |
| `src/core/` | Pure logic shared by browser and tests: crypto, session, encrypted store, sync queue, rules, measure, yield, training, i18n, logging |
| `src/services/interfaces.js` | The section 7 interfaces (contracts) |
| `src/services/mocks.js` | Mock adapters for WorkplanService, GroupDataService, TaQueueService, LearningService, AdviceService, GlRegistry |
| `src/services/speech.js` | SpeechService (browser and mock) and the optional audio keeper |
| `src/services/backend.js` | The app's backend on mocks: auth, scoping, event intake, audit, MEL |
| `src/services/advice-http.js` | Browser AdviceService that calls `api/advice` |
| `lib/claude-advice.js` | Msaidizi AI helper: the Claude call (photo, web search), prompt, reply parsing, sources |
| `api/advice.js` | Vercel function `POST /api/advice` (holds the API key) |
| `config/` | Every tunable default and rule (flags, status rules, evidence per task type, yield factors, seed rates) |
| `fixtures/pilot/` | Pilot dataset from Odoo (de-identified): register, members with loans, weekly plans |
| `fixtures/` | Fictional register, members and weekly plans (used by the tests); placeholder content and advice |
| `scripts/build-pilot-dataset.mjs` | Builds `fixtures/pilot/` from Odoo exports |
| `i18n/` | `sw.json` and `en.json` |

## Replacing a mock with a real system

Write an adapter with the same methods as the mock (see `src/services/interfaces.js`), add it to
`ADAPTERS` in `test/contracts.test.js` so it runs the same contract tests, and pass it to `Backend` through
`opts.adapters`. Keep `WorkplanService` thin: the workplanning engine owner and API are not confirmed.

## Recovery steps (NFR8)

- **GL forgot PIN or is locked out:** `node admin.js unlock <glId>` or `reset-pin <glId> <newPin>`.
- **New or replaced phone:** `node admin.js issue-code <glId>`; the GL signs in with phone, PIN and code.
- **Lost or stolen phone:** `node admin.js deactivate <glId>`. The phone loses access and wipes local data at its
  next sync. Then `reactivate` to issue a code for the new phone. Unsent items on the lost phone are lost.
- **Items stuck as rejected:** Settings shows them with the reason; they can be cleared there.
- **Server state:** `data/state.json` is written atomically. Stop the server and delete it to start from fixtures.
- **Health:** `GET /api/health` returns `{"ok":true,"data":{"status":"ok"}}`. Logs are JSON lines on stdout with
  PINs, tokens, codes, names, phone numbers and free text redacted.

## Not built (by scope or because it is undecided)

Repayment and enrolment modules, the TA workplanning tool, procurement, incentives, basic-phone fallback,
practice effects on yield (AC-Y7), TLS and production hosting, real speech-to-text provider evaluation.
