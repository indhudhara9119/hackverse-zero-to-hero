export const DEFAULT_FILTERS = {
  search: '',
  platform: 'all',
  status: 'all',
  mode: 'all',
  level: 'all',
  theme: 'all',
  prize: 'all',
  region: 'all',
  freeOnly: false,
  savedOnly: false,
  sort: 'featured',
};

// Recalculate status and countdown from real dates, and drop finished events
export function refreshDates(list, now = new Date()) {
  const day = 86400000;
  const at = (iso, end) => new Date(`${iso}T${end ? '23:59:59' : '00:00:00'}`);
  const plural = (n) => `${n} day${n === 1 ? '' : 's'}`;
  return list
    .filter((h) => !h.endDate || at(h.endDate, true) >= now)
    .map((h) => {
      if (!h.endDate) return h;
      const upcoming = h.startDate && at(h.startDate) > now;
      const daysLeft = upcoming
        ? Math.ceil((at(h.startDate) - now) / day)
        : Math.floor((at(h.endDate, true) - now) / day);
      const timeLeft = upcoming ? `Starts in ${plural(daysLeft)}` : daysLeft === 0 ? 'Ends today' : `${plural(daysLeft)} left`;
      return { ...h, status: upcoming ? 'upcoming' : 'open', daysLeft, timeLeft };
    });
}

export async function fetchLiveHackathons(forceRefresh = false) {
  const apiUrl = forceRefresh ? './api/hackathons?refresh=1' : './api/hackathons';
  try {
    const resp = await fetch(apiUrl);
    if (resp.ok) {
      const ct = resp.headers.get('content-type') || '';
      if (ct.includes('application/json')) {
        return await resp.json();
      }
    }
  } catch {
    // Fall back to static synced snapshot on static hosting (e.g. GitHub Pages)
  }

  const snapResp = await fetch(`./data/hackathons-snapshot.json?t=${Date.now()}`);
  if (!snapResp.ok) {
    throw new Error(`Could not load live hackathons (${snapResp.status})`);
  }
  return snapResp.json();
}

export function extractUniqueThemes(hackathons) {
  const set = new Set();
  for (const h of hackathons) {
    for (const theme of h.themes || []) {
      if (theme) set.add(theme);
    }
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

export function extractUniquePlatforms(hackathons) {
  const set = new Set();
  for (const h of hackathons) {
    if (h.platform) set.add(h.platform);
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b));
}

export function filterAndSortHackathons(hackathons, filters, savedIds = []) {
  const q = (filters.search || '').trim().toLowerCase();
  const savedSet = new Set(savedIds);

  let list = hackathons.filter((h) => {
    if (filters.savedOnly && !savedSet.has(h.id)) return false;
    if (filters.freeOnly && h.entryFee && h.entryFee.toLowerCase() !== 'free') return false;
    if (filters.platform !== 'all' && h.platform !== filters.platform) return false;
    if (filters.mode !== 'all' && h.mode !== filters.mode) return false;
    if (filters.level !== 'all' && h.level !== filters.level) return false;
    if (filters.region !== 'all' && h.region !== filters.region) return false;

    if (filters.status === 'closing-soon') {
      if (h.status !== 'open' || (typeof h.daysLeft === 'number' && h.daysLeft > 7)) return false;
    } else if (filters.status !== 'all' && h.status !== filters.status) {
      return false;
    }

    if (filters.theme !== 'all') {
      const hasTheme = (h.themes || []).some((t) => t.toLowerCase() === filters.theme.toLowerCase());
      if (!hasTheme) return false;
    }

    if (filters.prize === 'cash' && !h.hasCashPrize) return false;
    if (filters.prize === 'non-monetary' && h.hasCashPrize) return false;
    if (filters.prize === '1k' && (h.prizeUsd || 0) < 1000) return false;
    if (filters.prize === '10k' && (h.prizeUsd || 0) < 10000) return false;
    if (filters.prize === '25k' && (h.prizeUsd || 0) < 25000) return false;
    if (filters.prize === '50k' && (h.prizeUsd || 0) < 50000) return false;

    if (q) {
      const hay = [
        h.title,
        h.organizer,
        h.platform,
        h.location,
        h.region,
        h.mode,
        h.level,
        h.description,
        ...(h.themes || []),
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });

  switch (filters.sort) {
    case 'closing':
      list.sort((a, b) => (a.daysLeft ?? 999) - (b.daysLeft ?? 999));
      break;
    case 'prize':
      list.sort((a, b) => (b.prizeUsd || 0) - (a.prizeUsd || 0));
      break;
    case 'participants':
      list.sort((a, b) => (b.participants || 0) - (a.participants || 0));
      break;
    case 'title':
      list.sort((a, b) => a.title.localeCompare(b.title));
      break;
    case 'featured':
    default:
      list.sort((a, b) => {
        if (Boolean(b.featured) !== Boolean(a.featured)) return b.featured ? 1 : -1;
        if (a.status !== b.status) return a.status === 'open' ? -1 : 1;
        return (b.participants || 0) - (a.participants || 0);
      });
      break;
  }

  return list;
}

export function countActiveFilters(filters) {
  let count = 0;
  if (filters.search) count++;
  if (filters.platform !== 'all') count++;
  if (filters.status !== 'all') count++;
  if (filters.mode !== 'all') count++;
  if (filters.level !== 'all') count++;
  if (filters.theme !== 'all') count++;
  if (filters.prize !== 'all') count++;
  if (filters.region !== 'all') count++;
  if (filters.freeOnly) count++;
  if (filters.savedOnly) count++;
  return count;
}
