# GL App: decisions and defaults

Every **TO CONFIRM** item from the build spec, what was built as the default, and where it lives.
Change a default by editing the named constant or file. Nothing here is final until the owner signs it off.

## 1. Platform and tech stack (Needs owner decision)

The owner asked for "a mobile responsive (tablet and smartphone) application". Two options were weighed:

| | A. Offline-first PWA, no framework (built) | B. Native Android (Kotlin or React Native/Expo) |
|---|---|---|
| Install | Open a link, "Add to home screen". No Play Store, no MDM needed | Play Store or sideloaded APK; needs device management for updates |
| Runs on | Any Android phone or tablet with Chrome; iPad/iPhone too | Android only (RN could add iOS) |
| Offline | Service worker shell + IndexedDB + own sync queue (all built) | SQLite + WorkManager background sync: stronger in the background |
| Background sync | Only while the app is open (or Chrome's Background Sync where available) | True background sync while closed |
| Voice | Web Speech API: works in Chrome on Android, needs network, Kiswahili quality varies | Same cloud engines, or an on-device model, through the same `SpeechService` interface |
| Data use | App files about 250 KB, cached once | APK 5 to 20 MB per install and update |
| Build and change | No build step, no dependencies, same stack as the Farm Planner and Work Planning prototypes | Build toolchain, signing, store review |
| Encrypted storage | WebCrypto AES-GCM, key wrapped by the PIN (built) | Android Keystore: stronger, hardware-backed |

**Built: option A.** It meets the request for phones and tablets, works on a low-end Android profile, and
keeps everything in plain files that can be read and changed. It is a standalone project, separate from Work Planning and the Farm Planner. All logic sits behind the section 7
interfaces and in `src/core/`, so moving to option B later means rewriting the screens, not the logic.
**Revisit** if the device survey (due 31 December) shows phones without a current Chrome, or if
background sync while the app is closed turns out to matter.

## 2. Target device
Default: Android smartphone, low-end profile (360 × 760 viewport tested), plus tablets (820 × 1180 tested;
side rail from 1024 px). Touch targets at least 48 px. No feature needs high-end hardware.
Survey results due 31 December. Basic-phone (USSD/SMS) fallback is **not built**.

## 3. PIN, lockout, session, activation (AC1.3, AC1.5, AC1.8)
| Constant (`config/app-config.json`) | Default | Notes |
|---|---|---|
| `MAX_PIN_ATTEMPTS` | 5 | Server counts per phone number, for registered and unregistered numbers alike, so locking does not reveal who is registered. The offline PIN prompt also locks after 5 and then wipes local data and requires an online login |
| `SESSION_TIMEOUT_MINUTES` | 15 | App-level inactivity timeout, then PIN prompt. Chosen over relying on the device lock |
| `SERVER_TOKEN_TTL_HOURS` | 168 | Token refreshed silently whenever the GL unlocks while online |
| `ACTIVATION_MECHANISM` | `one_time_code` | 6-digit code issued by admin (CLI `issue-code`, or demo controls). Activation needs phone + PIN + code |
| `PIN_HASH_ITERATIONS` | 100000 | PBKDF2-SHA256, salted |
| `LOCAL_KEY_ITERATIONS` | 60000 | PIN-derived key that wraps the device data key (lower for low-end phones) |
Reset owner: admin resets PINs and unlocks. **To confirm**: whether TAs may also reset.

## 4. AI recommendation options (FR7)
Default: both **Send to TA for review** and **Proceed and share with the farmer** are offered when there is an
approved answer; every case is stored and visible to the TA either way. With no approved answer or confidence
below `ADVICE_MIN_CONFIDENCE` (0.75, placeholder), only "Send to TA" is offered, and the server refuses
"share" for such a case. Flag `ai_advice_enabled` is **off**. The accuracy gate is operational, not code.
"Share with the farmer" opens an SMS draft to the farmer if one was chosen; it never sends by itself.

**Msaidizi AI helper (added 16 Dec 2026 at the product owner's request).** With `ADVICE_SOURCE: "ai"` the
advice comes from Claude rather than the placeholder fixtures: the GL's photo, crop, area and note go to
Claude, which searches the web (preferring KALRO, CABI PlantwisePlus, FAO, KEPHIS, PCPB, CIMMYT, ICIPE and
extension pages) and replies with a diagnosis and up to 5 steps in Kiswahili and English, a confidence and
its sources. This changes the spec's defaults in two places, on purpose:
- Flag `ai_advice_enabled` is now **on** (AC7.1 said off). Turn it off from the admin CLI or demo controls.
- The advice is **not approved content**. The card says "AI advice from the web, not approved", shows how sure
  the AI is and the sources, and tells the GL to check with the TA before a farmer buys or sprays anything.
  The prompt forbids doses and unregistered products. Every answer is still stored as a TA case.
The rest of section 4 still holds: below `ADVICE_MIN_CONFIDENCE`, when the AI is unsure (unclear or non-crop
photo), refuses, or fails, the GL sees "no answer" with a short reason and only "Send to TA".

| Setting | Default | Where |
|---|---|---|
| `ADVICE_SOURCE` | `"ai"`; `"mock"` goes back to the placeholder fixtures | `config/app-config.json` |
| Model | `claude-opus-5-5`, medium effort, up to 5 web searches per question; override with env `ADVICE_MODEL` | `lib/claude-advice.js` |
| Refusal fallback | on: if a safety check declines, the API retries on a fallback model in the same call | `lib/claude-advice.js` |
| API key | env `ANTHROPIC_API_KEY`, server side only (Vercel function `api/advice.js`, or `server.js`) | Vercel project settings |
| Data sent to Anthropic | photo, crop, place name, note, app language. **GPS coordinates are removed first**; no farmer or GL names or phones | `buildUserContent()` |
| Rate limit | 20 questions per 10 minutes per IP address, per function instance (best effort); env `ADVICE_MAX_PER_10MIN` | `api/advice.js` |
| Who can call it | In static/Vercel mode the backend runs in the browser, so `api/advice` **cannot check the GL's login**. Keep the deployment behind Vercel Deployment Protection and set a monthly spend limit on the Anthropic key. In `server.js` mode it goes through the logged-in `advice.get` op | |

**To confirm:** Agronomy/Technology sign-off on using web-sourced AI advice with GLs; whether photos may be sent
to Anthropic under the farmer consent wording (today: covered by the "photos" consent only); whether to restrict
answers to the One Acre Fund crop guides once they exist.

## 5. Evidence to mark a task done (AC8.4)
`config/task-types.json`, per task type: `none | photo | note | photo_or_note`. Default `none`. The fixture
sets `demo_plot_photo: photo` and `training_session: photo_or_note` to show the rule working.
Evidence only gates `done`; `partly_done` and `not_done` never need it. Checked on the phone and the server.

## 6. Priorities shown per week (AC2.5)
`PRIORITIES_PER_WEEK: null` shows all returned.

## 7. Logging calls and SMS (AC4.4)
Flag `log_contact_attempts: true`. Logs member, kind (`call`/`sms`) and time only. No content, no recording,
no call duration (the app cannot see whether the call connected).

## 8. Yield estimate (AC-Y1..Y7)
- Factors: `config/yield-factors.json`, **fictional**, labelled in the file and on screen. Lookup order:
  region + variety, region default, variety, crop default. Range width `rangePct` per crop.
- Units per crop in the same file (`bag_90kg`, `kg`, `kg_dried`).
- Chilli: `harvests: 3`, `harvestShares: [0.4, 0.35, 0.25]` (fictional split).
- Who records actuals: `YIELD_ACTUALS_RECORDED_BY: gl`; the TA can correct (`ta.correctYield`); both kept.
- Estimates are stored as snapshots when the GL saves inputs, for later accuracy analysis.
- Indicators due 18 December. AC-Y7 (practice effects) not built, as specified.

### 8a. Expected yield per group member, acres estimated from seed (TO CONFIRM)
- Odoo has no acreage field. Planted acres are **estimated from the seed each farmer bought** in Odoo:
  pack size in the product name (e.g. "2 KG Bag", "20 GM Unit") × quantity = `seedKg` per crop, then
  `acres = seedKg ÷ seed rate`. Example: 4 kg of maize seed ÷ 10 kg/acre ≈ 0.4 acre.
- Seed rates: `config/seed-rates.json`, **placeholders, TO CONFIRM with agronomy** (maize 10, beans 30,
  soyabean 25, groundnuts 40, sunflower 3, chia 1, chilli 0.1, potato 800, cabbage / kale / managu 0.1 kg per acre).
  Estimates are capped at `maxAcres` (10) to stop a bulk purchase giving an absurd figure.
- Acres used, in order: the GL's correction, recorded acres (none in Odoo today), the seed estimate.
  The screen always says where the acres came from ("~0.4 ekari (kutoka mbegu)").
- Expected yield = acres × the yield factor (section 8, still **fictional**). It shows on each member
  card, in the member detail (with range) and in the Yield screen ranking.
- Crops with no yield factor (potato, cabbage, kale, managu) show "no yield factor yet"; no factor is invented.

### 8b. Internal demo login (internal use only)
- Phone `0700000000`, PIN `1234`, activation code `111111`. GL "Demo ya ndani", group `grp-demo`.
- It is a copy of one real pilot group from the Odoo connector, chosen automatically by the dataset
  builder as the best-filled one (most members with seed records): currently **Githaraini Group** (22 members,
  maize, seed and delivery data). Same de-identification as the pilot: group name kept, farmers are
  "Mkulima NN" with made-up phone numbers, ids `m-dNNN`, no Odoo ids.
- It is a separate group so the 40 pilot GL logins are unaffected and demo activity doesn't touch them.
- Pilot data re-pulled from Odoo on 16 Dec 2026 (617 orders, 1,400 order lines) to add seed quantities.

## 9. Tests and unlocks (AC9.3, AC9.4)
`TEST_PASS_MARK: 0.7`, `TEST_MAX_ATTEMPTS: null` (unlimited), every attempt recorded.
`unlock_rules: {}` means no gating. Example to gate Msaidizi: `{"msaidizi": {"requiresPassed": ["maize"]}}`.

### 9a. Curated trainings: potato, managu, kale, cabbage (DRAFT, needs agronomy review)
The product owner asked (16 Dec 2026) for trainings on potatoes and vegetables (managu, kales, cabbage), curated
from public sources for an African farmer. This overrides the spec's "no invented agronomy" rule **for these four
crops only**, on these terms:
- Every lesson is a **draft** (`status: "draft"` in `fixtures/content.json`), shown with a "Rasimu / Draft" note and
  its sources. Source list: KALRO (navcdp.kalro.org), MoALF/JICA SHEP PLUS crop materials, CIP, WorldVeg, Infonet
  Biovision, icipe, FiBL, ECHO, NHB and Kenyan farming press. Figures (spacing, days to harvest, storage) were taken
  from those sources' published summaries; they could not be checked against every full document from this build.
- **Before GLs use them**: an agronomist checks every number and test answer, and a native speaker checks the Kiswahili.
- Source of truth for the text: `scripts/curated-crops.mjs`; `node scripts/build-content.mjs` merges it into
  `fixtures/content.json` (content version `content-0.2`). The 7 placeholder crops are unchanged.
- Pictures are drawn in code (`src/ui/art.js`): flat shapes in the brand palette, no copied photos, all offline.
- Each crop has 4 to 6 lessons and a 6-question test with an explanation per answer; the result screen shows the score
  and every answer with the right one and why.

### 9b. Season nudges
- Phases (`land_prep`, `planting`, `growing`, `harvest`) per region come from `config/season-calendar.json`.
  **Placeholder dates** from Kenya's long and short rains; TO CONFIRM with agronomy per region (and ideally per crop).
- The nudge picks the group's most-grown crop (from the member list) that has a lesson for the current phase, an
  unread lesson first. It shows on Home (only while unread) and on Trainings, with a dot on the Trainings tab.
- Phone notifications are **off by default**; the GL turns them on in Settings. At most one per phase and lesson.
  Text is fixed (crop and lesson title), no personal data.
- Demo controls can pin a phase to show each nudge (`demoSeasonPhase`, device only).

### 9c. Guru score
- Points per crop = best test score on that crop (0-100); Guru score = the sum. Levels: starter 0, learner 100,
  skilled 250, guru 450 (`GURU_LEVELS` in `src/core/guru.js`; TO CONFIRM).
- Shown: own score and level, rank in the territory (the group's region) and in the country, top 5 in each (plus the
  GL's own row), and the average per territory and for the country.
- **Privacy**: other GLs appear only as "Kiongozi NN" (position in the register); no names, ids or phones leave the
  server (`learn.leaderboard`, tested). Whether GLs may see each other's scores at all, even pseudonymously, is
  **TO CONFIRM** with the programme and consent owners.
- With demo controls on, GLs with no results get a stable **sample** score, labelled as sample on screen. Off in a real
  deployment because demo controls are off there.

## 10. Photo approval (AC9.6)
Stored and visible to the TA with status `submitted`. No approval workflow. Not counted as verified activity
until confirmed.

## 11. Hosting, data feeds, support
Mock only. `server.js` is a local mock (no TLS). The static build is served by Vercel from this repo's root and then
runs the mock backend inside the browser. **No production deploy until written Technology sign-off.**

## Other defaults introduced while building

| Item | Default | Where |
|---|---|---|
| Partly-done credit in the completion measure | 0.5 | `PARTLY_DONE_CREDIT` |
| Completion target shown to MEL | 70% | `COMPLETION_TARGET` |
| Photo compression | 1600 px long edge, JPEG 0.7 | `PHOTO_MAX_EDGE_PX`, `PHOTO_JPEG_QUALITY` |
| Kept voice audio (AC5.4) | kept, Opus at 16 kbps, max 60 s and 600 KB | `keep_voice_audio`, `AUDIO_MAX_SECONDS`, `AUDIO_MAX_BYTES` |
| Read Msaidizi replies aloud (AC5.6) | off | flag `msaidizi_read_aloud` |
| Visits per season | 3 | `VISITS_PER_SEASON` |
| Season progress used by status rules | 0.67 (fixed placeholder) | `seasonProgress()` in `src/app.js`; could later use `config/season-calendar.json` |
| Member status rules (AC4.5) | placeholder: needs a visit if no visit in 30 days or repaid < 30%; watch if behind on visits or repaid < 60% | `config/status-rules.json` |
| Sync retry | 2 s base, doubling, max 5 min, with jitter; periodic sync every 2 min while open | `SYNC_RETRY_*`, `SYNC_INTERVAL_MS` |
| Delta sync | each section is sent only if changed since the last pull (same-millisecond changes are resent rather than missed) | `sync.pull` in `src/services/backend.js` |
| Consent | required before any farmer data is stored; photos on by default, location off by default; can be changed in Settings | consent screen |
| Report photos | up to 3 per report | `reports.js` |
| Kiswahili copy | written for this build; **needs review by a native speaker** before GLs see it | `i18n/sw.json` |
| Starting data | Pilot dataset from Odoo, pulled 11 Dec 2026: 20 Mount Kenya and 20 Coast groups with enrollments since 1 Oct 2026 (sales orders, not cancelled), chosen to cover each loan product and delivery status. Group names real; farmer and GL names and phones replaced by codes; Odoo ids dropped. Groups with no group link (2,824 orders) and Kenyan farmers linked to Rwandan-named groups were left out | `DATASET`, `fixtures/pilot/`, `scripts/build-pilot-dataset.mjs` |
| Pilot loan figures | Loan value = sum of the farmer's order totals; repaid = Odoo `loan_amount_repaid` on the order (not checked against `ce.loan.repayment`); delivery = delivered if all orders delivered, partial if some, else pending | `scripts/build-pilot-dataset.mjs` |
| Pilot crops and acres | Crop and seed variety from the order lines (maize, beans, chilli…); farmers who bought only fertilizer or equipment have no crop. **Acres are not in Odoo and are left blank**, so the yield screen asks the GL to enter them. Visits are 0 because none are recorded yet, so with the placeholder status rules almost every farmer shows "needs a visit" | `fixtures/pilot/members.json` |
| Pilot GL logins | Made up: phone 07000000NN, PIN 1234, code 111111 for every group. Real GL phone numbers must come from the GL registry, not this file | `fixtures/pilot/register.json` |
| Pilot weekly plans | Generated per group: a group meeting, a repayment reminder for the 5 farmers with the lowest share repaid, and a farm visit for up to 5 farmers whose inputs were delivered | `scripts/build-pilot-dataset.mjs` |
| Prototype layout | `docs/prototype/` was not provided, so screens follow section 5 of the spec and the Tupande brand skill. **Please share the November prototype** so the layout can be matched | |
| Admin interface | CLI (`admin.js`) against `server.js`, plus a demo-controls page that also stands in for the TA side | `admin.js`, `#/demo` |
| Demo controls | on (`demo_controls: true`); turn off before any GL uses the app | `config/flags.json` |
| Look and feel | one system on every screen: green header band, warm canvas, white surfaces, no rules, borders or divider lines; state is shown by fill colour, not outlines; one toast at a time | `styles.css`, `page()`/`pageHead()` in `src/ui/components.js` |
