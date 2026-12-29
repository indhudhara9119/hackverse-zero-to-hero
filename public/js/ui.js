export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const safeUrl = (u) => (/^https?:\/\//i.test(u || '') ? esc(u) : '#');
export const on = (root, sel, event, fn) => $$(sel, root).forEach((el) => el.addEventListener(event, (e) => fn(el, e)));

export function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(el.timer);
  el.timer = setTimeout(() => el.classList.remove('show'), 2500);
}

export async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast('Copied');
  } catch {
    toast('Copy failed. Select the text and copy it.');
  }
}

// Minimal, escape-first Markdown for lessons and mentor replies
export function inline(text) {
  return esc(text)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
    .replace(/(^|[\s(])\*([^*\n]+)\*/g, '$1<em>$2</em>');
}
export function markdown(text) {
  return String(text || '').split('```').map((chunk, i) => {
    if (i % 2) return `<pre>${esc(chunk.replace(/^\w*\n/, ''))}</pre>`;
    return chunk.split('\n').map((line) => {
      if (/^#{1,6}\s/.test(line)) return `<h3>${inline(line.replace(/^#+\s/, ''))}</h3>`;
      if (/^\s*([-*•]|\d+\.)\s/.test(line)) return `<p class="li">${inline(line.replace(/^\s*[-*•]\s/, '• '))}</p>`;
      return line.trim() ? `<p>${inline(line)}</p>` : '';
    }).join('');
  }).join('');
}

export const pageHead = (title, sub = '') => `<header class="page-head"><h1 tabindex="-1">${esc(title)}</h1>${sub ? `<p>${esc(sub)}</p>` : ''}</header>`;
