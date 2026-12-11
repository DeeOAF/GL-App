// Which data files the mock backend starts from (config DATASET).
//   "pilot":     fixtures/pilot/ — de-identified Odoo pilot groups (register, members, workplan).
//   "fictional": fixtures/ — the made-up development fixtures the tests use.
// Content and advice are placeholders either way and always come from fixtures/.
const PER_DATASET = new Set(['register', 'members', 'workplan']);
export function datasetPath(cfg, file) {
  const pilot = (cfg?.DATASET ?? 'fictional') === 'pilot' && PER_DATASET.has(file);
  return `fixtures/${pilot ? 'pilot/' : ''}${file}.json`;
}
