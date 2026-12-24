const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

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

function parsePrizeNumber(rawPrizeHtml) {
  if (!rawPrizeHtml) return 0;
  const text = String(rawPrizeHtml).replace(/<[^>]+>/g, '');
  const match = text.replace(/,/g, '').match(/(\d+(?:\.\d+)?)/);
  if (!match) return 0;
  const num = parseFloat(match[1]);
  if (Number.isNaN(num)) return 0;
  // Rough normalization for CAD/EUR/GBP/INR to keep sorting sensible
  if (/INR|₹/i.test(text)) return Math.round(num / 85);
  if (/CAD/i.test(text)) return Math.round(num * 0.72);
  if (/EUR|€/i.test(text)) return Math.round(num * 1.08);
  if (/GBP|£/i.test(text)) return Math.round(num * 1.27);
  return Math.round(num);
}

function cleanPrizeText(rawPrizeHtml) {
  if (!rawPrizeHtml) return 'Non-monetary / Swag';
  const cleaned = String(rawPrizeHtml)
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned || cleaned === '$0' || cleaned === '0') return 'Non-monetary / Swag';
  return cleaned;
}

function parseDaysLeft(timeLeftStr, periodDates) {
  const s = String(timeLeftStr || '').toLowerCase();
  if (s.includes('upcoming')) {
    const startMatch = String(periodDates || '').match(/([A-Za-z]{3}\s+\d{1,2}(?:,\s*\d{4})?)/);
    if (startMatch) {
      let dStr = startMatch[1];
      if (!/\d{4}/.test(dStr)) dStr += ', 2027';
      const parsed = Date.parse(dStr);
      if (!Number.isNaN(parsed)) {
        return Math.max(0, Math.ceil((parsed - Date.now()) / (1000 * 60 * 60 * 24)));
      }
    }
    return 30;
  }
  const hrMatch = s.match(/(\d+)\s*hour/);
  if (hrMatch) return 0;
  const dayMatch = s.match(/(\d+)\s*day/);
  if (dayMatch) return parseInt(dayMatch[1], 10);
  const weekMatch = s.match(/(\d+)\s*week/);
  if (weekMatch) return parseInt(weekMatch[1], 10) * 7;
  const monthMatch = s.match(/(?:about\s+)?(\d+|a|one)\s*month/);
  if (monthMatch) {
    const n = monthMatch[1] === 'a' || monthMatch[1] === 'one' ? 1 : parseInt(monthMatch[1], 10);
    return n * 30;
  }
  return 21;
}

function inferRegion(locationStr, mode) {
  if (mode === 'Online') return 'Global';
  const loc = String(locationStr || '').toLowerCase();
  if (/india|delhi|mumbai|bengaluru|bangalore|chennai|hyderabad|pune|gwalior|noida|jaipur|kolkata/.test(loc)) {
    return 'India / Asia';
  }
  if (/singapore|tokyo|japan|chiangmai|thailand|korea|china|asia|vietnam|indonesia|malaysia|philippines/.test(loc)) {
    return 'India / Asia';
  }
  if (/usa|united states|canada|toronto|montreal|san francisco|new york|chicago|boston|austin|seattle|kansas|illinois|california|texas|ontario/.test(loc)) {
    return 'North America';
  }
  if (/uk|london|berlin|germany|paris|france|europe|amsterdam|spain|italy|sweden|poland|switzerland|netherlands/.test(loc)) {
    return 'Europe';
  }
  return 'Global';
}

function inferLevel(themes) {
  const lower = (themes || []).map((t) => String(t).toLowerCase());
  if (lower.some((t) => t.includes('beginner'))) return 'Beginner Friendly';
  if (lower.some((t) => t.includes('quantum') || t.includes('hardware') || t.includes('embedded') || t.includes('blockchain') || t.includes('ar/vr'))) {
    return 'Advanced';
  }
  return 'Intermediate';
}

