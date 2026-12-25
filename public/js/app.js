import { LANGUAGES, getLangInfo, t, applyLanguageToDOM } from './i18n.js';
import { LEVELS, MODULES, getLevelInfo } from './curriculum.js';
import { getWelcomeMessage, askMentorAgent } from './agent.js';
import {
  DEFAULT_FILTERS,
  fetchLiveHackathons,
  extractUniqueThemes,
  filterAndSortHackathons,
  countActiveFilters,
  refreshDates,
} from './hackathons.js';
import { SUBMISSION_CHECKLIST, STACK_FINDER, FREE_APIS, generateTimeline } from './tools.js';

const STORAGE_KEY = 'hackverse_state_v1';

const defaultState = {
  lang: 'en',
  onboarded: false,
  theme: 'dark',
  view: 'home',
  completedModules: [],
  quizAnswers: {},
  savedHackathons: [],
  checklist: {},
  activeModuleId: MODULES[0].id,
  academyLevel: 'all',
  toolkitTab: 'validator',
  timelineHours: 24,
  stackFilter: 'All',
  filters: { ...DEFAULT_FILTERS },
  messages: [],
  drafts: {},
  filtersOpen: false,
  llmConfig: {
    enabled: false,
    provider: 'gemini',
    apiKey: '',
    model: 'gemini-3.6-flash',
    endpoint: '',
  },
  perms: {
    mic: 'prompt',
    notifications: 'prompt',
    clipboard: 'granted',
    externalLinks: true,
  },
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultState);
    const parsed = JSON.parse(raw);
    if (parsed.llmConfig?.model?.startsWith('gemini-2.0')) parsed.llmConfig.model = 'gemini-3.6-flash';
    // Quiz options were reordered, so old picks no longer match
    if (parsed.quizVersion !== 2) parsed.quizAnswers = {};
    if (parsed.lang && !LANGUAGES.some((l) => l.code === parsed.lang)) {
      parsed.lang = 'en';
      parsed.messages = [];
    }
    return {
      ...structuredClone(defaultState),
      ...parsed,
      quizVersion: 2,
      filters: { ...DEFAULT_FILTERS, ...(parsed.filters || {}) },
      llmConfig: { ...defaultState.llmConfig, ...(parsed.llmConfig || {}) },
      perms: { ...defaultState.perms, ...(parsed.perms || {}) },
    };
  } catch {
    return structuredClone(defaultState);
  }
}

let state = loadState();
let liveData = { hackathons: [], meta: null, loading: true, error: null };
let pitchTimer = { seconds: 180, running: false, intervalId: null };
let speechRec = null;
let isListening = false;

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderMarkdown(md) {
  let html = esc(md || '');
  // Code blocks
  html = html.replace(/```[\s\S]*?```/g, (block) => {
    const inner = block.replace(/^```[^\n]*\n?/, '').replace(/```$/, '');
    return `<pre><code>${inner}</code></pre>`;
  });
  // Headings
  html = html.replace(/^####\s+(.+)$/gm, '<h4>$1</h4>');
  html = html.replace(/^###\s+(.+)$/gm, '<h4>$1</h4>');
  // Bold & italic
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  // Inline code
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
  // Links (safe http/https only)
  html = html.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  // Horizontal rule
  html = html.replace(/^---$/gm, '<hr style="border:none;border-top:1px solid var(--border);margin:10px 0" />');
  // Blockquotes
  html = html.replace(/^&gt;\s+(.+)$/gm, '<div style="padding:8px 12px;border-inline-start:3px solid var(--primary);background:var(--primary-soft);border-radius:8px;margin:6px 0">$1</div>');
  // Lists
  html = html.replace(/(?:^- .+(?:\n|$))+/gm, (match) => {
    const items = match
      .trim()
      .split('\n')
      .map((line) => `<li>${line.replace(/^- /, '')}</li>`)
      .join('');
    return `<ul>${items}</ul>`;
  });
  html = html.replace(/(?:^\d+\.\s+.+(?:\n|$))+/gm, (match) => {
    const items = match
      .trim()
      .split('\n')
      .map((line) => `<li>${line.replace(/^\d+\.\s+/, '')}</li>`)
      .join('');
    return `<ol>${items}</ol>`;
  });
  // Line breaks
  html = html.replace(/\n{2,}/g, '<br/><br/>').replace(/\n/g, '<br/>');
  return html;
}

function showToast(msg, type = 'info') {
  const container = document.getElementById('toastContainer');
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 0.25s';
    setTimeout(() => el.remove(), 260);
  }, 3000);
}

async function copyText(text, successMsg = 'Copied to clipboard!') {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMsg, 'success');
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast(successMsg, 'success');
  }
}

function speakText(text) {
  if (!('speechSynthesis' in window)) {
    showToast('Speech synthesis not supported in this browser.', 'warning');
    return;
  }
  window.speechSynthesis.cancel();
  const clean = String(text).replace(/[#*`>_]/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  const utter = new SpeechSynthesisUtterance(clean.slice(0, 900));
  utter.lang = getLangInfo(state.lang).speech;
  utter.rate = 1.0;
  window.speechSynthesis.speak(utter);
  showToast('🔊 Reading aloud...', 'info');
}

function getRank(completedCount) {
  if (completedCount >= 14) return 'Level 5 · Hackathon Grandmaster';
  if (completedCount >= 11) return 'Level 4 · Pro Winner';
  if (completedCount >= 8) return 'Level 3 · Strategist';
  if (completedCount >= 5) return 'Level 2 · Confident Builder';
  if (completedCount >= 2) return 'Level 1 · Rookie Hacker';
  return 'Level 0 · Curious Beginner';
}

function updateSidebarStats() {
  const done = state.completedModules.length;
  const pct = Math.round((done / MODULES.length) * 100);
  const xp = done * 100;

  document.getElementById('userRankLabel').textContent = getRank(done);
  document.getElementById('userXpLabel').textContent = `${xp} XP`;
  document.getElementById('overallProgressFill').style.width = `${pct}%`;
  document.getElementById('completedCountLabel').textContent = `${done} / ${MODULES.length} modules`;
  document.getElementById('savedCountLabel').textContent = `${state.savedHackathons.length} saved`;

  // Permissions pill status dot
  const permDot = document.getElementById('permDot');
  const notifGranted = typeof Notification !== 'undefined' && Notification.permission === 'granted';
  if (notifGranted || state.perms.mic === 'granted') {
    permDot.classList.add('granted');
  } else {
    permDot.classList.remove('granted');
  }
}

function populateLanguageSelects() {
  const optionsHtml = LANGUAGES.map(
    (l) => `<option value="${l.code}">${l.flag} ${l.native} (${l.name})</option>`
  ).join('');
  const s1 = document.getElementById('sidebarLangSelect');
  const s2 = document.getElementById('topbarLangSelect');
  s1.innerHTML = optionsHtml;
  s2.innerHTML = optionsHtml;
  s1.value = state.lang;
  s2.value = state.lang;
}

function setLanguage(langCode, announce = true) {
  if (!LANGUAGES.some((l) => l.code === langCode)) return;
  state.lang = langCode;
  if (state.messages.length <= 1) {
    state.messages = [getWelcomeMessage(langCode)];
  }
  saveState();
  applyLanguageToDOM(langCode);
  document.getElementById('sidebarLangSelect').value = langCode;
  document.getElementById('topbarLangSelect').value = langCode;
  renderAllViews();
  if (announce) {
    const info = getLangInfo(langCode);
    showToast(`${info.flag} Language switched to ${info.native}`, 'success');
  }
}

function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
  const btn = document.getElementById('themeToggleBtn');
  btn.textContent = state.theme === 'dark' ? '🌙' : '☀️';
}

function switchView(viewName, skipHash = false) {
  state.view = viewName;
  saveState();
  document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
  const target = document.getElementById(`view-${viewName}`);
  if (target) target.classList.add('active');
  document.querySelectorAll('.nav-item').forEach((b) => {
    b.classList.toggle('active', b.dataset.view === viewName);
  });
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('fabMentor').classList.toggle('hidden', viewName === 'mentor');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (!skipHash) {
    window.location.hash = viewName;
  }
  renderCurrentView();
}

function renderCurrentView() {
  updateSidebarStats();
  switch (state.view) {
    case 'home':
      renderHome();
      break;
    case 'academy':
      renderAcademy();
      break;
    case 'hackathons':
      renderHackathons();
      break;
    case 'mentor':
      renderMentor();
      break;
    case 'toolkit':
      renderToolkit();
      break;
    case 'permissions':
      renderPermissions();
      break;
  }
}

function renderAllViews() {
  updateSidebarStats();
  renderHome();
  renderAcademy();
  renderHackathons();
  renderMentor();
  renderToolkit();
  renderPermissions();
}

/* ================= HOME VIEW ================= */
function renderHome() {
  const el = document.getElementById('view-home');
  const done = state.completedModules.length;
  const pct = Math.round((done / MODULES.length) * 100);
  const nextMod = MODULES.find((m) => !state.completedModules.includes(m.id)) || MODULES[0];
  const nextSummary = nextMod.summaryLocal?.[state.lang] || nextMod.summary;

  const closingSoon = [...liveData.hackathons]
    .filter((h) => h.status === 'open')
    .sort((a, b) => (a.daysLeft ?? 999) - (b.daysLeft ?? 999))
    .slice(0, 4);

  const liveCount = liveData.hackathons.length;

  el.innerHTML = `
    <div class="hero-banner">
      <div class="hero-eyebrow">${esc(t(state.lang, 'heroEyebrow'))}</div>
      <h1 class="hero-title">${esc(t(state.lang, 'heroTitle'))}</h1>
      <p class="hero-desc">${esc(t(state.lang, 'heroDesc'))}</p>
      <div class="hero-actions">
        <button class="btn-primary" data-go="academy">${esc(t(state.lang, 'heroBtnStart'))}</button>
        <button class="btn-secondary" data-go="hackathons">🔴 ${esc(t(state.lang, 'heroBtnUpdates'))}</button>
        <button class="btn-secondary" data-go="mentor">🤖 ${esc(t(state.lang, 'heroBtnMentor'))}</button>
      </div>
    </div>

    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-val">${MODULES.length}</div>
        <div class="stat-label">${esc(t(state.lang, 'statModules'))}</div>
      </div>
      <div class="stat-card">
        <div class="stat-val">${liveData.loading ? '…' : liveCount}</div>
        <div class="stat-label">${esc(t(state.lang, 'statLive'))}</div>
      </div>
      <div class="stat-card">
        <div class="stat-val">${LANGUAGES.length}</div>
        <div class="stat-label">${esc(t(state.lang, 'statLangs'))}</div>
      </div>
      <div class="stat-card">
        <div class="stat-val">${pct}%</div>
        <div class="stat-label">${esc(t(state.lang, 'statProgress'))}</div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">${esc(t(state.lang, 'featuredPath'))}</h3>
          <span class="badge badge-primary">${esc(getLevelInfo(nextMod.level).label)}</span>
        </div>
        <div style="display:flex;gap:14px;align-items:flex-start">
          <div style="font-size:32px;line-height:1">${nextMod.icon}</div>
          <div>
            <div style="font-weight:700;font-size:17px;margin-bottom:5px">Module ${nextMod.num}: ${esc(nextMod.title)}</div>
            <p style="margin:0 0 14px;color:var(--text-muted);font-size:13.8px">${esc(nextSummary)}</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button class="btn-primary-sm" id="homeOpenNextMod">${esc(t(state.lang, 'continueBtn'))} →</button>
              <button class="btn-ghost-sm" id="homeAskNextMod">🤖 ${esc(t(state.lang, 'askAboutLesson'))}</button>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">${esc(t(state.lang, 'quickActions'))}</h3>
          <span class="badge badge-accent">${esc(getLangInfo(state.lang).flag)} ${esc(getLangInfo(state.lang).native)}</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:9px">
          <button class="mentor-mode-btn" data-prompt="Explain hackathons from zero">🌱 Teach Me From Zero</button>
          <button class="mentor-mode-btn" data-prompt="Give me 3 winning hackathon ideas">💡 Brainstorm Ideas</button>
          <button class="mentor-mode-btn" data-prompt="Build a 24-hour timeline">⏱️ Build 24h Timeline</button>
          <button class="mentor-mode-btn" data-prompt="Write my 3-minute pitch script">🎤 3-Min Pitch Script</button>
          <button class="mentor-mode-btn" data-prompt="Recommend beginner hackathons open now">🔴 Find Open Events</button>
          <button class="mentor-mode-btn" data-prompt="Quiz me!">🎯 Quick Quiz Me</button>
        </div>
      </div>
    </div>

    <div class="card" style="margin-top:16px">
      <div class="card-header">
        <h3 class="card-title">⏰ ${esc(t(state.lang, 'closingSoon'))}</h3>
        <button class="btn-ghost-sm" data-go="hackathons">${esc(t(state.lang, 'viewAllUpdates'))}</button>
      </div>
      ${
        liveData.loading
          ? `<p style="color:var(--text-muted)">Loading live hackathon feed…</p>`
          : closingSoon.length
            ? `<div class="grid-2">${closingSoon
                .map(
                  (h) => `
                  <div style="padding:13px;border-radius:12px;border:1px solid var(--border);background:var(--bg-soft);display:flex;justify-content:space-between;gap:12px;align-items:center">
                    <div style="min-width:0">
                      <div style="font-weight:700;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(h.title)}</div>
                      <div style="font-size:12px;color:var(--text-muted);margin-top:3px">
                        ${esc(h.platform)} · ${esc(h.mode)} · <span style="color:var(--warning);font-weight:600">${esc(h.timeLeft)}</span> · ${esc(h.prizeText)}
                      </div>
                    </div>
                    <a class="btn-primary-sm" href="${esc(h.url)}" target="_blank" rel="noopener noreferrer">↗</a>
                  </div>`
                )
                .join('')}</div>`
            : `<p style="color:var(--text-muted)">No live hackathons loaded yet.</p>`
      }
    </div>
  `;

  el.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => switchView(b.dataset.go)));
  el.querySelector('#homeOpenNextMod')?.addEventListener('click', () => {
    state.activeModuleId = nextMod.id;
    switchView('academy');
  });
  el.querySelector('#homeAskNextMod')?.addEventListener('click', () => {
    sendQuickMentorPrompt(`Teach me Module ${nextMod.num}: ${nextMod.title} simply from zero!`);
  });
  el.querySelectorAll('[data-prompt]').forEach((b) =>
    b.addEventListener('click', () => sendQuickMentorPrompt(b.dataset.prompt))
  );
}

