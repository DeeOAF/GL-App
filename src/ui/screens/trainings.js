// Trainings (FR9): progress ring, season nudge, crops (region first), guru score, season guide from
// content data, visual lessons (offline once downloaded), tests with score and review, photo evidence.
import { h, icon } from '../dom.js';
import { ring, field, select, voiceField, photoPicker, getGps, toast, emptyState, page, progressBar, nudgeCard } from '../components.js';
import { cropArt, scene, spacingDiagram, timelineDiagram } from '../art.js';
import { stagePhase } from '../../core/season.js';
import { scoreTest, canRetake, progress } from '../../core/training.js';

const lessonsDone = async (app) => (await app.store.get('learn:done', {})) || {};
const cropPackage = (app, id) => app.store.get(`content:${id}`);

async function ensureCrop(app, cropId) {
  let c = await cropPackage(app, cropId);
  if (!c && app.online()) {
    try { c = (await app.api.call('content.crop', { cropId })).data; await app.store.set(`content:${cropId}`, c); } catch {}
  }
  return c;
}

export async function trainingsScreen(app) {
  const cat = app.cache.catalog;
  if (!cat) return page({ cls: 'trainings', kicker: app.t('trainings.progress'), title: app.t('trainings.title') }, emptyState(app.t('trainings.none_yet')));
  const done = await lessonsDone(app);
  const allTests = myTests(app);
  const share = progress(cat, done);
  const downloaded = new Set();
  for (const c of cat.crops) if (await cropPackage(app, c.id)) downloaded.add(c.id);
  const cropCard = (c) => {
    const ids = c.stages.flatMap(s => s.lessons.map(l => l.id));
    const n = ids.filter(id => done[id]).length;
    const best = bestPct(allTests, c.id);
    return h('li', {}, h('a', { class: 'crop-card', href: `#/trainings/${c.id}` },
      artBox(c),
      h('span', { class: 'cc-main' },
        h('b', {}, app.pick(c.name), c.status === 'draft' ? h('span', { class: 'new-tag' }, app.t('trainings.new')) : null),
        h('small', { class: 'muted num' }, app.t('trainings.lessons_n', { n, of: ids.length }))),
      h('span', { class: 'cc-side' },
        best != null ? h('span', { class: `chip ${best >= app.cfg.TEST_PASS_MARK * 100 ? 'st-on_track' : 'st-watch'}` }, `${best}%`) : null,
        downloaded.has(c.id) ? h('small', { class: 'muted' }, icon('download', 'ic sm'), app.t('trainings.offline_ok')) : null)));
  };
  const mine = cat.crops.filter(c => c.inRegion), others = cat.crops.filter(c => !c.inRegion);
  const photos = [...(app.cache.photos || []), ...(app.cache.outbox || []).filter(e => e.type === 'training_photo' && !e.failed).map(e => ({ ...e.payload, status: 'saved' }))];
  const guru = await guruCard(app);
  return h('div', { class: 'trainings' },
    h('section', { class: 'band' }, h('div', { class: 'wrap band-row' },
      ring(share, `${Math.round(share * 100)}%`, app.t('trainings.progress')),
      h('div', {}, h('span', { class: 'kicker' }, app.t('trainings.progress')), h('h1', {}, app.t('trainings.title')),
        h('p', {}, app.t('trainings.tests_passed', { n: new Set(allTests.filter(t => t.passed).map(t => t.crop)).size }))))),
    h('div', { class: 'wrap' },
      app.cache.nudge ? nudgeCard(app, app.cache.nudge, 'lifted') : null,
      h('div', { class: 'train-grid' },
        h('div', {},
          h('section', { class: 'sec' }, h('h2', {}, app.t('trainings.your_crops')), h('ul', { class: 'crop-list' }, mine.map(cropCard))),
          others.length ? h('section', { class: 'sec' }, h('h2', {}, app.t('trainings.other_crops')), h('ul', { class: 'crop-list' }, others.map(cropCard))) : null),
        h('div', {},
          guru,
          h('section', { class: 'sec pad-b' },
            h('div', { class: 'sh' }, h('h2', {}, app.t('tphoto.title'))),
            h('p', {}, app.t('tphoto.intro')),
            h('a', { class: 'btn btn-yellow', href: '#/trainings/photo' }, icon('camera'), app.t('tphoto.add')),
            photos.length ? h('ul', { class: 'photo-list' }, photos.slice().reverse().map(p => h('li', {},
              h('b', {}, `${app.t(`crop.${p.crop}`)} · ${app.t(`tphoto.loc.${p.locationType}`)}`),
              h('small', { class: 'muted' }, `${app.i18n.date(p.date || p.at)} · ${app.t(`tphoto.status.${p.status}`)}`)))) : null)))));
}

