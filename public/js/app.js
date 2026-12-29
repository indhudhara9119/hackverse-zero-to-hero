import { parseRoute } from './router.js';
import { loadFeed } from './events-data.js';
import { state, save } from './store.js';
import { $, $$ } from './ui.js';
import * as home from './views/home.js';
import * as academy from './views/academy.js';
import * as events from './views/events.js';
import * as mentor from './views/mentor.js';
import * as toolkit from './views/toolkit.js';
import * as settings from './views/settings.js';
import * as about from './views/about.js';

const views = { home, academy, events, mentor, toolkit, settings, about };
const titles = { home: 'Home', academy: 'Lessons', events: 'Hackathons', mentor: 'Mentor', toolkit: 'Toolkit', settings: 'Settings', about: 'About' };
const main = $('#main');

const SUN_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
const MOON_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 13A9 9 0 1111 3a7 7 0 0010 10z"/></svg>';

function show({ focus = true } = {}) {
  const { view, param } = parseRoute(location.hash);
  main.innerHTML = '';
  const el = document.createElement('section');
  el.className = 'view active';
  el.id = `view-${view}`;
  main.append(el);
  views[view].render(el, param);
  $$('[data-nav]').forEach((a) => (a.dataset.nav === view ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  document.title = `${titles[view]} — HackVerse`;
  if (focus) {
    window.scrollTo(0, 0);
    $('h1', el)?.focus({ preventScroll: true });
  }
}

const applyTheme = () => {
  const isDark = state.theme === 'dark';
  document.documentElement.dataset.theme = state.theme;
  $('meta[name="theme-color"]').content = isDark ? '#05060b' : '#f5f7fb';
  const btn = $('#theme');
  btn.innerHTML = isDark ? SUN_ICON : MOON_ICON;
  btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
  btn.setAttribute('title', isDark ? 'Switch to light mode' : 'Switch to dark mode');
};

$('#theme').addEventListener('click', () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  save();
  applyTheme();
});
$('#skip').addEventListener('click', (e) => { e.preventDefault(); main.focus(); });
window.addEventListener('hashchange', () => show());

applyTheme();
show({ focus: false });
loadFeed().then(() => {
  // Only views that list events need redrawing once data arrives
  if (['home', 'events'].includes(parseRoute(location.hash).view)) show({ focus: false });
});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
