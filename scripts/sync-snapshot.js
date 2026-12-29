// Builds public/data/hackathons-snapshot.json from Devpost plus the hand-picked list
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { normalizeDevpostItem } from '../lib/normalize.js';

const root = new URL('../', import.meta.url);
const api = 'https://devpost.com/api/hackathons?per_page=30&page=1&';
const urls = ['status[]=open&order_by=recently-added', 'status[]=open&status[]=upcoming', 'status[]=upcoming'].map((q) => api + q);

const results = await Promise.allSettled(urls.map(async (u) => {
  const r = await fetch(u, { headers: { 'User-Agent': 'HackVerse/3.0', Accept: 'application/json' }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}));

const live = new Map();
for (const r of results) {
  for (const h of (r.status === 'fulfilled' && r.value.hackathons) || []) {
    if (h.id && h.url) live.set(h.id, normalizeDevpostItem(h));
  }
}
// If Devpost is unreachable, keep the committed list; the site warns that it is old
if (!live.size) {
  console.warn('Devpost returned no events. Snapshot left unchanged.');
  process.exit(0);
}

const curated = JSON.parse(await readFile(new URL('data/curated-hackathons.json', root)));
const seen = new Set();
const hackathons = [...live.values(), ...curated].filter((h) => {
  const key = h.url.toLowerCase().replace(/\/$/, '');
  if (seen.has(key)) return false;
  return seen.add(key);
});

await mkdir(new URL('public/data/', root), { recursive: true });
await writeFile(new URL('public/data/hackathons-snapshot.json', root), JSON.stringify({
  meta: { updatedAt: new Date().toISOString(), total: hackathons.length, devpost: live.size, handPicked: curated.length },
  hackathons,
}, null, 2));
console.log(`Saved ${hackathons.length} events (${live.size} from Devpost)`);