const myTests = (app) => [...(app.cache.tests || []), ...(app.cache.outbox || []).filter(e => e.type === 'test_result').map(e => e.payload)];
function bestPct(tests, crop) {
  const xs = tests.filter(t => t.crop === crop && t.total).map(t => Math.round((t.score / t.total) * 100));
  return xs.length ? Math.max(...xs) : null;
}
function artBox(c, cls = 'cc-art') {
  const el = h('span', { class: cls, 'aria-hidden': 'true' });
  el.innerHTML = cropArt(c.art || c.id, '');
  return el;
}
function svgBox(tag, cls, markup, ...after) {
  const el = h(tag, { class: cls });
  el.innerHTML = markup;
  el.append(...after.filter(Boolean));
  return el;
}

/** Guru score: own points and level, rank in the territory and the country, territory averages. */
async function guruCard(app) {
  let g = null;
  if (app.online()) { try { g = (await app.api.call('learn.leaderboard')).data; await app.store.set('cache:guru', g); } catch {} }
  g ??= await app.store.get('cache:guru');
  if (!g) return null;
  const who = (r) => (r.me ? app.t('guru.you') : app.t('guru.gl_n', { n: r.label }));
  const board = (rows) => h('ol', { class: 'board' }, rows.map(r => h('li', { class: r.me ? 'me' : '' },
    h('span', { class: 'pos num' }, String(r.pos)), h('span', { class: 'who' }, who(r)), h('span', { class: 'pts num' }, String(r.points)))));
  const top = Math.max(1, ...g.regions.map(r => r.average));
  return h('section', { class: 'sec guru', 'aria-labelledby': 'guru-h' },
    h('div', { class: 'guru-top' },
      h('span', { class: 'guru-badge num' }, String(g.me.points)),
      h('div', {}, h('span', { class: 'kicker' }, app.t('guru.title')), h('b', { id: 'guru-h' }, app.t(`guru.level.${g.me.level}`)),
        h('small', { class: 'muted' }, app.t(g.me.points ? 'guru.how' : 'guru.start', { max: g.maxPoints })))),
    h('div', { class: 'guru-ranks' },
      h('div', {}, h('b', { class: 'num' }, g.me.regionRank ? `#${g.me.regionRank}` : '-'), h('small', {}, app.t('guru.in_territory', { n: g.me.regionSize, region: g.region || '' }))),
      h('div', {}, h('b', { class: 'num' }, g.me.countryRank ? `#${g.me.countryRank}` : '-'), h('small', {}, app.t('guru.in_country', { n: g.me.countrySize })))),
    h('h3', {}, app.t('guru.territory_top', { region: g.region || '' })), board(g.territory),
    h('h3', {}, app.t('guru.country_top')), board(g.country),
    h('h3', {}, app.t('guru.areas')),
    h('div', { class: 'areas' },
      g.regions.map(r => h('div', { class: `area-row${r.me ? ' me' : ''}` }, h('span', {}, r.region), progressBar(r.average / top, r.region), h('b', { class: 'num' }, String(r.average)))),
      h('div', { class: 'area-row' }, h('span', {}, app.t('guru.country_avg')), progressBar(g.countryAverage / top, app.t('guru.country_avg')), h('b', { class: 'num' }, String(g.countryAverage)))),
    g.sample ? h('p', { class: 'hint' }, app.t('guru.sample_note')) : null);
}