/* ================= ACADEMY VIEW ================= */
function renderAcademy() {
  const el = document.getElementById('view-academy');
  const filteredMods =
    state.academyLevel === 'all' ? MODULES : MODULES.filter((m) => m.level === state.academyLevel);

  const active =
    filteredMods.find((m) => m.id === state.activeModuleId) ||
    MODULES.find((m) => m.id === state.activeModuleId) ||
    MODULES[0];
  state.activeModuleId = active.id;

  const isDone = state.completedModules.includes(active.id);
  const idx = MODULES.findIndex((m) => m.id === active.id);
  const prevMod = MODULES[idx - 1];
  const nextMod = MODULES[idx + 1];
  const chosenAnswer = state.quizAnswers[active.id];
  const localIntro = state.lang !== 'en' && active.summaryLocal?.[state.lang];

  el.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">${esc(t(state.lang, 'academyTitle'))}</h1>
        <p class="page-subtitle">${esc(t(state.lang, 'academySubtitle'))}</p>
      </div>
      <span class="badge badge-success">${state.completedModules.length} / ${MODULES.length} Completed</span>
    </div>

    <div class="chip-row">
      ${LEVELS.map(
        (lv) => `
        <button class="chip ${state.academyLevel === lv.id ? 'active' : ''}" data-level="${lv.id}">
          ${lv.icon} ${esc(lv.label)}
        </button>`
      ).join('')}
    </div>

    <div class="academy-layout">
      <div class="module-list">
        ${filteredMods
          .map((m) => {
            const done = state.completedModules.includes(m.id);
            return `
            <button class="module-item ${m.id === active.id ? 'active' : ''} ${done ? 'done' : ''}" data-mod="${m.id}">
              <div class="mod-num">${done ? '✓' : m.num}</div>
              <div style="min-width:0">
                <div style="font-weight:600;font-size:13.2px;line-height:1.3">${m.icon} ${esc(m.title)}</div>
                <div class="mod-meta">${esc(getLevelInfo(m.level).label)} · ${esc(m.duration)}</div>
              </div>
            </button>`;
          })
          .join('')}
      </div>

      <article class="lesson-reader">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:10px">
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <span class="badge badge-primary">Module ${active.num}</span>
            <span class="badge badge-accent">${esc(getLevelInfo(active.level).label)}</span>
            <span class="badge">⏱️ ${esc(active.duration)}</span>
            ${isDone ? `<span class="badge badge-success">${esc(t(state.lang, 'completedBadge'))}</span>` : ''}
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button class="btn-ghost-sm" id="lessonSpeakBtn">🔊 ${esc(t(state.lang, 'listen'))}</button>
            <button class="btn-ghost-sm" id="lessonAskBtn">🤖 ${esc(t(state.lang, 'askAboutLesson'))}</button>
          </div>
        </div>

        <h2 style="font-family:'Space Grotesk',sans-serif;font-size:25px;margin:8px 0 8px">${active.icon} ${esc(active.title)}</h2>
        <p style="color:var(--text-muted);font-size:15px;margin:0 0 12px">${esc(active.summary)}</p>

        ${
          localIntro
            ? `<div style="padding:12px 15px;border-radius:12px;background:var(--primary-soft);border:1px solid rgba(99,102,241,0.3);margin-bottom:14px;font-size:14px">
                <strong>${esc(getLangInfo(state.lang).flag)} ${esc(getLangInfo(state.lang).native)}:</strong> ${esc(localIntro)}
               </div>`
            : ''
        }

        <div class="lesson-section">
          <h3>🎯 What You Will Master</h3>
          <ul class="lesson-list">
            ${active.objectives.map((o) => `<li>${renderMarkdown(o)}</li>`).join('')}
          </ul>
        </div>

        <div class="lesson-section">
          <h3>📘 Deep Dive & Insider Notes</h3>
          <ul class="lesson-list">
            ${active.deepDive.map((d) => `<li>${renderMarkdown(d)}</li>`).join('')}
          </ul>
          <div class="dos-donts">
            <div class="do-box">
              <strong>✅ DO THIS</strong>
              <ul class="lesson-list" style="margin-top:8px">
                ${active.dos.map((d) => `<li>${esc(d)}</li>`).join('')}
              </ul>
            </div>
            <div class="dont-box">
              <strong>⛔ AVOID THIS</strong>
              <ul class="lesson-list" style="margin-top:8px">
                ${active.donts.map((d) => `<li>${esc(d)}</li>`).join('')}
              </ul>
            </div>
          </div>
        </div>

        <div class="lesson-section">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px">
            <h3 style="margin:0">📋 ${esc(active.templateTitle)}</h3>
            <button class="btn-secondary" id="copyTemplateBtn">📋 ${esc(t(state.lang, 'copyTemplate'))}</button>
          </div>
          <pre class="template-box">${esc(active.template)}</pre>
        </div>

        <div class="quiz-card">
          <div style="font-weight:700;font-size:14.5px;margin-bottom:4px">🧠 Knowledge Check Quiz</div>
          <div style="font-size:14px;margin-bottom:8px">${esc(active.quiz.question)}</div>
          ${active.quiz.options
            .map((opt, i) => {
              let cls = 'quiz-option';
              if (chosenAnswer !== undefined) {
                if (i === active.quiz.answer) cls += ' correct';
                else if (i === chosenAnswer) cls += ' wrong';
              }
              return `<button class="${cls}" data-quiz-opt="${i}"><strong>${String.fromCharCode(65 + i)}.</strong> ${esc(opt)}</button>`;
            })
            .join('')}
          ${
            chosenAnswer !== undefined
              ? `<div style="margin-top:10px;font-size:13px;color:${chosenAnswer === active.quiz.answer ? 'var(--success)' : 'var(--warning)'}">
                  ${chosenAnswer === active.quiz.answer ? '🎉 Spot on!' : '💡 Good try!'} ${esc(active.quiz.explanation)}
                 </div>`
              : ''
          }
        </div>

        <div class="lesson-nav-bar">
          <button class="btn-ghost" id="prevModBtn" ${!prevMod ? 'disabled style="opacity:0.4"' : ''}>${esc(t(state.lang, 'prevLesson'))}</button>
          <button class="${isDone ? 'btn-secondary' : 'btn-primary'}" id="toggleCompleteBtn">
            ${isDone ? esc(t(state.lang, 'completedBadge')) : esc(t(state.lang, 'markComplete'))}
          </button>
          <button class="btn-ghost" id="nextModBtn" ${!nextMod ? 'disabled style="opacity:0.4"' : ''}>${esc(t(state.lang, 'nextLesson'))}</button>
        </div>
      </article>
    </div>
  `;

  el.querySelectorAll('[data-level]').forEach((btn) =>
    btn.addEventListener('click', () => {
      state.academyLevel = btn.dataset.level;
      const first = MODULES.find((m) => m.level === state.academyLevel);
      if (first) state.activeModuleId = first.id;
      saveState();
      renderAcademy();
    })
  );
  el.querySelectorAll('[data-mod]').forEach((btn) =>
    btn.addEventListener('click', () => {
      state.activeModuleId = btn.dataset.mod;
      saveState();
      renderAcademy();
      if (window.innerWidth <= 1080) el.querySelector('.lesson-reader')?.scrollIntoView({ block: 'start' });
    })
  );
  el.querySelector('#copyTemplateBtn')?.addEventListener('click', () => copyText(active.template));
  el.querySelector('#lessonSpeakBtn')?.addEventListener('click', () =>
    speakText(`${active.title}. ${localIntro || active.summary}. ${active.objectives.join('. ')}`)
  );
  el.querySelector('#lessonAskBtn')?.addEventListener('click', () =>
    sendQuickMentorPrompt(`Explain Module ${active.num}: ${active.title} with real beginner examples and tips!`)
  );
  el.querySelectorAll('[data-quiz-opt]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const pick = Number(btn.dataset.quizOpt);
      state.quizAnswers[active.id] = pick;
      if (pick === active.quiz.answer && !state.completedModules.includes(active.id)) {
        state.completedModules.push(active.id);
        showToast('🎉 Correct! Module marked complete (+100 XP)', 'success');
      }
      saveState();
      updateSidebarStats();
      renderAcademy();
    })
  );
  el.querySelector('#toggleCompleteBtn')?.addEventListener('click', () => {
    if (isDone) {
      state.completedModules = state.completedModules.filter((id) => id !== active.id);
    } else {
      state.completedModules.push(active.id);
      showToast('🏆 Module completed! +100 XP', 'success');
    }
    saveState();
    updateSidebarStats();
    renderAcademy();
  });
  el.querySelector('#prevModBtn')?.addEventListener('click', () => {
    if (prevMod) {
      state.activeModuleId = prevMod.id;
      saveState();
      renderAcademy();
    }
  });
  el.querySelector('#nextModBtn')?.addEventListener('click', () => {
    if (nextMod) {
      state.activeModuleId = nextMod.id;
      saveState();
      renderAcademy();
    }
  });
}

/* ================= LIVE HACKATHONS VIEW ================= */
function renderHackathons() {
  const el = document.getElementById('view-hackathons');
  const f = state.filters;
  const themes = extractUniqueThemes(liveData.hackathons);
  const filtered = filterAndSortHackathons(liveData.hackathons, f, state.savedHackathons);
  const activeCount = countActiveFilters(f);

  const metaLine = liveData.meta
    ? `Showing ${filtered.length} of ${liveData.hackathons.length} events • Devpost: ${liveData.meta.sources?.devpost === 'live' ? `LIVE (${liveData.meta.sources.devpostCount})` : 'Fallback'} + Curated MLH/Unstop/Devfolio/DoraHacks (${liveData.meta.sources?.curatedCount || 0}) • Last updated: ${new Date(liveData.meta.updatedAt).toLocaleString()}`
    : `Loading live updates…`;

  el.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">🔴 ${esc(t(state.lang, 'updatesTitle'))}</h1>
        <p class="page-subtitle">${esc(t(state.lang, 'updatesSubtitle'))}</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn-secondary" id="refreshFeedBtn">${esc(t(state.lang, 'refreshFeed'))}</button>
        <button class="btn-ghost" id="notifyClosingBtn">🔔 Alert Closing Soon</button>
      </div>
    </div>

    <div class="filters-panel">
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
        <div style="flex:1;min-width:220px">
          <input type="text" class="form-input" id="fSearch" value="${esc(f.search)}" placeholder="${esc(t(state.lang, 'filterSearchPh'))}" />
        </div>
        <button class="chip ${f.savedOnly ? 'active' : ''}" id="fSavedToggle">★ ${esc(t(state.lang, 'filterSavedOnly'))} (${state.savedHackathons.length})</button>
        <button class="chip ${f.freeOnly ? 'active' : ''}" id="fFreeToggle">💚 ${esc(t(state.lang, 'filterFreeOnly'))}</button>
        <button class="chip ${f.status === 'closing-soon' ? 'active' : ''}" id="fClosingToggle">⏰ Closing ≤7d</button>
        <button class="chip ${f.level === 'Beginner Friendly' ? 'active' : ''}" id="fBeginnerToggle">🌱 Beginner Friendly</button>
      </div>

      <button class="chip filters-toggle" id="fMoreToggle" aria-expanded="${state.filtersOpen}">⚙️ ${esc(t(state.lang, 'filtersBtn'))}${activeCount ? ` (${activeCount})` : ''}</button>

      <div class="filters-grid ${state.filtersOpen ? 'open' : ''}">
        <div class="filter-field">
          <label>${esc(t(state.lang, 'filterPlatform'))}</label>
          <select id="fPlatform">
            ${['all', 'Devpost', 'MLH', 'Unstop', 'Devfolio', 'DoraHacks']
              .map((v) => `<option value="${v}" ${f.platform === v ? 'selected' : ''}>${v === 'all' ? 'All Platforms' : v}</option>`)
              .join('')}
          </select>
        </div>

        <div class="filter-field">
          <label>${esc(t(state.lang, 'filterStatus'))}</label>
          <select id="fStatus">
            <option value="all" ${f.status === 'all' ? 'selected' : ''}>All Statuses</option>
            <option value="open" ${f.status === 'open' ? 'selected' : ''}>Open Now</option>
            <option value="upcoming" ${f.status === 'upcoming' ? 'selected' : ''}>Upcoming</option>
            <option value="closing-soon" ${f.status === 'closing-soon' ? 'selected' : ''}>Closing Soon (≤7 days)</option>
          </select>
        </div>

        <div class="filter-field">
          <label>${esc(t(state.lang, 'filterMode'))}</label>
          <select id="fMode">
            ${['all', 'Online', 'In-Person', 'Hybrid']
              .map((v) => `<option value="${v}" ${f.mode === v ? 'selected' : ''}>${v === 'all' ? 'All Modes' : v}</option>`)
              .join('')}
          </select>
        </div>

        <div class="filter-field">
          <label>${esc(t(state.lang, 'filterLevel'))}</label>
          <select id="fLevel">
            ${['all', 'Beginner Friendly', 'Intermediate', 'Advanced']
              .map((v) => `<option value="${v}" ${f.level === v ? 'selected' : ''}>${v === 'all' ? 'All Levels' : v}</option>`)
              .join('')}
          </select>
        </div>

        <div class="filter-field">
          <label>${esc(t(state.lang, 'filterTheme'))}</label>
          <select id="fTheme">
            <option value="all" ${f.theme === 'all' ? 'selected' : ''}>All Themes</option>
            ${themes.map((th) => `<option value="${esc(th)}" ${f.theme === th ? 'selected' : ''}>${esc(th)}</option>`).join('')}
          </select>
        </div>

        <div class="filter-field">
          <label>${esc(t(state.lang, 'filterPrize'))}</label>
          <select id="fPrize">
            <option value="all" ${f.prize === 'all' ? 'selected' : ''}>Any Prize</option>
            <option value="cash" ${f.prize === 'cash' ? 'selected' : ''}>Cash Prize Only</option>
            <option value="1k" ${f.prize === '1k' ? 'selected' : ''}>$1,000+</option>
            <option value="10k" ${f.prize === '10k' ? 'selected' : ''}>$10,000+</option>
            <option value="25k" ${f.prize === '25k' ? 'selected' : ''}>$25,000+</option>
            <option value="50k" ${f.prize === '50k' ? 'selected' : ''}>$50,000+</option>
            <option value="non-monetary" ${f.prize === 'non-monetary' ? 'selected' : ''}>Swag / Non-Monetary</option>
          </select>
        </div>

        <div class="filter-field">
          <label>${esc(t(state.lang, 'filterRegion'))}</label>
          <select id="fRegion">
            ${['all', 'Global', 'India / Asia', 'North America', 'Europe', 'Other']
              .map((v) => `<option value="${v}" ${f.region === v ? 'selected' : ''}>${v === 'all' ? 'All Regions' : v}</option>`)
              .join('')}
          </select>
        </div>

        <div class="filter-field">
          <label>${esc(t(state.lang, 'filterSort'))}</label>
          <select id="fSort">
            <option value="featured" ${f.sort === 'featured' ? 'selected' : ''}>Featured & Open First</option>
            <option value="closing" ${f.sort === 'closing' ? 'selected' : ''}>Closing Soonest</option>
            <option value="prize" ${f.sort === 'prize' ? 'selected' : ''}>Highest Prize Pool</option>
            <option value="participants" ${f.sort === 'participants' ? 'selected' : ''}>Most Participants</option>
            <option value="title" ${f.sort === 'title' ? 'selected' : ''}>Alphabetical (A–Z)</option>
          </select>
        </div>
      </div>
    </div>

    <div class="active-filters-bar">
      <div style="font-size:13px;color:var(--text-muted)">${esc(metaLine)}</div>
      ${
        activeCount > 0
          ? `<button class="btn-danger-sm" id="resetFiltersBtn">✕ ${esc(t(state.lang, 'resetFilters'))} (${activeCount})</button>`
          : ''
      }
    </div>

    ${
      liveData.loading
        ? `<div class="card"><p style="margin:0;color:var(--text-muted)">🔄 Fetching live hackathons from Devpost, MLH, Unstop, Devfolio & DoraHacks…</p></div>`
        : filtered.length === 0
          ? `<div class="card" style="text-align:center;padding:40px">
               <div style="font-size:36px;margin-bottom:8px">🔍</div>
               <p style="color:var(--text-muted);margin:0 0 14px">${esc(t(state.lang, 'noEventsMatch'))}</p>
               <button class="btn-primary-sm" id="emptyResetBtn">${esc(t(state.lang, 'resetFilters'))}</button>
             </div>`
          : `<div class="grid-3">
               ${filtered
                 .map((h) => {
                   const saved = state.savedHackathons.includes(h.id);
                   const urgent = h.status === 'open' && typeof h.daysLeft === 'number' && h.daysLeft <= 7;
                   return `
                   <article class="hack-card">
                     <div class="hack-thumb">
                       ${
                         h.thumbnail
                           ? `<img src="${esc(h.thumbnail)}" alt="${esc(h.title)}" loading="lazy" onerror="this.remove()" />`
                           : `<div class="hack-thumb-placeholder">${esc(h.platform)}</div>`
                       }
                       <div class="hack-overlay-badges">
                         <span class="badge ${h.status === 'open' ? 'badge-success' : 'badge-accent'}" style="backdrop-filter:blur(6px)">
                           ${h.status === 'open' ? '● OPEN' : '◷ UPCOMING'}
                         </span>
                         <span class="badge ${urgent ? 'badge-danger' : 'badge-primary'}" style="backdrop-filter:blur(6px)">
                           ${esc(h.platform)}${h.verifiedLive ? ' · LIVE' : ''}
                         </span>
                       </div>
                     </div>
                     <div class="hack-body">
                       <h3 class="hack-title">${esc(h.title)}</h3>
                       <div class="hack-org">${esc(h.organizer)} · ${esc(h.mode)} (${esc(h.location)})</div>
                       <div class="hack-meta-grid">
                         <div class="hack-meta-item">
                           <span>Prize Pool</span>
                           <strong>${esc(h.prizeText)}</strong>
                         </div>
                         <div class="hack-meta-item">
                           <span>Deadline / Status</span>
                           <strong style="color:${urgent ? 'var(--danger)' : 'var(--text)'}">${esc(h.timeLeft)}</strong>
                         </div>
                         <div class="hack-meta-item">
                           <span>Dates</span>
                           <strong>${esc(h.dates)}</strong>
                         </div>
                         <div class="hack-meta-item">
                           <span>Builders / Level</span>
                           <strong>${h.participants ? h.participants.toLocaleString() : 'Open'} · ${esc(h.level === 'Beginner Friendly' ? 'Beginner' : h.level)}</strong>
                         </div>
                       </div>
                       <div class="hack-themes">
                         ${(h.themes || [])
                           .slice(0, 4)
                           .map(
                             (th) =>
                               `<span class="badge ${/beginner/i.test(th) ? 'badge-success' : ''}">${esc(th)}</span>`
                           )
                           .join('')}
                       </div>
                       <div class="hack-footer">
                         <a class="btn-primary-sm" style="flex:1" href="${esc(h.url)}" target="_blank" rel="noopener noreferrer">${esc(t(state.lang, 'openOfficial'))}</a>
                         <button class="btn-ghost-sm" data-save-hack="${esc(h.id)}" title="Save hackathon">${saved ? '★' : '☆'}</button>
                         <button class="btn-ghost-sm" data-prep-hack="${esc(h.id)}" title="Ask AI for prep plan">🤖</button>
                       </div>
                     </div>
                   </article>`;
                 })
                 .join('')}
             </div>`
    }
  `;

  // Bind filters
  const updateFilter = (key, val) => {
    state.filters[key] = val;
    saveState();
    renderHackathons();
  };

  let searchTimer;
  el.querySelector('#fSearch')?.addEventListener('input', (e) => {
    const val = e.target.value;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.filters.search = val;
      saveState();
      renderHackathons();
      const input = document.getElementById('fSearch');
      if (input) {
        input.focus();
        input.setSelectionRange(val.length, val.length);
      }
    }, 180);
  });

  el.querySelector('#fMoreToggle')?.addEventListener('click', () => {
    state.filtersOpen = !state.filtersOpen;
    saveState();
    renderHackathons();
  });
  el.querySelector('#fPlatform')?.addEventListener('change', (e) => updateFilter('platform', e.target.value));
  el.querySelector('#fStatus')?.addEventListener('change', (e) => updateFilter('status', e.target.value));
  el.querySelector('#fMode')?.addEventListener('change', (e) => updateFilter('mode', e.target.value));
  el.querySelector('#fLevel')?.addEventListener('change', (e) => updateFilter('level', e.target.value));
  el.querySelector('#fTheme')?.addEventListener('change', (e) => updateFilter('theme', e.target.value));
  el.querySelector('#fPrize')?.addEventListener('change', (e) => updateFilter('prize', e.target.value));
  el.querySelector('#fRegion')?.addEventListener('change', (e) => updateFilter('region', e.target.value));
  el.querySelector('#fSort')?.addEventListener('change', (e) => updateFilter('sort', e.target.value));

  el.querySelector('#fSavedToggle')?.addEventListener('click', () => updateFilter('savedOnly', !f.savedOnly));
  el.querySelector('#fFreeToggle')?.addEventListener('click', () => updateFilter('freeOnly', !f.freeOnly));
  el.querySelector('#fClosingToggle')?.addEventListener('click', () =>
    updateFilter('status', f.status === 'closing-soon' ? 'all' : 'closing-soon')
  );
  el.querySelector('#fBeginnerToggle')?.addEventListener('click', () =>
    updateFilter('level', f.level === 'Beginner Friendly' ? 'all' : 'Beginner Friendly')
  );

  const resetAll = () => {
    state.filters = { ...DEFAULT_FILTERS };
    saveState();
    renderHackathons();
  };
  el.querySelector('#resetFiltersBtn')?.addEventListener('click', resetAll);
  el.querySelector('#emptyResetBtn')?.addEventListener('click', resetAll);

  el.querySelector('#refreshFeedBtn')?.addEventListener('click', async () => {
    await loadHackathonsFromServer(true);
    showToast('✅ Live hackathon feed refreshed!', 'success');
  });

  el.querySelector('#notifyClosingBtn')?.addEventListener('click', async () => {
    if (typeof Notification === 'undefined') {
      showToast('Browser notifications not supported.', 'warning');
      return;
    }
    if (Notification.permission !== 'granted') {
      const res = await Notification.requestPermission();
      state.perms.notifications = res;
      saveState();
      updateSidebarStats();
      if (res !== 'granted') {
        showToast('Notification permission denied.', 'warning');
        return;
      }
    }
    const urgent = liveData.hackathons.filter((h) => h.status === 'open' && h.daysLeft <= 7);
    if (urgent.length > 0) {
      new Notification(`HackVerse Alert: ${urgent.length} hackathons closing ≤7 days!`, {
        body: urgent.slice(0, 3).map((u) => `• ${u.title} (${u.timeLeft})`).join('\n'),
      });
      showToast('🔔 Desktop deadline alert sent!', 'success');
    } else {
      showToast('No urgent hackathons closing within 7 days right now.', 'info');
    }
  });

  el.querySelectorAll('[data-save-hack]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const id = btn.dataset.saveHack;
      if (state.savedHackathons.includes(id)) {
        state.savedHackathons = state.savedHackathons.filter((x) => x !== id);
        showToast('Removed from saved events.', 'info');
      } else {
        state.savedHackathons.push(id);
        showToast('★ Event saved!', 'success');
      }
      saveState();
      updateSidebarStats();
      renderHackathons();
    })
  );

  el.querySelectorAll('[data-prep-hack]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const h = liveData.hackathons.find((x) => x.id === btn.dataset.prepHack);
      if (h) {
        sendQuickMentorPrompt(
          `Build a winning game plan, idea suggestions, and 24-hour timeline for "${h.title}" (${h.platform}, ${h.mode}, themes: ${(h.themes || []).join(', ')}, level: ${h.level})!`
        );
      }
    })
  );
}

