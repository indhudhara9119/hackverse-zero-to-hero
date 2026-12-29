import { MODULES, LEVELS } from '../curriculum.js';
import { state, save } from '../store.js';
import { $, esc, inline, on, copy, pageHead } from '../ui.js';

const levelLabel = (id) => LEVELS.find((l) => l.id === id)?.label || '';

export function render(el, lessonId) {
  const lesson = MODULES.find((m) => m.id === lessonId);
  if (!lesson) return renderList(el);
  const i = MODULES.indexOf(lesson);
  const prev = MODULES[i - 1];
  const next = MODULES[i + 1];
  const picked = state.quiz[lesson.id];
  const list = (items) => `<ul>${items.map((t) => `<li>${inline(t)}</li>`).join('')}</ul>`;
  const done = state.completed.includes(lesson.id);
  el.innerHTML = `
    <a class="back" href="#/academy">← All lessons</a>
    <article class="lesson">
      <p class="muted small mono">Lesson ${lesson.num} of ${MODULES.length} · ${esc(levelLabel(lesson.level))} · ${esc(lesson.duration)}</p>
      <h1 tabindex="-1">${esc(lesson.title)}</h1>
      <p class="lead">${inline(lesson.summary)}</p>
      <h2>What you will learn</h2>${list(lesson.objectives)}
      <h2>Details</h2>${list(lesson.deepDive)}
      <div class="two">
        <div class="card"><h3>Do</h3>${list(lesson.dos)}</div>
        <div class="card"><h3>Avoid</h3>${list(lesson.donts)}</div>
      </div>
      <div class="snippet-head"><h2>${esc(lesson.templateTitle)}</h2><button class="btn compact" id="copyTpl">Copy</button></div>
      <pre>${esc(lesson.template)}</pre>
      <h2>Quick check</h2>
      <fieldset class="quiz"><legend>${esc(lesson.quiz.question)}</legend>
        ${lesson.quiz.options.map((o, n) => {
          const cls = picked === undefined ? '' : n === lesson.quiz.answer ? 'right' : n === picked ? 'wrong' : '';
          return `<button class="option ${cls}" data-answer="${n}">${esc(o)}</button>`;
        }).join('')}
        ${picked === undefined ? '' : `<p role="status"><strong>${picked === lesson.quiz.answer ? 'Correct.' : 'Not quite.'}</strong> ${esc(lesson.quiz.explanation)}</p>`}
      </fieldset>
      <nav class="lesson-nav" aria-label="Lessons">
        ${prev ? `<a class="btn" href="#/academy/${prev.id}">← Previous</a>` : '<span></span>'}
        <button class="btn primary compact" id="doneBtn" aria-pressed="${done}">${done ? '✓ Completed' : 'Mark as complete'}</button>
        ${next ? `<a class="btn" href="#/academy/${next.id}">Next →</a>` : '<span></span>'}
      </nav>
    </article>`;
  $('#copyTpl', el).addEventListener('click', () => copy(lesson.template));
  on(el, '[data-answer]', 'click', (btn) => {
    state.quiz[lesson.id] = Number(btn.dataset.answer);
    save();
    render(el, lessonId);
  });
  $('#doneBtn', el).addEventListener('click', () => {
    state.completed = done ? state.completed.filter((x) => x !== lesson.id) : [...state.completed, lesson.id];
    save();
    render(el, lessonId);
  });
}

function renderList(el) {
  const pct = Math.round((state.completed.length / MODULES.length) * 100);
  el.innerHTML = `${pageHead('Lessons', `${state.completed.length} of ${MODULES.length} completed · ${pct}%`)}
    <progress max="100" value="${pct}" aria-label="Course progress"></progress>
    ${LEVELS.filter((l) => l.id !== 'all').map((level) => `
      <h2>${esc(level.label)}</h2>
      <div class="list">${MODULES.filter((m) => m.level === level.id).map((m) => `
        <a class="card lesson-row" href="#/academy/${m.id}">
          <span class="num ${state.completed.includes(m.id) ? 'done' : ''}">${state.completed.includes(m.id) ? '✓' : m.num}</span>
          <span><strong>${esc(m.title)}</strong><span class="muted small mono">${esc(m.duration)}</span></span>
        </a>`).join('')}</div>`).join('')}`;
}
