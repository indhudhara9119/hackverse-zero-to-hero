import { SUBMISSION_CHECKLIST, STACK_FINDER, FREE_APIS, generateTimeline } from '../tools.js';
import { state, save } from '../store.js';
import { $, $$, esc, safeUrl, on, copy, pageHead } from '../ui.js';

const TOOLS = [['idea', 'Idea score'], ['timeline', 'Timeline'], ['pitch', 'Pitch'], ['checklist', 'Checklist'], ['readme', 'README'], ['stacks', 'Stacks']];
let tool = 'idea';
let timer = { left: 180, id: null };
const draft = (k, fallback = '') => state.drafts[k] ?? fallback;
const field = (k, label, area = false) => `<label>${label}${area
  ? `<textarea data-draft="${k}" rows="3">${esc(draft(k))}</textarea>`
  : `<input data-draft="${k}" value="${esc(draft(k))}">`}</label>`;
const clock = () => `${Math.floor(timer.left / 60)}:${String(timer.left % 60).padStart(2, '0')}`;

export function scoreIdea(values) {
  const total = values.reduce((a, b) => a + Number(b), 0);
  return { total, verdict: total >= 16 ? 'Strong. Start building.' : total >= 12 ? 'Promising. Fix your weakest score.' : 'Rethink or narrow the idea.' };
}

export function readmeText(d) {
  return `# ${d.rName || 'Project name'}\n\n## Problem\n${d.rProblem || '-'}\n\n## Solution\n${d.rSolution || '-'}\n\n## Tech stack\n${d.rStack || '-'}\n\n## How to run\n\`\`\`\n${d.rRun || 'npm install && npm start'}\n\`\`\`\n`;
}

const panels = {
  idea: () => `<div class="card form">${field('iName', 'Idea')}${field('iUser', 'Who has this problem?')}
    ${[['sImpact', 'Impact'], ['sWow', 'Wow factor'], ['sFeas', 'Can you build it in time?'], ['sClear', 'Clear in 10 seconds?']]
      .map(([k, l]) => `<label>${l}<span class="range"><input type="range" min="1" max="5" data-draft="${k}" value="${draft(k, 3)}"><output>${draft(k, 3)}</output></span></label>`).join('')}
    <p class="result" id="score" role="status"></p></div>`,
  timeline: () => `<div class="card form"><label>Hackathon length<select data-draft="hours">${[12, 24, 36, 48, 72]
      .map((h) => `<option value="${h}" ${Number(draft('hours', 24)) === h ? 'selected' : ''}>${h} hours</option>`).join('')}</select></label></div>
    <ol class="timeline">${generateTimeline(draft('hours', 24)).map((s) => `<li class="card"><span class="tag">Hour ${s.start}–${s.end}</span><strong>${esc(s.phase)}</strong><span class="muted">${esc(s.detail)}</span></li>`).join('')}</ol>`,
  pitch: () => `<div class="card center"><p class="clock" role="timer">${clock()}</p><div class="row center"><button class="btn primary" id="start">${timer.id ? 'Pause' : 'Start'}</button><button class="btn" id="resetTimer">Reset</button></div></div>
    <div class="card form">${field('pName', 'Project')}${field('pProblem', 'Problem', true)}${field('pSolution', 'Solution', true)}</div>
    <div class="section-head"><h2>Script</h2><button class="btn" data-copy>Copy</button></div><pre id="out"></pre>`,
  checklist: () => `<div class="card">${SUBMISSION_CHECKLIST.map((c) => `<label class="check"><input type="checkbox" data-check="${c.id}" ${state.checklist.includes(c.id) ? 'checked' : ''}> <span>${esc(c.text.replace(/`/g, ''))}</span></label>`).join('')}</div>`,
  readme: () => `<div class="card form">${field('rName', 'Project name')}${field('rProblem', 'Problem', true)}${field('rSolution', 'Solution', true)}${field('rStack', 'Tech stack')}${field('rRun', 'How to run')}</div>
    <div class="section-head"><h2>Preview</h2><button class="btn" data-copy>Copy</button></div><pre id="out"></pre>`,
  stacks: () => `<h2>Starter stacks</h2><div class="grid-stacks">${STACK_FINDER.map((s) => `<div class="card"><span class="tag">${esc(s.track)}</span><h3>${esc(s.name)}</h3><p class="muted small">${esc(s.frontend)} · ${esc(s.backend)} · ${esc(s.db)} · ${esc(s.host)}</p></div>`).join('')}</div>
    <h2>Useful services</h2><p class="muted small">Free tiers change. Check current limits before the event.</p>
    <div class="grid-services">${FREE_APIS.map((a) => `<a class="card link-card" href="${safeUrl(a.url)}" target="_blank" rel="noopener"><strong>${esc(a.name)} ↗</strong><span class="muted small">${esc(a.category)}</span></a>`).join('')}</div>`,
};

function update(el) {
  const d = state.drafts;
  if (tool === 'idea') {
    const { total, verdict } = scoreIdea(['sImpact', 'sWow', 'sFeas', 'sClear'].map((k) => draft(k, 3)));
    $('#score', el).textContent = `${total} / 20 — ${verdict}`;
  }
  if (tool === 'readme') $('#out', el).textContent = readmeText(d);
  if (tool === 'pitch') {
    $('#out', el).textContent = `0:00 Hook — ${d.pProblem || 'the problem, with one real example'}\n0:30 Solution — ${d.pName || 'Project'}: ${d.pSolution || 'one sentence'}\n1:00 Live demo\n2:15 How it works\n2:40 What is next, and thank you`;
  }
}

export function render(el) {
  el.innerHTML = `${pageHead('Toolkit', 'Your text is saved on this device.')}
    <div class="tabs scroll" role="group" aria-label="Tools">${TOOLS.map(([id, l]) => `<button data-tool="${id}" aria-pressed="${tool === id}">${l}</button>`).join('')}</div>
    ${panels[tool]()}`;
  on(el, '[data-tool]', 'click', (b) => { tool = b.dataset.tool; render(el); });
  on(el, '[data-draft]', 'input', (input) => {
    state.drafts[input.dataset.draft] = input.value;
    save();
    if (input.type === 'range') input.nextElementSibling.textContent = input.value;
    if (input.dataset.draft === 'hours') render(el);
    else update(el);
  });
  on(el, '[data-check]', 'change', (box) => {
    state.checklist = $$('[data-check]:checked', el).map((x) => x.dataset.check);
    save();
  });
  on(el, '[data-copy]', 'click', () => copy($('#out', el).textContent));
  $('#start', el)?.addEventListener('click', (e) => {
    if (timer.id) { clearInterval(timer.id); timer.id = null; }
    else {
      timer.id = setInterval(() => {
        timer.left = Math.max(0, timer.left - 1);
        const c = document.querySelector('.clock');
        if (c) c.textContent = clock();
        if (!timer.left) {
          clearInterval(timer.id);
          timer.id = null;
          const b = document.getElementById('start');
          if (b) b.textContent = 'Start';
        }
      }, 1000);
    }
    e.target.textContent = timer.id ? 'Pause' : 'Start';
  });
  $('#resetTimer', el)?.addEventListener('click', () => { clearInterval(timer.id); timer = { left: 180, id: null }; render(el); });
  update(el);
}