/* ================= AI MENTOR VIEW ================= */
function renderMentor() {
  const el = document.getElementById('view-mentor');
  if (!state.messages.length) {
    state.messages = [getWelcomeMessage(state.lang)];
  }
  const langInfo = getLangInfo(state.lang);
  const usingLiveLLM = state.llmConfig.enabled && state.llmConfig.apiKey;

  el.innerHTML = `
    <div class="page-header" style="margin-bottom:14px">
      <div>
        <h1 class="page-title">🤖 ${esc(t(state.lang, 'mentorTitle'))}</h1>
        <p class="page-subtitle">${esc(t(state.lang, 'mentorSubtitle'))}</p>
      </div>
      <span class="badge ${usingLiveLLM ? 'badge-success' : 'badge-primary'}">
        ${usingLiveLLM ? `● Live AI (${esc(state.llmConfig.provider)})` : '● Instant Built-in Expert'}
      </span>
    </div>

    <div class="mentor-layout">
      <div class="mentor-sidebar">
        <div style="font-size:11.5px;font-weight:700;color:var(--text-soft);text-transform:uppercase;letter-spacing:0.05em">Quick Modes</div>
        <button class="mentor-mode-btn" data-mp="Explain hackathons from zero">🌱 Explain From Zero (0)</button>
        <button class="mentor-mode-btn" data-mp="Give me 3 winning hackathon ideas">💡 Brainstorm Winning Ideas</button>
        <button class="mentor-mode-btn" data-mp="Build a 24-hour timeline">⏱️ Build 24h / 48h Plan</button>
        <button class="mentor-mode-btn" data-mp="What is the best free tech stack for beginners?">🧱 Pick Free Tech Stack</button>
        <button class="mentor-mode-btn" data-mp="Write my 3-minute pitch script">🎤 3-Min Pitch Formula</button>
        <button class="mentor-mode-btn" data-mp="How do judges score projects and sponsor tracks?">🏆 Winning & Sponsor Strategy</button>
        <button class="mentor-mode-btn" data-mp="Recommend beginner hackathons open now">🔴 Find Live Events</button>
        <button class="mentor-mode-btn" data-mp="Quiz me!">🎯 Interactive Quiz</button>
        <hr style="border:none;border-top:1px solid var(--border);margin:6px 0;width:100%" />
        <button class="btn-ghost-sm" id="mentorConfigKeyBtn">⚙️ ${usingLiveLLM ? 'Manage Live AI Key' : 'Connect Live AI Key'}</button>
        <button class="btn-ghost-sm" id="mentorClearBtn">🗑️ ${esc(t(state.lang, 'clearChat'))}</button>
      </div>

      <div class="chat-panel">
        <div class="chat-header">
          <div style="display:flex;align-items:center;gap:10px">
            <span style="font-size:22px">🤖</span>
            <div>
              <div style="font-weight:700;font-size:14.5px">HackVerse 0→Hero Mentor</div>
              <div style="font-size:12px;color:var(--text-muted)">Speaking ${esc(langInfo.flag)} ${esc(langInfo.native)} (${esc(langInfo.name)})</div>
            </div>
          </div>
          <span class="badge badge-accent">${state.messages.length} msgs</span>
        </div>

        <div class="chat-messages" id="chatMessages">
          ${state.messages
            .map(
              (m, idx) => `
              <div class="msg ${m.role}">
                <div class="msg-bubble">${renderMarkdown(m.content)}</div>
                ${
                  m.role === 'assistant'
                    ? `<div class="msg-actions">
                         <button class="btn-ghost-sm" data-speak-idx="${idx}">🔊 ${esc(t(state.lang, 'listen'))}</button>
                         <button class="btn-ghost-sm" data-copy-idx="${idx}">📋 Copy</button>
                       </div>
                       ${
                         Array.isArray(m.followups) && m.followups.length && idx === state.messages.length - 1
                           ? `<div class="followups">
                                ${m.followups.map((fu) => `<button class="chip" data-followup="${esc(fu)}">${esc(fu)}</button>`).join('')}
                              </div>`
                           : ''
                       }`
                    : ''
                }
              </div>`
            )
            .join('')}
        </div>

        <div class="chat-composer">
          <button class="icon-btn" id="voiceBtn" title="${esc(t(state.lang, 'voiceInput'))}" aria-label="Voice input">${isListening ? '⏹️' : '🎙️'}</button>
          <textarea class="chat-input" id="chatInput" rows="1" placeholder="${esc(t(state.lang, 'mentorPlaceholder'))}"></textarea>
          <button class="btn-primary-sm" id="sendChatBtn">${esc(t(state.lang, 'send'))} →</button>
        </div>
      </div>
    </div>
  `;

  const chatBox = el.querySelector('#chatMessages');
  if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;

  const submitMsg = async (textOverride) => {
    const input = el.querySelector('#chatInput');
    const text = (textOverride ?? input?.value ?? '').trim();
    if (!text) return;
    if (input) input.value = '';
    state.messages.push({ role: 'user', content: text });
    saveState();
    renderMentor();

    // Temporary typing bubble
    const msgsContainer = document.getElementById('chatMessages');
    const typing = document.createElement('div');
    typing.className = 'msg assistant';
    typing.innerHTML = `<div class="msg-bubble" style="color:var(--text-muted)">Thinking in ${esc(langInfo.native)}…</div>`;
    msgsContainer?.appendChild(typing);
    if (msgsContainer) msgsContainer.scrollTop = msgsContainer.scrollHeight;

    const reply = await askMentorAgent({
      messages: state.messages,
      lang: state.lang,
      liveHackathons: liveData.hackathons,
      llmConfig: state.llmConfig,
    });
    state.messages.push(reply);
    saveState();
    renderMentor();
  };

  el.querySelector('#sendChatBtn')?.addEventListener('click', () => submitMsg());
  el.querySelector('#chatInput')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submitMsg();
    }
  });
  el.querySelectorAll('[data-mp]').forEach((btn) =>
    btn.addEventListener('click', () => submitMsg(btn.dataset.mp))
  );
  el.querySelectorAll('[data-followup]').forEach((btn) =>
    btn.addEventListener('click', () => submitMsg(btn.dataset.followup))
  );
  el.querySelectorAll('[data-speak-idx]').forEach((btn) =>
    btn.addEventListener('click', () => speakText(state.messages[Number(btn.dataset.speakIdx)]?.content || ''))
  );
  el.querySelectorAll('[data-copy-idx]').forEach((btn) =>
    btn.addEventListener('click', () => copyText(state.messages[Number(btn.dataset.copyIdx)]?.content || ''))
  );
  el.querySelector('#mentorClearBtn')?.addEventListener('click', () => {
    state.messages = [getWelcomeMessage(state.lang)];
    saveState();
    renderMentor();
  });
  el.querySelector('#mentorConfigKeyBtn')?.addEventListener('click', () => switchView('permissions'));
  el.querySelector('#voiceBtn')?.addEventListener('click', () => toggleVoiceInput(submitMsg));
}

