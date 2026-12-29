import { askMentorAgent, getWelcomeMessage } from '../agent.js';
import { feed } from '../events-data.js';
import { state, save } from '../store.js';
import { $, esc, on, markdown, pageHead } from '../ui.js';

let busy = false;
export const live = () => state.llm.enabled && state.llm.apiKey;

export function render(el) {
  const messages = state.messages.length ? state.messages : [getWelcomeMessage()];
  const followups = messages[messages.length - 1].followups || [];
  el.innerHTML = `<div class="mentor-shell">${pageHead('Mentor', live()
      ? 'Live AI is on. Answers can be wrong, so check important facts.'
      : 'Offline guide: prepared answers matched to your question. Add your own AI key in Settings for open questions.')}
    <div class="chat" aria-live="polite">
      ${messages.map((m) => `<div class="msg ${m.role === 'user' ? 'user' : 'bot'}">${markdown(m.content)}</div>`).join('')}
      ${busy ? '<div class="msg bot">Thinking…</div>' : ''}
    </div>
    <div class="chips">${followups.map((f) => `<button class="chip" data-ask="${esc(f)}">${esc(f)}</button>`).join('')}</div>
    <form class="composer">
      <input id="ask" autocomplete="off" placeholder="Ask about hackathons" aria-label="Your question" required>
      <button class="btn primary" ${busy ? 'disabled' : ''}>Send</button>
    </form>
    <button class="link" id="clear">Clear chat</button></div>`;
  const send = async (text) => {
    if (busy || !text.trim()) return;
    busy = true;
    if (!state.messages.length) state.messages = [getWelcomeMessage()];
    state.messages.push({ role: 'user', content: text.trim() });
    render(el);
    try {
      state.messages.push(await askMentorAgent({ messages: state.messages, liveHackathons: feed.list, llmConfig: state.llm }));
    } catch {
      state.messages.push({ role: 'assistant', content: 'Something went wrong. Please try again.' });
    }
    state.messages = state.messages.slice(-30);
    busy = false;
    save();
    if (el.classList.contains('active')) {
      render(el);
      $('.chat > :last-child', el)?.scrollIntoView({ block: 'start' });
    }
  };
  $('form', el).addEventListener('submit', (e) => { e.preventDefault(); send($('#ask', el).value); });
  on(el, '[data-ask]', 'click', (b) => send(b.dataset.ask));
  $('#clear', el).addEventListener('click', () => { state.messages = []; save(); render(el); });
}