export async function cropScreen(app, { crop }) {
  const meta = app.cache.catalog?.crops.find(c => c.id === crop);
  if (!meta) return h('div', { class: 'wrap pad' }, emptyState(app.t('trainings.none_yet')));
  const pkg = await cropPackage(app, crop);
  const done = await lessonsDone(app);
  const attempts = myTests(app).filter(t => t.crop === crop);
  const dl = h('button', { type: 'button', class: 'btn btn-quiet', onClick: async () => {
    if (!app.online()) return toast(app.t('trainings.need_network'), 'warn');
    dl.disabled = true; dl.textContent = app.t('common.wait');
    const c = await ensureCrop(app, crop);
    toast(app.t(c ? 'trainings.downloaded' : 'common.error')); app.rerender();
  } }, icon('download'), app.t('trainings.download'));
  const nowPhase = app.cache.nudge?.phase;
  return h('div', { class: 'crop' },
    h('section', { class: 'band' }, h('div', { class: 'wrap band-row' },
      artBox(meta, 'cc-art'),
      h('div', {},
        h('span', { class: 'kicker' }, app.t('trainings.guide')), h('h1', {}, app.pick(meta.name)),
        h('div', { class: 'row-actions' },
          pkg ? h('span', { class: 'chip light' }, icon('download', 'ic sm'), app.t('trainings.offline_ok')) : dl,
          h('a', { class: 'btn btn-yellow', href: `#/trainings/${crop}/test` }, icon('tick'), attempts.length ? app.t('test.retake') : app.t('test.take')))))),
    h('div', { class: 'wrap' },
      meta.status === 'draft' ? h('p', { class: 'draft-note' }, icon('eye', 'ic sm'), app.t('trainings.draft_note')) : null,
      h('ol', { class: 'guide' }, [...meta.stages].sort((a, b) => a.order - b.order).map(s => h('li', {},
        h('div', { class: 'g-stage' }, h('b', { class: 'num g-n' }, String(s.order)), h('h2', {}, app.pick(s.name)),
          nowPhase && stagePhase(s) === nowPhase ? h('span', { class: 'chip st-watch' }, app.t('trainings.now')) : null),
        h('ul', { class: 'lessons' }, s.lessons.map(l => h('li', {}, h('a', { href: `#/trainings/${crop}/lesson/${l.id}` },
          icon(done[l.id] ? 'tick' : 'book', 'ic sm'), h('span', {}, app.pick(l.title)), h('small', { class: 'muted num' }, app.t('trainings.minutes', { n: l.minutes }))))))))),
      attempts.length ? h('section', { class: 'sec' }, h('h2', {}, app.t('test.history')), h('ul', { class: 'attempts' }, attempts.map((a, i) => h('li', {},
        h('b', { class: 'num' }, `${a.score}/${a.total}`), ' ', h('span', { class: `chip ${a.passed ? 'st-on_track' : 'st-watch'}` }, app.t(a.passed ? 'test.passed' : 'test.not_passed')),
        h('small', { class: 'muted' }, ` ${app.t('test.attempt_n', { n: i + 1 })}`))))) : null,
      h('p', { class: 'hint pad-b' }, app.t('trainings.content_version', { v: pkg?.version || app.cache.catalog.version }))));
}

