import { MODULES } from '../curriculum.js';
import { feed } from '../events-data.js';
import { state } from '../store.js';
import { esc } from '../ui.js';
import { eventCard, bindCards } from './card.js';

export function render(el) {
  const done = state.completed.length;
  const next = MODULES.find((m) => !state.completed.includes(m.id)) || MODULES[0];
  const soon = feed.list.filter((h) => h.status === 'open' && h.daysLeft >= 2).sort((a, b) => a.daysLeft - b.daysLeft).slice(0, 3);
  el.innerHTML = `
    <section class="hero">
      <p class="eyebrow">Free hackathon prep</p>
      <h1 tabindex="-1">Go from first hackathon to finished demo.</h1>
      <p>Short lessons, open events and the tools you need before the deadline. No sign-up needed.</p>
      <div class="row">
        <a class="btn primary" href="#/academy/${next.id}">${done ? 'Continue learning' : 'Start learning'}</a>
        <a class="btn" href="#/events">Find a hackathon</a>
      </div>
    </section>
    <div class="stats">
      <div><b>${done}/${MODULES.length}</b><span>Lessons done</span></div>
      <div><b>${feed.loading ? '…' : feed.list.length}</b><span>Open and upcoming events</span></div>
      <div><b>${state.saved.length}</b><span>Saved events</span></div>
    </div>
    <h2>Next lesson</h2>
    <a class="card link-card" href="#/academy/${next.id}">
      <strong>${next.num}. ${esc(next.title)}</strong><span class="muted">${esc(next.summary)}</span>
    </a>
    ${soon.length ? `<div class="section-head"><h2>Closing soon</h2><a href="#/events">See all</a></div>
    <div class="grid">${soon.map((h) => eventCard(h)).join('')}</div>` : ''}`;
  bindCards(el, () => render(el));
}
