// Builds the de-identified pilot dataset (fixtures/pilot/) from Odoo exports.
//
//   node scripts/build-pilot-dataset.mjs <orders.json> <lines.json> <groups_meta.json>
//
// Inputs are raw Odoo exports and contain personal data. Keep them OUTSIDE this repo.
//   orders.json      sale.order search_read: partner_id, partner_group_id, date_order,
//                    loan_product_name, amount_total, loan_amount_repaid, delivery_status
//   lines.json       sale.order.line search_read: order_id, product_id, product_uom_qty
//   groups_meta.json { "<client.group id>": { region, activationDate, clientsInGroup } }
//
// What is kept: real group names, region, loan product, enrollment date, order value, amount
// repaid, delivery status, crop and seed variety from the order lines.
// What is replaced: every farmer and Group Leader name and phone number, and every Odoo id.
// Farmer codes are assigned per group in enrollment-date order, so a rebuild is stable.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [ordersPath, linesPath, metaPath] = process.argv.slice(2);
if (!metaPath) { console.error('usage: node scripts/build-pilot-dataset.mjs <orders.json> <lines.json> <groups_meta.json>'); process.exit(2); }
const load = (p) => { const d = JSON.parse(fs.readFileSync(p, 'utf8')); return Array.isArray(d) ? d : d.result; };
const orders = load(ordersPath), lines = load(linesPath);
const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));

// Odoo stores UTC; enrollment date is the East Africa (UTC+3) calendar day.
const eatDate = (s) => new Date(Date.parse(s.replace(' ', 'T') + 'Z') + 3 * 3600e3).toISOString().slice(0, 10);

/** Crop and variety from an Odoo product name such as "[COST00626] Maize; Monsanto DK 777; 2 KG Bag [Stock]". */
const CROP_WORDS = [['maize', 'maize'], ['bean', 'beans'], ['chilli', 'chilli'], ['chia', 'chia'], ['soya', 'soyabean'], ['sunflower', 'sunflower'], ['groundnut', 'groundnuts']];
function cropOf(productName) {
  const parts = productName.replace(/^\[[^\]]*\]\s*/, '').replace(/\s*\[[^\]]*\]$/, '').split(';').map(s => s.trim());
  const text = parts.slice(0, 2).join(' ').toLowerCase();
  const hit = CROP_WORDS.find(([w]) => text.includes(w));
  if (!hit) return null;
  const variety = parts[0].toLowerCase() === 'vegetable' || parts[0].toLowerCase() === 'legume' ? parts[parts.length - 2] : parts[1];
  return { crop: hit[1], variety: variety || '' };
}

const linesByOrder = new Map();
for (const l of lines) {
  const id = l.order_id[0];
  if (!linesByOrder.has(id)) linesByOrder.set(id, []);
  linesByOrder.get(id).push(l);
}

// group -> farmer -> orders
const groups = new Map();
for (const o of orders) {
  const [gid, gname] = o.partner_group_id;
  if (!meta[gid]) continue;
  if (!groups.has(gid)) groups.set(gid, { name: gname, farmers: new Map() });
  const fm = groups.get(gid).farmers;
  const pid = o.partner_id[0];
  if (!fm.has(pid)) fm.set(pid, []);
  fm.get(pid).push(o);
}

const regionOrder = ['Mount Kenya', 'Coast'];
const groupList = [...groups.entries()].sort((a, b) =>
  regionOrder.indexOf(meta[a[0]].region) - regionOrder.indexOf(meta[b[0]].region) || a[1].name.localeCompare(b[1].name));

const register = {
  _label: 'PILOT DATASET from Odoo (enrollments since 1 Oct 2026, pulled 11 Dec 2026). Group names are real. Every Group Leader name, phone number, PIN and activation code here is made up.',
  tas: [
    { id: 'ta-mk', name: 'TA Mount Kenya (sample)' },
    { id: 'ta-coast', name: 'TA Coast (sample)' },
  ],
  groups: [], gls: [],
};
const membersOut = { _label: 'PILOT DATASET from Odoo. Farmer names and phone numbers are replaced with codes; loan, delivery and repayment figures are real.', members: [] };
const workplan = { _label: 'GENERATED weekly plans for the pilot dataset: tasks chosen from each group\'s Odoo figures. Placeholder until the workplanning service is live.', plans: {} };
const pad = (n, w = 2) => String(n).padStart(w, '0');
const round = (x) => Math.round(x * 100) / 100;