function sendQuickMentorPrompt(promptText) {
  switchView('mentor');
  setTimeout(async () => {
    state.messages.push({ role: 'user', content: promptText });
    saveState();
    renderMentor();
    const reply = await askMentorAgent({
      messages: state.messages,
      lang: state.lang,
      liveHackathons: liveData.hackathons,
      llmConfig: state.llmConfig,
    });
    state.messages.push(reply);
    saveState();
    renderMentor();
  }, 60);
}

function toggleVoiceInput(onResult) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    showToast('Voice recognition is supported in Chrome / Edge browsers.', 'warning');
    return;
  }
  if (isListening && speechRec) {
    speechRec.stop();
    isListening = false;
    renderMentor();
    return;
  }
  speechRec = new SpeechRecognition();
  speechRec.lang = getLangInfo(state.lang).speech;
  speechRec.interimResults = false;
  speechRec.maxAlternatives = 1;
  isListening = true;
  renderMentor();

  speechRec.onresult = (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript || '';
    state.perms.mic = 'granted';
    saveState();
    updateSidebarStats();
    isListening = false;
    if (transcript) {
      onResult(transcript);
    } else {
      renderMentor();
    }
  };
  speechRec.onerror = (err) => {
    isListening = false;
    showToast(`Voice error: ${err.error}`, 'warning');
    renderMentor();
  };
  speechRec.onend = () => {
    isListening = false;
  };
  speechRec.start();
}

