const fs = require('fs');
const path = require('path');

function parsePrizeNumber(rawPrizeHtml) {
  if (!rawPrizeHtml) return 0;
  const text = String(rawPrizeHtml).replace(/<[^>]+>/g, '');
  const match = text.replace(/,/g, '').match(/(\d+(?:\.\d+)?)/);
  if (!match) return 0;
  const num = parseFloat(match[1]);
  if (Number.isNaN(num)) return 0;
  if (/INR|₹/i.test(text)) return Math.round(num / 85);
  if (/CAD/i.test(text)) return Math.round(num * 0.72);
  if (/EUR|€/i.test(text)) return Math.round(num * 1.08);
  if (/GBP|£/i.test(text)) return Math.round(num * 1.27);
  return Math.round(num);
}

function cleanPrizeText(rawPrizeHtml) {
  if (!rawPrizeHtml) return 'Non-monetary / Swag';
  const cleaned = String(rawPrizeHtml).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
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
      if (!Number.isNaN(parsed)) return Math.max(0, Math.ceil((parsed - Date.now()) / 86400000));
    }
    return 30;
  }
  if (/(\d+)\s*hour/.test(s)) return 0;
  const dayMatch = s.match(/(\d+)\s*day/);
  if (dayMatch) return parseInt(dayMatch[1], 10);
  const weekMatch = s.match(/(\d+)\s*week/);
  if (weekMatch) return parseInt(weekMatch[1], 10) * 7;
  const monthMatch = s.match(/(?:about\s+)?(\d+|a|one)\s*month/);
  if (monthMatch) return (monthMatch[1] === 'a' || monthMatch[1] === 'one' ? 1 : parseInt(monthMatch[1], 10)) * 30;
  return 21;
}

function inferRegion(locationStr, mode) {
  if (mode === 'Online') return 'Global';
  const loc = String(locationStr || '').toLowerCase();
  if (/india|delhi|mumbai|bengaluru|bangalore|chennai|hyderabad|pune|gwalior|noida|jaipur|kolkata|singapore|tokyo|japan|chiangmai|thailand|korea|china|asia/.test(loc)) {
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
  const status = h.open_state === 'upcoming' ? 'upcoming' : 'open';
  const thumb = h.thumbnail_url ? (h.thumbnail_url.startsWith('//') ? `https:${h.thumbnail_url}` : h.thumbnail_url) : null;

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
