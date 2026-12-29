import { pageHead } from '../ui.js';

export function render(el) {
  el.innerHTML = `${pageHead('About HackVerse')}
    <div class="card"><h2>What it is</h2><p>A free, open website with hackathon lessons, an event finder and planning tools. It is a student project and is not connected to Devpost, MLH, Unstop, Devfolio or DoraHacks.</p></div>
    <div class="card"><h2>Privacy</h2><p>There are no accounts, ads or analytics. Your progress and drafts stay in your browser.</p>
      <p>The site is hosted on GitHub Pages, so GitHub receives normal request logs. Event cards use clean typography with no third-party images loaded. If you turn on live AI, your messages go to the provider you choose.</p></div>
    <div class="card"><h2>Accuracy</h2><p>Event details can be wrong or out of date. Lessons are general advice. Always follow each event's own rules.</p>
      <p><a href="https://github.com/indhudhara9119/hackverse-zero-to-hero/issues" target="_blank" rel="noopener">Report a problem ↗</a></p></div>`;
}