/* ================= TOOLKIT VIEW ================= */
function formatTimer(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function renderToolkit() {
  const el = document.getElementById('view-toolkit');
  const tab = state.toolkitTab;

  let bodyHtml = '';
  if (tab === 'validator') {
    bodyHtml = `
      <div class="card">
        <h3 class="card-title" style="margin-bottom:6px">💡 Winning Idea Validator & Judge Scorecard</h3>
        <p style="color:var(--text-muted);font-size:13.5px;margin:0 0 16px">Rate your hackathon idea honestly against real judging criteria before writing code.</p>
        <div class="grid-2">
          <div>
            <label style="font-size:12px;font-weight:600">Project Idea Name</label>
            <input class="form-input" id="ideaName" placeholder="e.g., MedBridge Live Voice Translator" style="margin:5px 0 12px" />
            <label style="font-size:12px;font-weight:600">Target User (Who feels the pain?)</label>
            <input class="form-input" id="ideaUser" placeholder="e.g., Rural clinic patients & nurses" style="margin:5px 0 12px" />
            <label style="font-size:12px;font-weight:600">Magic 60-Second Demo Moment</label>
            <textarea class="form-textarea" id="ideaDemo" rows="3" placeholder="e.g., Speak symptoms into mic → instant translated doctor card in <1s"></textarea>
          </div>
          <div style="display:flex;flex-direction:column;gap:12px">
            ${[
              { id: 'scImpact', label: 'Real-World Impact & Theme Fit' },
              { id: 'scWow', label: 'Originality / "Aha!" Wow Factor' },
              { id: 'scFeas', label: 'Can We Actually Ship It in Time?' },
              { id: 'scClarity', label: 'Understood in 10 Seconds by Judges?' },
            ]
              .map(
                (s) => `
              <div>
                <div style="display:flex;justify-content:space-between;font-size:12.5px;font-weight:600">
                  <span>${s.label}</span>
                  <span id="${s.id}Val">4 / 5</span>
                </div>
                <input type="range" min="1" max="5" value="4" id="${s.id}" style="width:100%;accent-color:var(--primary)" />
              </div>`
              )
              .join('')}
            <div id="ideaScoreCard" style="padding:14px;border-radius:12px;background:var(--success-soft);border:1px solid rgba(16,185,129,0.3);margin-top:4px">
              <div style="font-weight:700;font-size:18px" id="ideaScoreTotal">16 / 20 — Strong Contender!</div>
              <div style="font-size:12.5px;color:var(--text-muted)" id="ideaScoreAdvice">Great balance of clarity, feasibility, and impact. Lock it and build your P0 flow!</div>
            </div>
            <button class="btn-primary-sm" id="askMentorIdeaBtn">🤖 Ask Mentor to Critique & Sharpen This Idea</button>
          </div>
        </div>
      </div>`;
  } else if (tab === 'timeline') {
    const rows = generateTimeline(state.timelineHours);
    const exportText = rows.map((r) => `Hours ${r.start}-${r.end}: ${r.phase} — ${r.detail}`).join('\n');
    bodyHtml = `
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">⏱️ Interactive Sprint Timeline Generator</h3>
            <p style="margin:4px 0 0;color:var(--text-muted);font-size:13px">Includes built-in feature freeze and early submission buffer.</p>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            ${[12, 24, 36, 48, 72]
              .map(
                (hrs) =>
                  `<button class="chip ${state.timelineHours === hrs ? 'active' : ''}" data-hrs="${hrs}">${hrs}h</button>`
              )
              .join('')}
            <button class="btn-secondary" id="copyTimelineBtn">📋 Copy Plan</button>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:9px">
          ${rows
            .map(
              (r) => `
            <div style="display:flex;gap:14px;padding:12px 14px;border-radius:12px;border:1px solid var(--border);background:var(--bg-soft);align-items:center;flex-wrap:wrap">
              <span class="badge badge-primary" style="min-width:96px;justify-content:center">Hr ${r.start} – ${r.end}</span>
              <div style="flex:1;min-width:220px">
                <div style="font-weight:700;font-size:14px">${esc(r.phase)}</div>
                <div style="font-size:12.5px;color:var(--text-muted)">${esc(r.detail)}</div>
              </div>
            </div>`
            )
            .join('')}
        </div>
      </div>`;
    setTimeout(() => {
      el.querySelector('#copyTimelineBtn')?.addEventListener('click', () =>
        copyText(`${state.timelineHours}h Hackathon Plan:\n\n${exportText}`)
      );
    }, 0);
  } else if (tab === 'pitch') {
    bodyHtml = `
      <div class="grid-2">
        <div class="card">
          <h3 class="card-title">🎤 3-Minute Pitch Practice Timer</h3>
          <p style="font-size:13px;color:var(--text-muted);margin:4px 0 8px">Target finish: <strong>02:45</strong> (15s safety buffer before judges cut you off!).</p>
          <div class="timer-display" id="pitchTimerDisplay">${formatTimer(pitchTimer.seconds)}</div>
          <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-bottom:14px">
            <button class="btn-primary-sm" id="timerStartBtn">${pitchTimer.running ? '⏸ Pause' : '▶ Start'}</button>
            <button class="btn-secondary" id="timerReset3Btn">3:00</button>
            <button class="btn-secondary" id="timerReset2Btn">2:00</button>
            <button class="btn-ghost" id="timerReset1Btn">1:00</button>
          </div>
          <div style="padding:12px;border-radius:12px;background:var(--bg-soft);font-size:12.5px;color:var(--text-muted)">
            <strong>Live Checkpoints:</strong><br/>
            • 0:00–0:25 Hook & Problem<br/>
            • 0:25–0:40 Solution & One-Line Pitch<br/>
            • 0:40–1:55 Live Product Demo<br/>
            • 1:55–2:20 Tech Architecture<br/>
            • 2:20–2:45 Impact, Roadmap & Bold Close!
          </div>
        </div>

        <div class="card">
          <h3 class="card-title" style="margin-bottom:10px">📝 Quick Pitch Script Builder</h3>
          <label style="font-size:12px;font-weight:600">Project Name</label>
          <input class="form-input" id="psName" placeholder="HackVerse" style="margin:4px 0 10px" />
          <label style="font-size:12px;font-weight:600">Who has the problem & why it hurts?</label>
          <input class="form-input" id="psProblem" placeholder="Beginners feel lost at their first hackathon..." style="margin:4px 0 10px" />
          <label style="font-size:12px;font-weight:600">Your Solution & Magic Metric</label>
          <input class="form-input" id="psSolution" placeholder="Multilingual AI mentor teaching 0→Hero with live filters..." style="margin:4px 0 12px" />
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn-primary-sm" id="genPitchScriptBtn">✨ Generate & Copy Script</button>
          </div>
          <pre class="template-box" id="pitchScriptOut" style="margin-top:12px">Fill the fields above and click Generate to create your ready-to-rehearse 3-minute pitch script!</pre>
        </div>
      </div>`;
  } else if (tab === 'checklist') {
    const doneCount = SUBMISSION_CHECKLIST.filter((c) => state.checklist[c.id]).length;
    bodyHtml = `
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">✅ Pre-Submission Master Checklist</h3>
            <p style="margin:4px 0 0;color:var(--text-muted);font-size:13px">Run every single item before clicking Submit.</p>
          </div>
          <span class="badge badge-success">${doneCount} / ${SUBMISSION_CHECKLIST.length} Ready</span>
        </div>
        <div class="progress-track" style="margin-bottom:16px">
          <div class="progress-fill" style="width:${Math.round((doneCount / SUBMISSION_CHECKLIST.length) * 100)}%"></div>
        </div>
        ${SUBMISSION_CHECKLIST.map(
          (item) => `
          <label class="checklist-row ${state.checklist[item.id] ? 'checked' : ''}">
            <input type="checkbox" data-chk="${item.id}" ${state.checklist[item.id] ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--success)" />
            <span style="font-size:13.8px">${esc(item.text)}</span>
          </label>`
        ).join('')}
        <div style="margin-top:12px;display:flex;gap:8px">
          <button class="btn-ghost-sm" id="resetChecklistBtn">Reset Checklist</button>
        </div>
      </div>`;
  } else if (tab === 'stacks') {
    const tracks = ['All', ...new Set(STACK_FINDER.map((s) => s.track))];
    const list = state.stackFilter === 'All' ? STACK_FINDER : STACK_FINDER.filter((s) => s.track === state.stackFilter);
    bodyHtml = `
      <div class="chip-row">
        ${tracks
          .map(
            (tr) =>
              `<button class="chip ${state.stackFilter === tr ? 'active' : ''}" data-sf="${esc(tr)}">${esc(tr)}</button>`
          )
          .join('')}
      </div>
      <div class="grid-3" style="margin-bottom:18px">
        ${list
          .map(
            (st) => `
          <div class="card">
            <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:8px">
              <span class="badge badge-primary">${esc(st.track)}</span>
              <span class="badge">${esc(st.level)}</span>
            </div>
            <h4 style="margin:0 0 8px;font-size:16px">${esc(st.name)}</h4>
            <div style="font-size:12.5px;color:var(--text-muted);display:flex;flex-direction:column;gap:4px">
              <div><strong>UI:</strong> ${esc(st.frontend)}</div>
              <div><strong>API:</strong> ${esc(st.backend)}</div>
              <div><strong>DB:</strong> ${esc(st.db)}</div>
              <div><strong>Host:</strong> ${esc(st.host)}</div>
            </div>
            <p style="font-size:12.5px;color:var(--accent);margin:10px 0 0">💡 ${esc(st.why)}</p>
          </div>`
          )
          .join('')}
      </div>
      <div class="card">
        <h3 class="card-title" style="margin-bottom:12px">⚡ Top Free APIs & Cloud Credits</h3>
        <div class="grid-2">
          ${FREE_APIS.map(
            (a) => `
            <div style="display:flex;justify-content:space-between;gap:12px;padding:11px 13px;border-radius:11px;border:1px solid var(--border);background:var(--bg-soft);align-items:center">
              <div>
                <div style="font-weight:700;font-size:13.8px">${esc(a.name)} <span class="badge" style="margin-inline-start:6px">${esc(a.category)}</span></div>
                <div style="font-size:12px;color:var(--text-muted);margin-top:2px">${esc(a.note)}</div>
              </div>
              <a class="btn-ghost-sm" href="${esc(a.url)}" target="_blank" rel="noopener noreferrer">Open ↗</a>
            </div>`
          ).join('')}
        </div>
      </div>`;
  }
  } else if (tab === 'readme') {
    const projectName = state.drafts?.ideaName || 'My Hackathon Project';
    const problem = state.drafts?.ideaProblem || 'Problem: Beginners struggle to find winning hackathon ideas';
    const solution = state.drafts?.ideaSolution || 'Solution: Step-by-step guide with AI mentor support';
    const techStack = state.drafts?.ideaTechStack || 'HTML/CSS/JS, Supabase, Vercel';
    const howToRun = state.drafts?.ideaHowToRun || '1. Clone repo\n2. Run npm install\n3. Run npm start\n4. Start hacking!';
    bodyHtml = `
      <div class='card'>
        <h3 class='card-title'>📄 README Generator</h3>
        <p style='color:var(--text-muted);font-size:13px;margin:0 0 16px'>Generate a polished README for your hackathon project</p>
        <div style='margin-bottom:16px'>
          <label style='font-size:12px;font-weight:600;display:block;margin-bottom:4px'>Project Name</label>
          <input class='form-input' id='rdmProjectName' style='width:100%;margin:4px 0 12px;padding:8px;border-radius:6px;border:1px solid var(--border)' />
          <label style='font-size:12px;font-weight:600;display:block;margin-bottom:4px'>Problem</label>
          <input class='form-input' id='rdmProblem' style='width:100%;margin:4px 0 12px;padding:8px;border-radius:6px;border:1px solid var(--border)' />
          <label style='font-size:12px;font-weight:600;display:block;margin-bottom:4px'>Solution</label>
          <input class='form-input' id='rdmSolution' style='width:100%;margin:4px 0 12px;padding:8px;border-radius:6px;border:1px solid var(--border)' />
          <label style='font-size:12px;font-weight:600;display:block;margin-bottom:4px'>Tech Stack</label>
          <input class='form-input' id='rdmTechStack' style='width:100%;margin:4px 0 12px;padding:8px;border-radius:6px;border:1px solid var(--border)' />
          <label style='font-size:12px;font-weight:600;display:block;margin-bottom:4px'>How to Run</label>
          <textarea class='form-textarea' id='rdmHowToRun' rows='3' style='width:100%;margin:4px 0 12px;padding:8px;border-radius:6px;border:1px solid var(--border)'>...</textarea>
        </div>
        <div style='text-align:center;margin:20px 0'>
          <button class='btn-primary-sm' id='copyReadmeBtn'>✨ Copy Generated README</button>
        </div>
        <div id='readmePreview' style='margin-top:20px;padding:16px;border-radius:12px;background:var(--bg-soft);min-height:120px;display:flex;align-items:center;justify-content:center;color:var(--text-muted);font-size:13px'>
          Generated README will appear here
        </div>
      </div>`
  }

  el.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">🛠️ ${esc(t(state.lang, 'toolkitTitle'))}</h1>
        <p class="page-subtitle">${esc(t(state.lang, 'toolkitSubtitle'))}</p>
      </div>
    </div>
    <div class="tabs-row">
      <button class="chip ${tab === 'validator' ? 'active' : ''}" data-ttab="validator">💡 Idea Validator</button>
      <button class="chip ${tab === 'timeline' ? 'active' : ''}" data-ttab="timeline">⏱️ Timeline Generator</button>
      <button class="chip ${tab === 'pitch' ? 'active' : ''}" data-ttab="pitch">🎤 Pitch Timer & Script</button>
      <button class="chip ${tab === 'checklist' ? 'active' : ''}" data-ttab="checklist">✅ Submission Checklist</button>
      <button class="chip ${tab === 'stacks' ? 'active' : ''}" data-ttab="stacks">🧱 Tech Stacks & APIs</button>
      <button class="chip ${tab === 'readme' ? 'active' : ''}" data-ttab="readme">📄 README Generator</button>
    </div>
    ${bodyHtml}
  `;

  el.querySelectorAll('[data-ttab]').forEach((b) =>
    b.addEventListener('click', () => {
      state.toolkitTab = b.dataset.ttab;
      saveState();
      renderToolkit();
    })
  );
  el.querySelectorAll('[data-hrs]').forEach((b) =>
    b.addEventListener('click', () => {
      state.timelineHours = Number(b.dataset.hrs);
      saveState();
      renderToolkit();
    })
  );
  el.querySelectorAll('[data-sf]').forEach((b) =>
    b.addEventListener('click', () => {
      state.stackFilter = b.dataset.sf;
      saveState();
      renderToolkit();
    })
  );
  el.querySelectorAll('[data-chk]').forEach((chk) =>
    chk.addEventListener('change', () => {
      state.checklist[chk.dataset.chk] = chk.checked;
      saveState();
      renderToolkit();
    })
  );
  el.querySelector('#resetChecklistBtn')?.addEventListener('click', () => {
    state.checklist = {};
    saveState();
    renderToolkit();
  });

  // Remember what the user typed
  const drafted = el.querySelectorAll('#ideaName,#ideaUser,#ideaDemo,#scImpact,#scWow,#scFeas,#scClarity,#psName,#psProblem,#psSolution');
  drafted.forEach((inp) => {
    if (state.drafts[inp.id] !== undefined) inp.value = state.drafts[inp.id];
    inp.addEventListener('input', () => {
      state.drafts[inp.id] = inp.value;
      saveState();
    });
  });
  const out0 = el.querySelector('#pitchScriptOut');
  if (out0 && state.drafts.pitchScript) out0.textContent = state.drafts.pitchScript;

  // Idea Validator dynamic score
  const updateIdeaScore = () => {
    const ids = ['scImpact', 'scWow', 'scFeas', 'scClarity'];
    let total = 0;
    ids.forEach((id) => {
      const inp = el.querySelector(`#${id}`);
      const out = el.querySelector(`#${id}Val`);
      if (inp && out) {
        total += Number(inp.value);
        out.textContent = `${inp.value} / 5`;
      }
    });
    const totEl = el.querySelector('#ideaScoreTotal');
    const advEl = el.querySelector('#ideaScoreAdvice');
    const box = el.querySelector('#ideaScoreCard');
    if (totEl && advEl && box) {
      if (total >= 17) {
        totEl.textContent = `${total} / 20 — Winner Material! 🏆`;
        advEl.textContent = 'Sharp problem, clear demo, and realistic scope. Lock it and ship!';
        box.style.background = 'var(--success-soft)';
      } else if (total >= 13) {
        totEl.textContent = `${total} / 20 — Solid, Can Sharpen`;
        advEl.textContent = 'Tighten your specific user or make your 60-second demo moment more visual!';
        box.style.background = 'var(--warning-soft)';
      } else {
        totEl.textContent = `${total} / 20 — Rethink Scope`;
        advEl.textContent = 'Too broad or unclear. Narrow down to ONE painful problem and ONE working screen!';
        box.style.background = 'var(--danger-soft)';
      }
    }
  };
  ['scImpact', 'scWow', 'scFeas', 'scClarity'].forEach((id) =>
    el.querySelector(`#${id}`)?.addEventListener('input', updateIdeaScore)
  );
  if (el.querySelector('#scImpact')) updateIdeaScore();
  el.querySelector('#askMentorIdeaBtn')?.addEventListener('click', () => {
    const name = el.querySelector('#ideaName')?.value || 'My Project';
    const user = el.querySelector('#ideaUser')?.value || 'target users';
    const demo = el.querySelector('#ideaDemo')?.value || 'live interactive demo';
    sendQuickMentorPrompt(
      `Critique and sharpen my hackathon idea: "${name}" for ${user}. Magic demo moment: ${demo}. Suggest improvements, tech stack, and sponsor tracks!`
    );
  });

  // Pitch Timer
  const setTimerSec = (s) => {
    clearInterval(pitchTimer.intervalId);
    pitchTimer.running = false;
    pitchTimer.seconds = s;
    renderToolkit();
  };
  el.querySelector('#timerStartBtn')?.addEventListener('click', () => {
    if (pitchTimer.running) {
      clearInterval(pitchTimer.intervalId);
      pitchTimer.running = false;
      el.querySelector('#timerStartBtn').textContent = '▶ Start';
    } else {
      pitchTimer.running = true;
      pitchTimer.intervalId = setInterval(() => {
        if (pitchTimer.seconds > 0) {
          pitchTimer.seconds -= 1;
          const d = document.getElementById('pitchTimerDisplay');
          if (d) d.textContent = formatTimer(pitchTimer.seconds);
        } else {
          clearInterval(pitchTimer.intervalId);
          pitchTimer.running = false;
          showToast('⏰ Time is up! Great rehearsal!', 'warning');
          const b = document.getElementById('timerStartBtn');
          if (b) b.textContent = '▶ Start';
        }
      }, 1000);
      el.querySelector('#timerStartBtn').textContent = '⏸ Pause';
    }
  });
  el.querySelector('#timerReset3Btn')?.addEventListener('click', () => setTimerSec(180));
  el.querySelector('#timerReset2Btn')?.addEventListener('click', () => setTimerSec(120));
  el.querySelector('#timerReset1Btn')?.addEventListener('click', () => setTimerSec(60));
  el.querySelector('#genPitchScriptBtn')?.addEventListener('click', () => {
    const name = el.querySelector('#psName')?.value.trim() || '[Project Name]';
    const prob = el.querySelector('#psProblem')?.value.trim() || '[specific painful problem]';
    const sol = el.querySelector('#psSolution')?.value.trim() || '[fast working solution]';
    const script = `[0:00–0:25] HOOK & PROBLEM\n"Hi judges! Today, ${prob} — costing real people time and trust."\n\n[0:25–0:40] SOLUTION\n"That's why we built ${name}: ${sol}."\n\n[0:40–1:55] LIVE DEMO\n"Let me show you live in 1 click..." (Walk through trigger → magic moment → result!)\n\n[1:55–2:20] TECH & ARCHITECTURE\n"Under the hood, we connected [UI] + [Backend/AI] + [Sponsor API] for speed and reliability."\n\n[2:20–2:45] IMPACT & CLOSE\n"In testing, this works end-to-end today. Next, we'll expand to real users. I'm [Name] — thank you, we'd love your questions!"`;
    const out = el.querySelector('#pitchScriptOut');
    if (out) out.textContent = script;
    state.drafts.pitchScript = script;
    saveState();
    copyText(script, 'Pitch script generated & copied!');
  });
}

