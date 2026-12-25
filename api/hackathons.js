const { normalizeDevpostItem } = require('../lib/normalize');
const fs = require('fs');
const path = require('path');

function loadCurated() {
  try {
    const file = path.join(process.cwd(), 'data', 'curated-hackathons.json');
    if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {}
  return [];
}

module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=300');

  const curated = loadCurated();
  const urls = [
    'https://devpost.com/api/hackathons?per_page=30&status[]=open&order_by=recently-added&page=1',
    'https://devpost.com/api/hackathons?per_page=30&status[]=open&status[]=upcoming&page=1',
    'https://devpost.com/api/hackathons?per_page=30&status[]=upcoming&page=1',
  ];

  const results = await Promise.allSettled(
    urls.map(async (u) => {
      const resp = await fetch(u, { headers: { 'User-Agent': 'HackVerse/1.0', Accept: 'application/json' } });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return resp.json();
    })
  );

  const byId = new Map();
  let liveOk = false;
  for (const r of results) {
    if (r.status === 'fulfilled' && Array.isArray(r.value?.hackathons)) {
      liveOk = true;
      for (const h of r.value.hackathons) {
        if (h?.id && h?.url) byId.set(String(h.id), normalizeDevpostItem(h));
      }
    }
  }

  const merged = [];
  const seen = new Set();
  for (const item of [...Array.from(byId.values()), ...curated]) {
    const key = (item.url || item.title || '').toLowerCase().trim();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    merged.push(item);
  }

  res.status(200).json({
    hackathons: merged,
    meta: {
      total: merged.length,
      cached: false,
      updatedAt: new Date().toISOString(),
      sources: {
        devpost: liveOk ? 'live' : 'fallback',
        devpostCount: byId.size,
        curated: 'ok',
        curatedCount: curated.length,
      },
    },
  });
};
