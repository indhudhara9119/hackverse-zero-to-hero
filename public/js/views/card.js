import { state, save } from '../store.js';
import { esc, safeUrl, on } from '../ui.js';

export function eventCard(h, reasons = []) {
  const saved = state.saved.includes(h.id);
  return `<article class="card event">
    <div class="row between">
      <span class="tag ${h.status === 'open' ? 'ok' : ''}">${h.status === 'open' ? 'Open' : 'Upcoming'}</span>
      <span class="muted small">${esc(h.platform)}${h.verifiedLive === false ? ' · hand-picked' : ''}</span>
    </div>
    <h3>${esc(h.title)}</h3>
    <p class="muted small">${esc(h.mode)}${h.mode === 'Online' ? '' : ` · ${esc(h.location)}`}</p>
    <dl>
      <div><dt>Deadline</dt><dd>${esc(h.timeLeft || h.dates)}</dd></div>
      <div><dt>Prize</dt><dd>${esc(h.prizeText || 'See event page')}</dd></div>
      <div><dt>Dates</dt><dd>${esc(h.dates)}</dd></div>
    </dl>
    ${reasons.length ? `<ul class="reasons">${reasons.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>` : ''}
    <div class="row card-actions">
      <a class="btn primary" href="${safeUrl(h.url)}" target="_blank" rel="noopener">Event page ↗</a>
      <button class="btn" data-save="${esc(h.id)}" aria-pressed="${saved}">${saved ? '★ Saved' : '☆ Save'}</button>
    </div>
  </article>`;
}

export function bindCards(el, rerender) {
  on(el, '[data-save]', 'click', (btn) => {
    const id = btn.dataset.save;
    state.saved = state.saved.includes(id) ? state.saved.filter((x) => x !== id) : [...state.saved, id];
    save();
    rerender();
  });
}
