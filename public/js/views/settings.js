import { state, save, wipe } from '../store.js';
import { $, esc, toast, pageHead } from '../ui.js';

export function render(el) {
  const l = state.llm;
  el.innerHTML = `${pageHead('Settings')}
    <h2>Live AI mentor (optional)</h2>
    <form class="card form" id="ai">
      <p class="muted small">Your key stays in this browser and is sent only to the provider you pick. Anyone using this browser can read it, so do not use a shared computer.</p>
      <label class="check"><input type="checkbox" id="enabled" ${l.enabled ? 'checked' : ''}> Use live AI</label>
      <label>Provider<select id="provider">${['gemini', 'openai', 'groq', 'openrouter', 'custom'].map((p) => `<option ${l.provider === p ? 'selected' : ''}>${p}</option>`).join('')}</select></label>
      <label>Model<input id="model" value="${esc(l.model)}"></label>
      <label>API key<input id="apiKey" type="password" autocomplete="off" value="${esc(l.apiKey)}"></label>
      <label>Endpoint (custom only)<input id="endpoint" type="url" value="${esc(l.endpoint)}"></label>
      <button class="btn primary">Save</button>
    </form>
    <h2>Your data</h2>
    <div class="card"><p class="muted">Progress, saved events and drafts are stored only on this device.</p>
      <div class="row"><button class="btn" id="export">Download my data</button><button class="btn danger" id="wipe">Delete my data</button></div></div>
    <p><a href="#/about">About and privacy</a></p>`;
  $('#provider', el).addEventListener('change', (e) => {
    $('#model', el).value = { gemini: 'gemini-3.6-flash', openai: 'gpt-4o-mini', groq: 'llama-3.3-70b-versatile', openrouter: 'openai/gpt-4o-mini', custom: '' }[e.target.value];
    $('#apiKey', el).value = '';
  });
  $('#ai', el).addEventListener('submit', (e) => {
    e.preventDefault();
    const v = (id) => $(`#${id}`, el).value.trim();
    state.llm = { enabled: $('#enabled', el).checked, provider: v('provider'), model: v('model'), apiKey: v('apiKey'), endpoint: v('endpoint') };
    save();
    toast('Saved');
  });
  $('#export', el).addEventListener('click', () => {
    const data = { ...state, llm: { ...state.llm, apiKey: '' } };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    a.download = 'hackverse-data.json';
    a.click();
    URL.revokeObjectURL(a.href);
  });
  $('#wipe', el).addEventListener('click', () => {
    if (!confirm('Delete your progress, saved events, drafts and AI key from this device?')) return;
    wipe();
    location.hash = '#/home';
    location.reload();
  });
}