groupList.forEach(([odooGid, g], gi) => {
  const m = meta[odooGid];
  const n = gi + 1;
  const groupId = `grp-p${pad(n)}`, glId = `gl-p${pad(n)}`;
  register.groups.push({ id: groupId, name: g.name, region: m.region, glId, activationDate: m.activationDate || null, clientsInGroup: m.clientsInGroup ?? null });
  register.gls.push({
    id: glId, name: `Kiongozi ${pad(n)}`, phone: `07000000${pad(n)}`, pin: '1234',
    arm: n % 2 ? 'gl_tool_a' : 'gl_tool_b', taId: m.region === 'Coast' ? 'ta-coast' : 'ta-mk',
    groupId, status: 'active', activationCode: '111111',
  });

  const farmers = [...g.farmers.values()].map(os => os.sort((a, b) => a.date_order.localeCompare(b.date_order)))
    .sort((a, b) => a[0].date_order.localeCompare(b[0].date_order) || a[0].id - b[0].id);
  const ids = [];
  farmers.forEach((os, fi) => {
    const amount = os.reduce((s, o) => s + (o.amount_total || 0), 0);
    const repaid = os.reduce((s, o) => s + (o.loan_amount_repaid || 0), 0);
    const statuses = new Set(os.map(o => o.delivery_status));
    const delivery = statuses.size === 1 && statuses.has('delivered') ? 'delivered' : statuses.has('delivered') ? 'partial' : 'pending';
    const crops = new Map();
    for (const o of os) for (const l of linesByOrder.get(o.id) || []) {
      const c = cropOf(l.product_id[1]);
      if (c && !crops.has(c.crop)) crops.set(c.crop, { crop: c.crop, variety: c.variety, acres: null, stage: null });
    }
    const id = `m-p${pad(n)}${pad(fi + 1)}`;
    ids.push({ id, repaid, amount, delivery });
    membersOut.members.push({
      id, groupId, name: `Mkulima ${pad(fi + 1)}`, phone: `07110${pad(n)}0${pad(fi + 1)}`,
      crops: [...crops.values()], visits: 0, lastVisitDaysAgo: null,
      repaidPct: amount > 0 ? Math.round((repaid / amount) * 100) : 0,
      loan: {
        product: [...new Set(os.map(o => o.loan_product_name).filter(Boolean))].sort().join(' + ') || null,
        enrolledOn: eatDate(os[0].date_order), amount: round(amount), repaid: round(repaid),
        balance: round(Math.max(0, amount - repaid)), delivery, orders: os.length,
      },
    });
  });

  // Weekly plan from the group's own figures (task types come from config/task-types.json).
  const owing = ids.filter(x => x.amount - x.repaid > 0).sort((a, b) => a.repaid / a.amount - b.repaid / b.amount).slice(0, 5).map(x => x.id);
  const delivered = ids.filter(x => x.delivery !== 'pending').map(x => x.id).slice(0, 5);
  const plan = [
    { id: 'p-1', taskType: 'group_meeting', task: { sw: 'Fanya mkutano wa kikundi', en: 'Hold a group meeting' }, farmerIds: 'all', dueDay: 2, weight: 2 },
    { id: 'p-2', taskType: 'repayment_followup', task: { sw: 'Wakumbushe wakulima kuhusu marejesho', en: 'Remind farmers about repayment' }, farmerIds: owing, dueDay: 4, weight: 2 },
  ];
  if (delivered.length) plan.push({ id: 'p-3', taskType: 'farm_visit', task: { sw: 'Tembelea wakulima waliopokea pembejeo', en: 'Visit farmers who have received their inputs' }, farmerIds: delivered, dueDay: 3, weight: 3 });
  workplan.plans[glId] = plan;
});

const outDir = path.join(ROOT, 'fixtures', 'pilot');
fs.mkdirSync(outDir, { recursive: true });
const write = (f, d) => fs.writeFileSync(path.join(outDir, f), JSON.stringify(d, null, 1) + '\n');
write('register.json', register); write('members.json', membersOut); write('workplan.json', workplan);
console.log(`groups ${register.groups.length}, farmers ${membersOut.members.length}`);
