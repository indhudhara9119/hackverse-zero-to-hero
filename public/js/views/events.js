import { DEFAULT_FILTERS, filterAndSortHackathons, extractUniquePlatforms, extractUniqueThemes, countActiveFilters } from '../hackathons.js';
import { recommend, INTERESTS } from '../recommend.js';
import { feed, loadFeed, isStale } from '../events-data.js';
import { state, save } from '../store.js';
import { $, esc, on, pageHead } from '../ui.js';
import { eventCard, bindCards } from './card.js';

const view = { tab: 'all', filters: { ...DEFAULT_FILTERS }, open: false, limit: 24 };
const REGIONS = ['India / Asia', 'North America', 'Europe', 'Other'];

const select = (key, label, options) => `<label>${label}<select data-filter="${key}">${options.map(([v, t]) =>
  `<option value="${esc(v)}" ${view.filters[key] === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;
const withAll = (label, items) => [['all', label], ...items.map((x) => [x, x])];

export function render(el) {
  const updated = feed.meta?.updatedAt ? new Date(feed.meta.updatedAt).toLocaleString() : '';
  el.innerHTML = `${pageHead('Hackathons', 'Listings from Devpost, plus a small hand-picked list. Always confirm dates on the event page.')}
    ${isStale() ? `<p class="notice" role="status">This list is more than a day old (${esc(updated)}). Check event pages before planning.</p>` : ''}
    <div class="tabs" role="group" aria-label="Event lists">
      <button data-tab="all" aria-pressed="${view.tab === 'all'}">All events</button>
      <button data-tab="you" aria-pressed="${view.tab === 'you'}">For you</button>
    </div>
    <div id="body"></div>`;
  on(el, '[data-tab]', 'click', (b) => { view.tab = b.dataset.tab; render(el); });
  const body = $('#body', el);
  if (feed.loading) body.innerHTML = '<p class="empty">Loading events…</p>';
  else if (feed.error) {
    body.innerHTML = `<div class="empty"><p>${esc(feed.error)}</p><button class="btn" id="retry">Try again</button></div>`;
    $('#retry', body).addEventListener('click', async () => { await loadFeed(); render(el); });
  } else if (view.tab === 'you') renderForYou(body);
  else renderAll(body, updated);
}

function renderAll(body, updated) {
  const f = view.filters;
  const count = countActiveFilters(f) - (f.search ? 1 : 0);
  body.innerHTML = `
    <div class="row toolbar">
      <input type="search" id="search" placeholder="Search events" aria-label="Search events" value="${esc(f.search)}">
      <button class="btn" id="toggle" aria-expanded="${view.open}">Filters${count ? ` (${count})` : ''}</button>
    </div>
    <div class="filters card" ${view.open ? '' : 'hidden'}>
      ${select('status', 'Status', [['all', 'Any'], ['open', 'Open'], ['upcoming', 'Upcoming'], ['closing-soon', 'Closing within 7 days']])}
      ${select('mode', 'Mode', withAll('Any', ['Online', 'In-Person', 'Hybrid']))}
      ${select('level', 'Level', withAll('Any', ['Beginner Friendly', 'Intermediate', 'Advanced']))}
      ${select('region', 'Region', withAll('Any', ['Global', ...REGIONS]))}
      ${select('platform', 'Platform', withAll('Any', extractUniquePlatforms(feed.list)))}
      ${select('theme', 'Theme', withAll('Any', extractUniqueThemes(feed.list)))}
      ${select('prize', 'Prize', [['all', 'Any'], ['cash', 'Cash'], ['1k', '$1,000+'], ['10k', '$10,000+']])}
      ${select('sort', 'Sort by', [['featured', 'Recommended order'], ['closing', 'Closing soonest'], ['prize', 'Highest prize'], ['title', 'Name']])}
      <div class="filters-footer">
        <label class="check"><input type="checkbox" id="savedOnly" ${f.savedOnly ? 'checked' : ''}> Saved only</label>
        <button class="btn compact" id="reset">Reset filters</button>
      </div>
    </div>
    <p class="muted small" id="count" role="status"></p>
    <div class="grid" id="results"></div>
    <button class="btn wide" id="more">Show more</button>`;
  // Only the results are redrawn while typing, so the search box keeps focus
  const draw = () => {
    const list = filterAndSortHackathons(feed.list, view.filters, state.saved);
    $('#count', body).textContent = `${list.length} events${updated ? ` · Updated ${updated}` : ''}`;
    $('#results', body).innerHTML = list.slice(0, view.limit).map((h) => eventCard(h)).join('')
      || '<p class="empty">No events match. Reset the filters or try another word.</p>';
    $('#more', body).hidden = list.length <= view.limit;
    bindCards($('#results', body), draw);
  };
  $('#search', body).addEventListener('input', (e) => { view.filters.search = e.target.value; view.limit = 24; draw(); });
  $('#toggle', body).addEventListener('click', () => { view.open = !view.open; renderAll(body, updated); });
  $('#reset', body).addEventListener('click', () => { view.filters = { ...DEFAULT_FILTERS }; renderAll(body, updated); });
  $('#savedOnly', body).addEventListener('change', (e) => { view.filters.savedOnly = e.target.checked; draw(); });
  $('#more', body).addEventListener('click', () => { view.limit += 24; draw(); });
  on(body, '[data-filter]', 'change', (s) => { view.filters[s.dataset.filter] = s.value; view.limit = 24; renderAll(body, updated); });
  draw();
}

function renderForYou(body) {
  const p = state.profile;
  const ready = p.interests.length > 0;
  const picks = ready ? recommend(feed.list, p) : [];
  body.innerHTML = `
    <div class="card form">
      <fieldset><legend>What do you like building?</legend><div class="chips">
        ${Object.keys(INTERESTS).map((i) => `<button class="chip" data-interest="${esc(i)}" aria-pressed="${p.interests.includes(i)}">${esc(i)}</button>`).join('')}
      </div></fieldset>
      <label>Experience<select id="experience">${[['new', 'First hackathons'], ['some', 'A few done'], ['pro', 'Experienced']]
        .map(([v, t]) => `<option value="${v}" ${p.experience === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      <label>Your region<select id="region"><option value="">Not set</option>${REGIONS.map((r) => `<option ${p.region === r ? 'selected' : ''}>${r}</option>`).join('')}</select></label>
    </div>
    <p class="muted small">Ranked in your browser by interests, level, location and time left. Each card shows why.</p>
    <div class="grid">${picks.map((r) => eventCard(r.event, r.reasons)).join('')
      || `<p class="empty">${ready ? 'No good matches right now.' : 'Pick at least one interest to see matches.'}</p>`}</div>`;
  const update = () => { save(); renderForYou(body); };
  on(body, '[data-interest]', 'click', (b) => {
    const i = b.dataset.interest;
    p.interests = p.interests.includes(i) ? p.interests.filter((x) => x !== i) : [...p.interests, i];
    update();
  });
  $('#experience', body).addEventListener('change', (e) => { p.experience = e.target.value; update(); });
  $('#region', body).addEventListener('change', (e) => { p.region = e.target.value; update(); });
  bindCards(body, () => renderForYou(body));
}