function normalizeDevpostItem(h) {
  const locationText = (h.displayed_location && h.displayed_location.location) || 'Online';
  const mode = /online/i.test(locationText) ? 'Online' : /hybrid/i.test(locationText) ? 'Hybrid' : 'In-Person';
  const themes = Array.isArray(h.themes) ? h.themes.map((t) => t.name).filter(Boolean) : [];
  const prizeUsd = parsePrizeNumber(h.prize_amount);
  const prizeText = cleanPrizeText(h.prize_amount);
  const daysLeft = parseDaysLeft(h.time_left_to_submission, h.submission_period_dates);
  const status = h.open_state === 'open' ? 'open' : h.open_state === 'upcoming' ? 'upcoming' : 'open';
  const thumb = h.thumbnail_url
    ? h.thumbnail_url.startsWith('//')
      ? `https:${h.thumbnail_url}`
      : h.thumbnail_url
    : null;

  return {
    id: `devpost-${h.id}`,
    title: h.title,
    platform: 'Devpost',
    organizer: h.organization_name || 'Devpost Host',
    status,
    mode,
    location: locationText,
    region: inferRegion(locationText, mode),
    dates: h.submission_period_dates || 'See official page',
    timeLeft: h.time_left_to_submission || (status === 'upcoming' ? 'Upcoming' : 'Open'),
    daysLeft,
    themes: themes.length ? themes : ['Open Ended'],
    level: inferLevel(themes),
    prizeText,
    prizeUsd,
    hasCashPrize: prizeUsd > 0,
    participants: Number(h.registrations_count || 0),
    featured: Boolean(h.featured),
    entryFee: 'Free',
    url: h.url,
    thumbnail: thumb,
    verifiedLive: true,
    description: `${h.organization_name || 'Host'} invites builders to join ${h.title} (${mode}). Themes: ${themes.join(', ') || 'Open Ended'}.`,
  };
}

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
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.end(JSON.stringify(data));
}

function readBody(req, maxBytes = 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

async function handleProxyChat(req, res) {
  try {
    const raw = await readBody(req);
    const body = JSON.parse(raw || '{}');
    const { provider, apiKey, model, endpoint, messages, systemPrompt } = body;

    if (!apiKey || !Array.isArray(messages)) {
      return sendJson(res, 400, { error: 'Missing apiKey or messages.' });
    }

    if (provider === 'gemini') {
      const targetModel = model || 'gemini-2.0-flash';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(targetModel)}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const contents = messages.map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: String(m.content || '') }],
      }));
      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: systemPrompt ? { parts: [{ text: systemPrompt }] } : undefined,
          contents,
          generationConfig: { temperature: 0.7, maxOutputTokens: 1500 },
        }),
      });
      const json = await resp.json();
      if (!resp.ok) {
        return sendJson(res, resp.status, { error: json?.error?.message || 'Gemini API error' });
      }
      const reply = json?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || '';
      return sendJson(res, 200, { reply });
    }

    // OpenAI-compatible (OpenAI, OpenRouter, Groq, Ollama, custom)
    let apiUrl = 'https://api.openai.com/v1/chat/completions';
    if (provider === 'openrouter') apiUrl = 'https://openrouter.ai/api/v1/chat/completions';
    if (provider === 'groq') apiUrl = 'https://api.groq.com/openai/v1/chat/completions';
    if (provider === 'custom' && endpoint) apiUrl = endpoint;

    const formatted = [];
    if (systemPrompt) formatted.push({ role: 'system', content: systemPrompt });
    for (const m of messages) {
      formatted.push({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content || '') });
    }

    const resp = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: model || (provider === 'openrouter' ? 'openai/gpt-4o-mini' : provider === 'groq' ? 'llama-3.3-70b-versatile' : 'gpt-4o-mini'),
        messages: formatted,
        temperature: 0.7,
        max_tokens: 1500,
      }),
    });
    const json = await resp.json();
    if (!resp.ok) {
      return sendJson(res, resp.status, { error: json?.error?.message || 'LLM API error' });
    }
    const reply = json?.choices?.[0]?.message?.content || '';
    return sendJson(res, 200, { reply });
  } catch (err) {
    return sendJson(res, 500, { error: err.message || 'Server proxy error' });
  }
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
  const parsed = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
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

  if (parsed.pathname === '/api/chat' && req.method === 'POST') {
    return handleProxyChat(req, res);
  }

  return serveStatic(parsed.pathname, res);
});

server.listen(PORT, () => {
  console.log(`🚀 HackVerse 0→Hero Agent running at http://localhost:${PORT}`);
  // Warm cache in background
  getHackathons(false).catch(() => {});
});
