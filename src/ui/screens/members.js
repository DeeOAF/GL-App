// Group members (FR4): summary, a card per farmer with status, tap for detail, call or SMS.
import { h, icon } from '../dom.js';
import { sheet, statusChip, progressBar, emptyState } from '../components.js';

export const cropStage = (app, m) => {
  const p = m.crops?.[0];
  if (!p) return '—';
  const crop = app.cache.catalog?.crops.find(c => c.id === p.crop);
  const stage = crop?.stages.find(s => s.id === p.stage);
  const name = crop ? app.pick(crop.name) : p.crop;
  return p.stage ? `${name} · ${stage ? app.pick(stage.name) : p.stage}` : name;
};
const acres = (m) => (m.crops || []).reduce((s, p) => s + (p.acres || 0), 0);
const hasAcres = (m) => (m.crops || []).some(p => p.acres != null);
const kes = (app, n) => `KES ${app.i18n.num(Math.round(n || 0), 0)}`;
/** Odoo enrollment status for the farmer's loan (pilot dataset). */
export const deliveryChip = (app, d) => h('span', { class: `chip dlv dlv-${d}` }, app.t(`delivery.${d}`));

/** Logged as "contact attempted" only: member, kind, time. No call content (AC4.4). */
function contactLinks(app, m, big = false) {
  const log = (kind) => { if (app.flags().log_contact_attempts) app.sync.enqueue('contact', { memberId: m.id, kind }); };
  const cls = big ? 'btn btn-green' : 'round-btn green';
  return [
    h('a', { class: cls, href: `tel:${m.phone}`, onClick: () => log('call'), 'aria-label': app.t('members.call_name', { name: m.name }) }, icon('phone'), big ? app.t('members.call') : null),
    h('a', { class: big ? 'btn btn-quiet' : 'round-btn', href: `sms:${m.phone}`, onClick: () => log('sms'), 'aria-label': app.t('members.sms_name', { name: m.name }) }, icon('sms'), big ? app.t('members.sms') : null),
  ];
}

export async function membersScreen(app) {
  const g = app.cache.members;
  if (!g) return h('div', { class: 'wrap pad' }, emptyState(app.t('members.none_yet')));
  const members = g.members;
  const visited = members.filter(m => m.visits > 0).length;
  const withLoan = members.filter(m => m.loan);
  const delivered = withLoan.filter(m => m.loan.delivery === 'delivered').length;
  const avgRepaid = members.length ? members.reduce((s, m) => s + (m.repaidPct || 0), 0) / members.length : 0;
  const counts = {};
  for (const m of members) { const s = app.memberStatus(m); counts[s] = (counts[s] || 0) + 1; }
  const order = { needs_visit: 0, watch: 1, on_track: 2 };
  const sorted = [...members].sort((a, b) => (order[app.memberStatus(a)] ?? 3) - (order[app.memberStatus(b)] ?? 3) || a.name.localeCompare(b.name));

  return h('div', { class: 'members' },
    h('section', { class: 'band' }, h('div', { class: 'wrap' },
      h('span', { class: 'kicker' }, g.group.name),
      h('h1', {}, app.t('members.title')),
      h('div', { class: 'stats' },
        h('div', { class: 'stat' }, h('b', { class: 'num' }, `${visited}/${members.length}`), h('small', {}, app.t('members.visited'))),
        h('div', { class: 'stat' }, h('b', { class: 'num' }, `${Math.round(avgRepaid)}%`), h('small', {}, app.t('members.avg_repaid'))),
        withLoan.length ? h('div', { class: 'stat' }, h('b', { class: 'num' }, `${delivered}/${withLoan.length}`), h('small', {}, app.t('members.delivered'))) : null,
        h('div', { class: 'stat legend' }, ['needs_visit', 'watch', 'on_track'].map(s => h('span', {}, statusChip(app, s), h('b', { class: 'num' }, String(counts[s] || 0)))))))),
    h('div', { class: 'wrap' },
      h('ul', { class: 'cards' }, sorted.map(m => {
        const s = app.memberStatus(m);
        return h('li', { class: `mcard st-${s}`, style: { '--st': app.statusColour(s) } },
          h('button', { type: 'button', class: 'mcard-main', onClick: () => memberSheet(app, m), 'aria-label': app.t('members.open', { name: m.name }) },
            h('span', { class: 'avatar', 'aria-hidden': 'true' }, /\s(\d+)$/.exec(m.name)?.[1] ?? m.name.split(' ').map(w => w[0]).slice(0, 2).join('')),
            h('span', { class: 'mc-txt' },
              h('b', {}, m.name),
              h('span', { class: 'num muted' }, m.phone),
              h('span', { class: 'muted' }, cropStage(app, m)),
              m.loan ? h('span', { class: 'mc-row' }, deliveryChip(app, m.loan.delivery), h('small', { class: 'num muted' }, `${kes(app, m.loan.repaid)} / ${kes(app, m.loan.amount)}`)) : null,
              h('span', { class: 'mc-row' }, statusChip(app, s), h('small', { class: 'num muted' }, app.t('members.visits_n', { n: m.visits, of: app.cfg.VISITS_PER_SEASON }))))),
          h('div', { class: 'mc-actions' }, contactLinks(app, m)));
      })),
      h('p', { class: 'hint pad-b' }, app.t('members.rules_note'))));
}

export function memberSheet(app, m) {
  const s = app.memberStatus(m);
  const row = (k, v) => h('div', { class: 'kv' }, h('dt', {}, app.t(k)), h('dd', { class: 'num' }, v));
  const close = sheet(app, {
    title: m.name,
    body: h('div', { class: 'member-detail' },
      h('div', { class: 'md-status' }, statusChip(app, s)),
      h('dl', { class: 'kvs' },
        row('members.acres', hasAcres(m) ? app.i18n.num(acres(m), 2) : '—'),
        row('members.crop_stage', cropStage(app, m)),
        row('members.visits', app.t('members.visits_n', { n: m.visits, of: app.cfg.VISITS_PER_SEASON })),
        row('members.last_visit', m.lastVisitDaysAgo == null ? app.t('members.no_visit_yet') : app.t('members.days_ago', { n: m.lastVisitDaysAgo })),
        h('div', { class: 'kv' }, h('dt', {}, app.t('members.repayment')), h('dd', {}, h('span', { class: 'num' }, `${m.repaidPct}%`), progressBar(m.repaidPct / 100, app.t('members.repayment')))),
        row('members.phone', m.phone)),
      m.loan ? h('section', { class: 'loan' },
        h('h3', {}, app.t('members.loan')),
        h('dl', { class: 'kvs' },
          h('div', { class: 'kv' }, h('dt', {}, app.t('members.loan_product')), h('dd', {}, m.loan.product || '—')),
          row('members.enrolled_on', m.loan.enrolledOn ? app.i18n.date(m.loan.enrolledOn, { day: 'numeric', month: 'short', year: 'numeric' }) : '—'),
          h('div', { class: 'kv' }, h('dt', {}, app.t('members.delivery')), h('dd', {}, deliveryChip(app, m.loan.delivery))),
          row('members.loan_amount', kes(app, m.loan.amount)),
          row('members.repaid', kes(app, m.loan.repaid)),
          row('members.balance', kes(app, m.loan.balance))),
        h('p', { class: 'hint' }, app.t('members.loan_source'))) : null,
      h('div', { class: 'row-actions' }, contactLinks(app, m, true)),
      h('button', { type: 'button', class: 'btn btn-yellow btn-block', onClick: () => { close(); app.go(`reports/new?farmer=${m.id}`); } }, icon('send'), app.t('members.report_farm'))),
  });
}