/** A lesson, visual first: picture, short text, key numbers, a diagram, how-to steps, do/don't, sources. */
export async function lessonScreen(app, { crop, lesson }) {
  const pkg = await ensureCrop(app, crop);
  const all = pkg ? [...pkg.stages].sort((a, b) => a.order - b.order).flatMap(s => s.lessons.map(x => ({ ...x, stage: s }))) : [];
  const idx = all.findIndex(x => x.id === lesson);
  const l = all[idx];
  if (!l) return h('div', { class: 'wrap pad' }, emptyState(app.t('trainings.need_download')));
  await app.store.update('learn:done', {}, d => ({ ...d, [lesson]: new Date().toISOString() }));
  const art = pkg.art || crop;
  const title = app.pick(l.title);
  const prev = all[idx - 1], next = all[idx + 1];
  const unit = (u) => (u ? h('small', {}, typeof u === 'object' ? app.pick(u) : u) : null);
  return page({ cls: 'lesson', kicker: `${app.pick(pkg.name)} · ${app.pick(l.stage.name)}`, title },
    svgBox('figure', 'lesson-hero', scene(art, l.scene || sceneFor(l.stage), title)),
    h('p', { class: 'lesson-body' }, app.pick(l.body)),
    l.facts?.length ? h('div', { class: 'facts' }, l.facts.map(f => h('div', { class: 'fact' }, h('b', { class: 'num' }, f.value, unit(f.unit)), h('span', {}, app.pick(f.label))))) : null,
    l.spacing ? svgBox('figure', 'diagram', spacingDiagram({ ...l.spacing, crop: art }, app.t('lesson.spacing')), h('figcaption', {}, app.t('lesson.spacing_caption', { row: l.spacing.row, plant: l.spacing.plant }))) : null,
    l.timeline ? svgBox('figure', 'diagram', timelineDiagram(l.timeline, app.pick, app.pick(l.timeline.unit) || '', app.t('lesson.timeline')), h('figcaption', {}, app.t('lesson.timeline'))) : null,
    l.steps?.length ? h('section', { class: 'sec' }, h('h2', {}, app.t('lesson.how')),
      h('ol', { class: 'how' }, l.steps.map(st => h('li', {}, h('span', { class: 'disc' }, icon(st.icon || 'leaf')), h('span', {}, app.pick(st.text)))))) : null,
    l.dodont ? h('div', { class: 'dodont' },
      h('div', { class: 'do' }, h('h3', {}, icon('tick'), app.t('lesson.do')), h('ul', {}, l.dodont.do.map(x => h('li', {}, icon('tick', 'ic sm'), h('span', {}, app.pick(x)))))),
      h('div', { class: 'dont' }, h('h3', {}, icon('x'), app.t('lesson.dont')), h('ul', {}, l.dodont.dont.map(x => h('li', {}, icon('x', 'ic sm'), h('span', {}, app.pick(x))))))) : null,
    pkg.status === 'draft' ? h('p', { class: 'draft-note' }, icon('eye', 'ic sm'), app.t('trainings.draft_note')) : null,
    l.sources?.length ? h('details', { class: 'lesson-src' }, h('summary', {}, app.t('lesson.sources', { n: l.sources.length })),
      h('ul', {}, l.sources.map(src => h('li', {}, h('a', { href: src.url, target: '_blank', rel: 'noopener' }, src.title))))) : null,
    h('nav', { class: 'lesson-nav', 'aria-label': app.t('lesson.nav') },
      prev ? h('a', { class: 'btn btn-quiet', href: `#/trainings/${crop}/lesson/${prev.id}` }, icon('back'), app.t('lesson.prev')) : h('a', { class: 'btn btn-quiet', href: `#/trainings/${crop}` }, icon('back'), app.t('trainings.guide')),
      next ? h('a', { class: 'btn btn-green', href: `#/trainings/${crop}/lesson/${next.id}` }, app.t('lesson.next'), icon('arrow'))
        : h('a', { class: 'btn btn-yellow', href: `#/trainings/${crop}/test` }, icon('tick'), app.t('test.take'))));
}

const SCENE_OF_PHASE = { land_prep: 'field', planting: 'plant', growing: 'care', harvest: 'harvest' };
const sceneFor = (stage) => SCENE_OF_PHASE[stagePhase(stage)] || 'plant';

export async function testScreen(app, { crop }) {
  const pkg = await ensureCrop(app, crop);
  if (!pkg) return h('div', { class: 'wrap pad' }, emptyState(app.t('trainings.need_download')));
  const prior = myTests(app).filter(t => t.crop === crop);
  if (!canRetake(prior.length, app.cfg.TEST_MAX_ATTEMPTS)) return h('div', { class: 'wrap pad' }, emptyState(app.t('test.no_more')));
  const answers = {};
  const stageName = (id) => app.pick(pkg.stages.find(s => s.id === id)?.name) || id;
  const form = h('form', { class: 'test card', onSubmit: async (e) => {
    e.preventDefault();
    const r = scoreTest(pkg.test, answers, app.cfg.TEST_PASS_MARK);
    await app.enqueue('test_result', { crop, testId: pkg.test.id, attempt: prior.length + 1, ...r }, 'test.saved');
    await app.loadCache();
    const pct = Math.round(r.pct * 100);
    form.replaceWith(h('div', { class: 'card result' },
      h('div', { class: 'score-ring' },
        ring(r.pct, `${pct}%`, app.t('test.your_score')),
        h('div', {},
          h('span', { class: 'kicker' }, app.t('test.your_score')),
          h('b', { class: 'num score' }, `${r.score}/${r.total}`),
          h('div', {}, h('span', { class: `chip ${r.passed ? 'st-on_track' : 'st-watch'}` }, app.t(r.passed ? 'test.passed' : 'test.not_passed'))))),
      h('p', {}, app.t('test.pass_mark', { pct: Math.round(app.cfg.TEST_PASS_MARK * 100) }), ' ', app.t('guru.points_note', { n: pct })),
      h('h3', {}, app.t('test.review')),
      h('ol', { class: 'review' }, pkg.test.questions.map(q => {
        const right = answers[q.id] === q.answer;
        return h('li', { class: right ? 'right' : 'wrong' }, icon(right ? 'tick' : 'x'),
          h('div', {}, h('b', {}, app.pick(q.text)),
            right ? null : h('small', {}, app.t('test.correct_is', { a: app.pick(q.options[q.answer]) })),
            q.explain ? h('small', {}, app.pick(q.explain)) : null));
      })),
      r.topicsToRevisit.length ? h('div', {}, h('h3', {}, app.t('test.revisit')), h('ul', {}, r.topicsToRevisit.map(t => h('li', {}, stageName(t))))) : null,
      h('div', { class: 'row-actions' },
        h('button', { type: 'button', class: 'btn btn-yellow', onClick: () => app.rerender() }, app.t('test.retake')),
        h('a', { class: 'btn btn-quiet', href: '#/trainings' }, app.t('guru.see_board')),
        h('a', { class: 'btn btn-quiet', href: `#/trainings/${crop}` }, app.t('trainings.guide')))));
    window.scrollTo(0, 0);
  } },
    h('p', { class: 'hint' }, app.t('test.intro', { n: pkg.test.questions.length })),
    pkg.test.questions.map((q, i) => h('fieldset', { class: 'q' },
      h('legend', {}, h('b', { class: 'num' }, `${i + 1}. `), app.pick(q.text)),
      q.options.map((o, j) => h('label', { class: 'opt-line' }, h('input', { type: 'radio', name: q.id, value: String(j), required: true, onChange: () => { answers[q.id] = j; } }), h('span', {}, app.pick(o)))))),
    h('button', { class: 'btn btn-green btn-block', type: 'submit' }, app.t('test.submit')));
  return page({ cls: 'test-page', kicker: app.pick(pkg.name) || app.t(`crop.${crop}`), title: app.t('test.title') }, form);
}