/* ================= PERMISSIONS & SETTINGS VIEW ================= */
function renderPermissions() {
  const el = document.getElementById('view-permissions');
  const notifPerm = typeof Notification !== 'undefined' ? Notification.permission : 'unsupported';
  const micStatus = state.perms.mic;

  el.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">🔐 ${esc(t(state.lang, 'permTitle'))}</h1>
        <p class="page-subtitle">${esc(t(state.lang, 'permSubtitle'))}</p>
      </div>
    </div>

    <div class="card" style="margin-bottom:18px">
      <h3 class="card-title" style="margin-bottom:14px">Browser Permissions & Direct Access Center</h3>

      <div class="perm-card">
        <div class="perm-info">
          <h4>🎙️ Microphone Access (Voice Mentor & Pitch Practice)</h4>
          <p>Enables speaking directly to your AI mentor in ${esc(getLangInfo(state.lang).native)} and rehearsing your 3-minute pitch hands-free.</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <span class="badge ${micStatus === 'granted' ? 'badge-success' : 'badge-warning'}">${esc(micStatus.toUpperCase())}</span>
          <button class="btn-primary-sm" id="grantMicBtn">${micStatus === 'granted' ? 'Granted ✓' : 'Grant Mic Access'}</button>
        </div>
      </div>

      <div class="perm-card">
        <div class="perm-info">
          <h4>🔔 Desktop Notifications (Closing-Soon Deadline Alerts)</h4>
          <p>Receive browser alerts for live hackathons closing within 7 days and reminders for your bookmarked events.</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <span class="badge ${notifPerm === 'granted' ? 'badge-success' : 'badge-warning'}">${esc(String(notifPerm).toUpperCase())}</span>
          <button class="btn-primary-sm" id="grantNotifBtn">${notifPerm === 'granted' ? 'Send Test Alert' : 'Grant Notifications'}</button>
        </div>
      </div>

      <div class="perm-card">
        <div class="perm-info">
          <h4>📋 Clipboard Access (1-Click Templates & Scripts)</h4>
          <p>Instant copying for pitch scripts, GitHub READMEs, timelines, and Discord intros.</p>
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <span class="badge badge-success">READY</span>
          <button class="btn-secondary" id="testClipboardBtn">Test Copy</button>
        </div>
      </div>

      <div class="perm-card">
        <div class="perm-info">
          <h4>🌐 Direct External Browser Launch (Devpost, MLH, Unstop, Devfolio, DoraHacks)</h4>
          <p>Open official registration pages, rules, API docs, and cloud consoles directly in new browser tabs.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <a class="btn-ghost-sm" href="https://devpost.com/hackathons" target="_blank" rel="noopener noreferrer">Devpost ↗</a>
          <a class="btn-ghost-sm" href="https://www.mlh.com/seasons/2027/events" target="_blank" rel="noopener noreferrer">MLH ↗</a>
          <a class="btn-ghost-sm" href="https://unstop.com/hackathons" target="_blank" rel="noopener noreferrer">Unstop ↗</a>
          <a class="btn-ghost-sm" href="https://devfolio.co/hackathons" target="_blank" rel="noopener noreferrer">Devfolio ↗</a>
          <a class="btn-ghost-sm" href="https://dorahacks.io/hackathon" target="_blank" rel="noopener noreferrer">DoraHacks ↗</a>
        </div>
      </div>

      <div class="perm-card">
        <div class="perm-info">
          <h4>💾 Local Storage Persistence</h4>
          <p>Saves your chosen language, completed modules (${state.completedModules.length}), saved hackathons (${state.savedHackathons.length}), checklist, and mentor chat privately on your device.</p>
        </div>
        <button class="btn-danger-sm" id="resetProgressBtn">Reset Local Data</button>
      </div>

      <p style="font-size:12px;color:var(--text-soft);margin:8px 0 0">
        ℹ️ Security note: Modern browsers always require your explicit click to grant hardware/system permissions like Mic or Notifications. HackVerse never uploads your private data anywhere unless you explicitly enable an external LLM API key below.
      </p>
    </div>

    <div class="card">
      <div class="card-header">
        <div>
          <h3 class="card-title">✨ Optional: Connect Live AI LLM (Full Native Fluency in All Languages)</h3>
          <p style="margin:4px 0 0;color:var(--text-muted);font-size:13px">HackVerse includes a smart built-in mentor out of the box. Connect your own Gemini, OpenAI, Groq, OpenRouter, or custom endpoint key for unlimited free-form live AI replies in any language.</p>
        </div>
        <label style="display:flex;align-items:center;gap:8px;font-weight:600;font-size:13px;cursor:pointer">
          <input type="checkbox" id="llmEnabledChk" ${state.llmConfig.enabled ? 'checked' : ''} style="width:18px;height:18px;accent-color:var(--primary)" />
          Enable Live AI
        </label>
      </div>
      <div class="grid-2">
        <div>
          <label style="font-size:12px;font-weight:600">Provider</label>
          <select class="form-select" id="llmProvider" style="margin:4px 0 12px">
            <option value="gemini" ${state.llmConfig.provider === 'gemini' ? 'selected' : ''}>Google Gemini API</option>
            <option value="openai" ${state.llmConfig.provider === 'openai' ? 'selected' : ''}>OpenAI</option>
            <option value="groq" ${state.llmConfig.provider === 'groq' ? 'selected' : ''}>Groq (Ultra-Fast Free Tier)</option>
            <option value="openrouter" ${state.llmConfig.provider === 'openrouter' ? 'selected' : ''}>OpenRouter</option>
            <option value="custom" ${state.llmConfig.provider === 'custom' ? 'selected' : ''}>Custom OpenAI-Compatible URL</option>
          </select>
          <label style="font-size:12px;font-weight:600">Model Name (optional)</label>
          <input class="form-input" id="llmModel" value="${esc(state.llmConfig.model)}" placeholder="gemini-3.6-flash / gpt-4o-mini / llama-3.3-70b-versatile" style="margin:4px 0 12px" />
        </div>
        <div>
          <label style="font-size:12px;font-weight:600">API Key (stored locally in your browser only)</label>
          <input type="password" class="form-input" id="llmKey" value="${esc(state.llmConfig.apiKey)}" placeholder="Paste your API key here..." style="margin:4px 0 12px" />
          <label style="font-size:12px;font-weight:600">Custom Endpoint (only if provider = Custom)</label>
          <input class="form-input" id="llmEndpoint" value="${esc(state.llmConfig.endpoint)}" placeholder="https://api.example.com/v1/chat/completions" style="margin:4px 0 12px" />
        </div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn-primary-sm" id="saveLlmBtn">💾 Save AI Settings</button>
        <button class="btn-ghost-sm" id="clearLlmBtn">Clear Key</button>
      </div>
    </div>
  `;

  el.querySelector('#grantMicBtn')?.addEventListener('click', async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach((tr) => tr.stop());
      state.perms.mic = 'granted';
      saveState();
      updateSidebarStats();
      showToast('🎙️ Microphone access granted!', 'success');
      renderPermissions();
    } catch (err) {
      state.perms.mic = 'denied';
      saveState();
      showToast(`Mic access blocked: ${err.message}`, 'warning');
      renderPermissions();
    }
  });

  el.querySelector('#grantNotifBtn')?.addEventListener('click', async () => {
    if (typeof Notification === 'undefined') {
      showToast('Notifications not supported here.', 'warning');
      return;
    }
    const perm = await Notification.requestPermission();
    state.perms.notifications = perm;
    saveState();
    updateSidebarStats();
    if (perm === 'granted') {
      new Notification('HackVerse 0→Hero Connected! 🚀', {
        body: 'You will receive alerts for hackathons closing soon.',
      });
      showToast('🔔 Notifications enabled!', 'success');
    } else {
      showToast('Notification permission was not granted.', 'warning');
    }
    renderPermissions();
  });

  el.querySelector('#testClipboardBtn')?.addEventListener('click', () =>
    copyText('HackVerse 0→Hero clipboard test successful!', '✅ Clipboard access verified!')
  );

  el.querySelector('#resetProgressBtn')?.addEventListener('click', () => {
    if (confirm('Reset all local progress, notes, saved hackathons, and chat history?')) {
      localStorage.removeItem(STORAGE_KEY);
      state = structuredClone(defaultState);
      state.onboarded = true;
      state.messages = [getWelcomeMessage(state.lang)];
      saveState();
      renderAllViews();
      showToast('Local data reset.', 'info');
    }
  });

  el.querySelector('#saveLlmBtn')?.addEventListener('click', () => {
    state.llmConfig = {
      enabled: el.querySelector('#llmEnabledChk').checked,
      provider: el.querySelector('#llmProvider').value,
      model: el.querySelector('#llmModel').value.trim(),
      apiKey: el.querySelector('#llmKey').value.trim(),
      endpoint: el.querySelector('#llmEndpoint').value.trim(),
    };
    saveState();
    showToast('✅ Live AI settings saved locally!', 'success');
    renderPermissions();
  });

  el.querySelector('#clearLlmBtn')?.addEventListener('click', () => {
    state.llmConfig = { ...defaultState.llmConfig };
    saveState();
    showToast('API key cleared.', 'info');
    renderPermissions();
  });
}

/* ================= ONBOARDING MODAL ================= */
function openOnboardingModal() {
  const modal = document.getElementById('onboardingModal');
  const grid = document.getElementById('onboardingLangGrid');
  let picked = state.lang;

  const paintGrid = () => {
    grid.innerHTML = LANGUAGES.map(
      (l) => `
      <button class="lang-tile ${picked === l.code ? 'selected' : ''}" data-pick-lang="${l.code}">
        <div style="font-size:22px;margin-bottom:4px">${l.flag}</div>
        <div class="lang-native">${esc(l.native)}</div>
        <div class="lang-eng">${esc(l.name)}</div>
      </button>`
    ).join('');
    document.getElementById('onboardingTitle').textContent = t(picked, 'welcomeTitle');
    document.getElementById('onboardingSubtitle').textContent = t(picked, 'welcomeSubtitle');
    document.getElementById('confirmOnboardingBtn').textContent = t(picked, 'startLearning');
    grid.querySelectorAll('[data-pick-lang]').forEach((b) =>
      b.addEventListener('click', () => {
        picked = b.dataset.pickLang;
        paintGrid();
      })
    );
  };

  paintGrid();
  modal.classList.remove('hidden');

  document.getElementById('confirmOnboardingBtn').onclick = () => {
    state.onboarded = true;
    modal.classList.add('hidden');
    setLanguage(picked, true);
  };
}

/* ================= DATA LOADING ================= */
async function loadHackathonsFromServer(force = false) {
  liveData.loading = true;
  if (state.view === 'hackathons') renderHackathons();
  try {
    const res = await fetchLiveHackathons(force);
    liveData = {
      hackathons: refreshDates(Array.isArray(res.hackathons) ? res.hackathons : []),
      meta: res.meta || null,
      loading: false,
      error: null,
    };
    const badge = document.getElementById('navLiveBadge');
    if (badge) badge.textContent = `${liveData.hackathons.length}`;
  } catch (err) {
    liveData = { hackathons: [], meta: null, loading: false, error: err.message };
    showToast(`Could not load live feed: ${err.message}`, 'warning');
  }
  if (state.view === 'home') renderHome();
  if (state.view === 'hackathons') renderHackathons();
}

/* ================= INIT ================= */
function init() {
  try {
    applyTheme();
    populateLanguageSelects();
    applyLanguageToDOM(state.lang);

    // Navigation buttons
    document.querySelectorAll('.nav-item').forEach((btn) =>
      btn.addEventListener('click', () => switchView(btn.dataset.view))
    );
    document.getElementById('mobileMenuBtn')?.addEventListener('click', () =>
      document.getElementById('sidebar').classList.add('open')
    );
    document.getElementById('mobileCloseBtn')?.addEventListener('click', () =>
      document.getElementById('sidebar').classList.remove('open')
    );
    document.getElementById('themeToggleBtn')?.addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      saveState();
      applyTheme();
    });
    document.getElementById('sidebarLangSelect')?.addEventListener('change', (e) => setLanguage(e.target.value));
    document.getElementById('topbarLangSelect')?.addEventListener('change', (e) => setLanguage(e.target.value));
    document.getElementById('openOnboardingBtn')?.addEventListener('click', openOnboardingModal);
    document.getElementById('permPillBtn')?.addEventListener('click', () => switchView('permissions'));
    document.getElementById('quickAskBtn')?.addEventListener('click', () => switchView('mentor'));
    document.getElementById('fabMentor')?.addEventListener('click', () => switchView('mentor'));

    // Global search bar routes directly into Live Hackathons filter or Mentor
    document.getElementById('globalSearchInput')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const val = e.target.value.trim();
        if (!val) return;
        if (val.endsWith('?') || /^(how|what|why|teach|explain|help|give|build|write)/i.test(val)) {
          sendQuickMentorPrompt(val);
        } else {
          state.filters.search = val;
          saveState();
          switchView('hackathons');
        }
        e.target.value = '';
      }
    });

    // Ctrl+K / Cmd+K focus search
    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        document.getElementById('globalSearchInput')?.focus();
      }
    });

    if (!state.messages.length) {
      state.messages = [getWelcomeMessage(state.lang)];
    }

    switchView(state.view || 'home');
    // Hash link support: initialize from hash and listen for changes
    const hash = window.location.hash.slice(1) || 'home';
    state.view = hash;
    saveState();
    switchView(hash, true); // skipHash because we're setting state from hash
    window.addEventListener('hashchange', () => {
      const hash = window.location.hash.slice(1) || 'home';
      state.view = hash;
      saveState();
      switchView(hash);
    });
    if (!state.onboarded) {
      openOnboardingModal();
    }
    loadHackathonsFromServer(false);

    // Register Service Worker for offline/PWA desktop install support
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  } catch (err) {
    console.error('HackVerse init error:', err);
  }
}

init();
