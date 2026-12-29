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
  document.documentElement.dataset.theme = state.theme;
  $('meta[name="theme-color"]').content = state.theme === 'dark' ? '#0b0d12' : '#f7f8fa';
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
