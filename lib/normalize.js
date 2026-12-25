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
      if (!/\d{4}/.test(dStr)) dStr += `, ${new Date().getFullYear()}`;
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

const REGIONS = [
  ['India / Asia', ['india','delhi','mumbai','bengaluru','bangalore','chennai','hyderabad','pune','gwalior','noida','jaipur','kolkata','mysuru','mysore','ahmedabad','indore','kochi','singapore','tokyo','japan','chiangmai','thailand','korea','seoul','china','hong kong','taiwan','asia','vietnam','hcm','hanoi','indonesia','malaysia','philippines','pakistan','karachi','lahore','islamabad','bangladesh','dhaka','sri lanka','nepal','dubai','uae']],
  ['North America', ['usa','united states','canada','toronto','montreal','vancouver','waterloo','san francisco','new york','chicago','boston','austin','seattle','kansas','illinois','california','texas','ontario','new jersey','georgetown','mexico']],
  ['Europe', ['uk','united kingdom','london','berlin','germany','paris','france','europe','amsterdam','netherlands','spain','italy','sweden','poland','switzerland','portugal','ireland','austria','belgium','denmark','norway','finland','greece','romania']],
];

function inferRegion(locationStr, mode) {
  if (mode === 'Online') return 'Global';
  const loc = String(locationStr || '').toLowerCase();
  for (const [region, words] of REGIONS) {
    if (words.some((w) => new RegExp(`\\b${w}\\b`).test(loc))) return region;
  }
  return 'Other';
}

function inferLevel(themes) {
  const lower = (themes || []).map((t) => String(t).toLowerCase());
  if (lower.some((t) => t.includes('beginner'))) return 'Beginner Friendly';
  if (lower.some((t) => t.includes('quantum') || t.includes('hardware') || t.includes('embedded') || t.includes('blockchain') || t.includes('ar/vr'))) {
    return 'Advanced';
  }
  return 'Intermediate';
}

// "Dec 22 - 24, 2026", "Dec 22, 2026 - Jan 25, 2027" -> ISO start and end dates
const MONTHS = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
function parsePeriod(text) {
  const m = String(text || '').match(/^([A-Za-z]{3})\w*\s+(\d{1,2})(?:,\s*(\d{4}))?\s*-\s*(?:([A-Za-z]{3})\w*\s+)?(\d{1,2}),\s*(\d{4})/);
  if (!m) return {};
  const [, m1, d1, y1, m2, d2, y2] = m;
  const iso = (y, mon, d) => `${y}-${String(MONTHS.indexOf(mon.toLowerCase()) + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  return { startDate: iso(y1 || y2, m1, d1), endDate: iso(y2, m2 || m1, d2) };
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
    ...parsePeriod(h.submission_period_dates),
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

module.exports = { normalizeDevpostItem, inferRegion, parsePeriod };
