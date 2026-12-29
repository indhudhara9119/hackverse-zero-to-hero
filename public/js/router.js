export const VIEWS = ['home', 'academy', 'events', 'mentor', 'toolkit', 'settings', 'about'];
const ALIASES = { hackathons: 'events', permissions: 'settings' };

// Accepts "#/academy/<lesson>" and the older "#academy" form
export function parseRoute(hash) {
  const [name = '', param = ''] = String(hash || '').replace(/^#\/?/, '').split('/');
  const view = ALIASES[name] || name;
  return VIEWS.includes(view) ? { view, param } : { view: 'home', param: '' };
}
