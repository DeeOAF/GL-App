// Writes the curated crops (scripts/curated-crops.mjs) into fixtures/content.json, replacing any
// crop with the same id and keeping the placeholder crops. Run after editing the curated content:
//   node scripts/build-content.mjs
import fs from 'node:fs';
import { curatedCrops, CURATED_ON } from './curated-crops.mjs';

const file = new URL('../fixtures/content.json', import.meta.url);
const content = JSON.parse(fs.readFileSync(file, 'utf8'));
const ids = new Set(curatedCrops.map(c => c.id));
content.crops = [...content.crops.filter(c => !ids.has(c.id)), ...curatedCrops.map(c => ({ ...c, curatedOn: CURATED_ON }))];
content.version = 'content-0.2';
content._label = 'Maize, beans, soyabean, sunflower, chia, groundnuts and chilli are PLACEHOLDER lessons and tests (no agronomy). Potato, managu, kale and cabbage are DRAFT curated trainings from public Kenyan extension sources (status "draft", sources on every lesson), pending One Acre Fund agronomy review. Built by scripts/build-content.mjs.';
fs.writeFileSync(file, JSON.stringify(content, null, 1) + '\n');
console.log(`content.json: ${content.crops.length} crops (${[...ids].join(', ')} curated)`);
