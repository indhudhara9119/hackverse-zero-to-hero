import { MODULES } from '../curriculum.js';
import { feed } from '../events-data.js';
import { state } from '../store.js';
import { esc } from '../ui.js';
import { eventCard, bindCards } from './card.js';

export function render(el) {
  const done = state.completed.length;
  const totalLessons = MODULES.length;
  const pct = Math.round((done / totalLessons) * 100);
  const xp = done * 100 + Object.keys(state.quiz).length * 25;
  const r = 35;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - pct / 100);
  const next = MODULES.find((m) => !state.completed.includes(m.id)) || MODULES[0];
  const soon = feed.list.filter((h) => h.status === 'open' && h.daysLeft >= 2).sort((a, b) => a.daysLeft - b.daysLeft).slice(0, 3);
  const eventCountHtml = feed.loading ? '<span class="sk-val" aria-label="Loading"></span>' : String(feed.list.length);

  el.innerHTML = `
    <section class="hero-card">
      <div>
        <div class="hero-eyebrow"><span class="status-dot" aria-hidden="true"></span>FREE NATIONAL HACKATHON PREP</div>
        <h1 class="hero-title" tabindex="-1">Go from first hackathon to finished demo.</h1>
        <p class="hero-sub">Short battle-tested lessons, live open events, and practical planning tools before the deadline. Zero sign-up required.</p>
        <div class="row">
          <a class="btn primary" href="#/academy/${next.id}">${done ? 'Continue learning →' : 'Start learning →'}</a>
          <a class="btn" href="#/events">Find a hackathon</a>
        </div>
      </div>
      <aside class="hud-card" aria-label="Readiness overview">
        <div class="hud-head">
          <div class="ring-wrap">
            <svg class="ring-svg" viewBox="0 0 84 84" aria-hidden="true">
              <defs>
                <linearGradient id="hudGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stop-color="#FCAF45"/>
                  <stop offset="28%" stop-color="#F77737"/>
                  <stop offset="56%" stop-color="#E1306C"/>
                  <stop offset="80%" stop-color="#C13584"/>
                  <stop offset="100%" stop-color="#833AB4"/>
                </linearGradient>
              </defs>
              <circle class="ring-bg" cx="42" cy="42" r="${r}"/>
              <circle class="ring-fg" cx="42" cy="42" r="${r}" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}" stroke-linecap="round"/>
            </svg>
            <span class="ring-label">${pct}%</span>
          </div>
          <div>
            <div class="hud-title">Readiness Score</div>
            <div class="hud-xp">${xp} XP</div>
          </div>
        </div>
        <div class="hud-stats">
          <div><b>${done}/${totalLessons}</b><span>Lessons</span></div>
          <div><b>${eventCountHtml}</b><span>Live events</span></div>
          <div><b>${state.saved.length}</b><span>Saved</span></div>
        </div>
      </aside>
    </section>

    <div class="section-head"><h2>Next lesson</h2><a href="#/academy">All ${totalLessons} lessons →</a></div>
    <a class="card link-card next-lesson" href="#/academy/${next.id}">
      <div class="next-lesson-meta">
        <strong>${next.num}. ${esc(next.title)}</strong>
        <span class="muted small">${esc(next.summary)}</span>
      </div>
      <span class="next-lesson-arrow">Open →</span>
    </a>

    ${soon.length ? `<div class="section-head"><h2>Closing soon</h2><a href="#/events">See all →</a></div>
    <div class="grid">${soon.map((h) => eventCard(h)).join('')}</div>` : ''}`;
  bindCards(el, () => render(el));
}
