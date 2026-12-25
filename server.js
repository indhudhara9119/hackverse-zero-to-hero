const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');
const { normalizeDevpostItem } = require('./lib/normalize');

const PORT = process.env.PORT || 3456;
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_DIR = path.join(__dirname, 'data');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};

// In-memory cache for live hackathon updates
let cache = {
  timestamp: 0,
  ttlMs: 10 * 60 * 1000, // 10 minutes
  items: [],
  sources: { devpost: 'pending', curated: 'ok' },
  lastError: null,
};

function loadCuratedHackathons() {
  try {
    const file = path.join(DATA_DIR, 'curated-hackathons.json');
    if (fs.existsSync(file)) {
      return JSON.parse(fs.readFileSync(file, 'utf8'));
    }
  } catch (err) {
    console.error('Failed to load curated hackathons:', err.message);
  }
  return [];
}

async function fetchDevpostLive() {
  const urls = [
    'https://devpost.com/api/hackathons?per_page=30&status[]=open&order_by=recently-added&page=1',
    'https://devpost.com/api/hackathons?per_page=30&status[]=open&status[]=upcoming&page=1',
    'https://devpost.com/api/hackathons?per_page=30&status[]=upcoming&page=1',
  ];

  const results = await Promise.allSettled(
    urls.map(async (u) => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 9000);
      try {
        const res = await fetch(u, {
          signal: controller.signal,
          headers: {
            'User-Agent': 'HackVerse-Academy/1.0 (+http://localhost:3456)',
            Accept: 'application/json',
          },
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return await res.json();
      } finally {
        clearTimeout(timeout);
      }
    })
  );

  const byId = new Map();
  let successCount = 0;

  for (const r of results) {
    if (r.status === 'fulfilled' && Array.isArray(r.value?.hackathons)) {
      successCount += 1;
      for (const h of r.value.hackathons) {
        if (h && h.id && h.url) {
          byId.set(String(h.id), normalizeDevpostItem(h));
        }
      }
    }
  }

  return { items: Array.from(byId.values()), ok: successCount > 0 };
}

async function getHackathons(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && cache.items.length > 0 && now - cache.timestamp < cache.ttlMs) {
    return {
      hackathons: cache.items,
      meta: {
        total: cache.items.length,
        cached: true,
        updatedAt: new Date(cache.timestamp).toISOString(),
        sources: cache.sources,
      },
    };
  }

  const curated = loadCuratedHackathons();
  let liveItems = [];
  let devpostStatus = 'fallback';
  let lastError = null;

  try {
    const live = await fetchDevpostLive();
    if (live.ok && live.items.length > 0) {
      liveItems = live.items;
      devpostStatus = 'live';
    } else {
      lastError = 'Devpost returned no live items; using curated verified listings.';
    }
  } catch (err) {
    lastError = err.message;
  }

  // Deduplicate by lowercase title + url
  const merged = [];
  const seen = new Set();

  for (const item of [...liveItems, ...curated]) {
    const key = (item.url || item.title || '').toLowerCase().trim();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    merged.push(item);
  }

  cache = {
    timestamp: now,
    ttlMs: 10 * 60 * 1000,
    items: merged,
    sources: {
      devpost: devpostStatus,
      devpostCount: liveItems.length,
      curated: 'ok',
      curatedCount: curated.length,
    },
    lastError,
  };

  return {
    hackathons: merged,
    meta: {
      total: merged.length,
      cached: false,
      updatedAt: new Date(now).toISOString(),
      sources: cache.sources,
      warning: lastError,
    },
  };
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(data));
}

function serveStatic(reqPath, res) {
  const safePath = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, '');
  let filePath = path.join(PUBLIC_DIR, safePath === '/' ? 'index.html' : safePath);

  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      // SPA fallback
      filePath = path.join(PUBLIC_DIR, 'index.html');
    }
    fs.readFile(filePath, (readErr, data) => {
      if (readErr) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
        'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=300',
      });
      res.end(data);
    });
  });
}

const server = http.createServer(async (req, res) => {
  const parsed = new URL(req.url, 'http://localhost');

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    return res.end();
  }

  if (parsed.pathname === '/api/health') {
    return sendJson(res, 200, {
      ok: true,
      service: 'HackVerse 0→Hero Agent',
      time: new Date().toISOString(),
      cacheCount: cache.items.length,
    });
  }

  if (parsed.pathname === '/api/hackathons' && req.method === 'GET') {
    try {
      const force = parsed.searchParams.get('refresh') === '1';
      const data = await getHackathons(force);
      return sendJson(res, 200, data);
    } catch (err) {
      return sendJson(res, 500, { error: err.message, hackathons: loadCuratedHackathons() });
    }
  }

  return serveStatic(parsed.pathname, res);
});

server.listen(PORT, () => {
  console.log(`🚀 HackVerse 0→Hero Agent running at http://localhost:${PORT}`);
  // Warm cache in background
  getHackathons(false).catch(() => {});
});