export async function trainingPhotoScreen(app) {
  const cat = app.cache.catalog;
  const members = app.cache.members?.members || [];
  const crops = cat?.crops || [];
  const crop = select(crops.map(c => [c.id, app.pick(c.name)]), crops[0]?.id);
  const stage = select([], '');
  const fillStages = () => {
    const c = crops.find(x => x.id === crop.value);
    stage.replaceChildren(...(c?.stages || []).map(s => h('option', { value: s.id }, app.pick(s.name))));
  };
  crop.addEventListener('change', fillStages); fillStages();
  const loc = select([['demo_plot', app.t('tphoto.loc.demo_plot')], ['farmer_farm', app.t('tphoto.loc.farmer_farm')]], 'demo_plot');
  const farmer = select([['', app.t('reports.no_farmer')], ...members.map(m => [m.id, m.name])], '');
  const farmerField = field(app.t('reports.farmer'), farmer); farmerField.hidden = true;
  loc.addEventListener('change', () => { farmerField.hidden = loc.value !== 'farmer_farm'; });
  const date = h('input', { type: 'date', value: new Date().toISOString().slice(0, 10) });
  const note = voiceField(app, { label: app.t('tphoto.note'), rows: 2, keepAudio: false });
  const photo = photoPicker(app, { max: 1, label: app.t('tphoto.photo') });
  const err = h('p', { class: 'form-err', role: 'alert' });
  return page({ cls: 'tphoto', kicker: app.t('trainings.title'), title: app.t('tphoto.title') }, h('form', { class: 'card', onSubmit: async (e) => {
    e.preventDefault();
    if (!photo.photos[0]) { err.textContent = app.t('tphoto.need_photo'); return; }
    const gps = await getGps(app);
    await app.enqueue('training_photo', { crop: crop.value, stage: stage.value, locationType: loc.value, farmerId: loc.value === 'farmer_farm' ? farmer.value || null : null, gps, date: date.value, note: note.value.trim(), photo: photo.photos[0] }, 'tphoto.saved');
    app.go('trainings');
  } },
    h('p', {}, app.t('tphoto.intro')),
    photo.el,
    h('div', { class: 'two' }, field(app.t('tphoto.crop'), crop), field(app.t('tphoto.stage'), stage)),
    field(app.t('tphoto.where'), loc), farmerField,
    field(app.t('tphoto.date'), date),
    note.el,
    h('p', { class: 'hint' }, app.consent()?.location ? app.t('tphoto.gps_on') : app.t('consent.location_off')),
    err,
    h('button', { class: 'btn btn-green btn-block', type: 'submit' }, icon('send'), app.t('tphoto.submit'))));
}
