import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseRoute } from '../public/js/router.js';
import { refreshDates, extractUniqueThemes, filterAndSortHackathons, DEFAULT_FILTERS } from '../public/js/hackathons.js';
import { recommend } from '../public/js/recommend.js';
import { generateTimeline } from '../public/js/tools.js';
import { MODULES } from '../public/js/curriculum.js';
import { askMentorAgent } from '../public/js/agent.js';
import { inferRegion, parsePeriod } from '../lib/normalize.js';
import { markdown, safeUrl } from '../public/js/ui.js';

test('deep links, including the older form', () => {
  assert.deepEqual(parseRoute('#/academy/m9'), { view: 'academy', param: 'm9' });
  assert.equal(parseRoute('#academy').view, 'academy');
  assert.equal(parseRoute('#/hackathons').view, 'events');
  assert.equal(parseRoute('#/nope').view, 'home');
});
test('finished events are hidden and countdowns recalculated', () => {
  const out = refreshDates([{ endDate: '2026-01-01' }, { startDate: '2026-02-01', endDate: '2026-02-10' }], new Date('2026-02-05T12:00:00'));
  assert.equal(out.length, 1);
  assert.equal(out[0].daysLeft, 5);
});
test('dates and regions are read correctly', () => {
  assert.equal(parsePeriod('Dec 22, 2026 - Jan 25, 2027').endDate, '2027-01-25');
  assert.equal(inferRegion('Bengaluru', 'In-Person'), 'India / Asia');
  assert.equal(inferRegion('Milwaukee', 'In-Person'), 'Other');
});
test('recommendations explain themselves', () => {
  const events = [
    { id: 'a', themes: ['Machine Learning/AI'], mode: 'Online', level: 'Beginner Friendly', status: 'open', daysLeft: 10 },
    { id: 'b', themes: ['Blockchain'], mode: 'In-Person', region: 'Europe', status: 'open', daysLeft: 1 },
  ];
  const out = recommend(events, { interests: ['AI / ML'], experience: 'new', region: 'India / Asia' });
  assert.deepEqual(out.map((r) => r.event.id), ['a']);
  assert.ok(out[0].reasons.length >= 3);
});
test('every timeline phase has a length', () => {
  for (const h of [12, 24, 36, 48, 72]) assert.ok(generateTimeline(h).every((p) => p.end > p.start), `${h}h`);
});
test('every lesson has a valid quiz', () => {
  for (const m of MODULES) assert.ok(m.quiz.options[m.quiz.answer], m.id);
});
test('offline mentor matches the question asked', async () => {
  const ask = async (content) => (await askMentorAgent({ messages: [{ role: 'user', content }], liveHackathons: [], llmConfig: {} })).content;
  assert.match(await ask('How do judges score projects?'), /Judging/);
  assert.match(await ask('What is the best free tech stack for beginners?'), /Stacks/);
  const ideas = await ask('Give me 3 winning hackathon ideas');
  assert.match(ideas, /3 High-Impact Winning Hackathon Ideas/);
  assert.ok(!ideas.includes('4. **Personal Exam'));
});
test('themes deduplicate Blockchain/Web3 and omit COVID-19', () => {
  const sample = [
    { id: '1', themes: ['Blockchain', 'COVID-19'] },
    { id: '2', themes: ['Blockchain/Web3', 'AI'] },
  ];
  assert.deepEqual(extractUniqueThemes(sample), ['AI', 'Blockchain / Web3']);
  const filtered = filterAndSortHackathons(sample, { ...DEFAULT_FILTERS, theme: 'Blockchain / Web3' });
  assert.equal(filtered.length, 2);
});
test('rendered text cannot inject HTML or script links', () => {
  assert.ok(!markdown('<img src=x onerror=alert(1)>').includes('<img'));
  assert.equal(safeUrl('javascript:alert(1)'), '#');
});
test('the offline cache list matches real files', () => {
  const sw = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');
  const names = [...sw.matchAll(/\['([^\[\]]+)'\]\.map\(\(n\) => `\.\/js\/(views\/)?/g)];
  assert.equal(names.length, 2);
  for (const [, list, dir = ''] of names) {
    for (const n of list.split("', '")) readFileSync(new URL(`../public/js/${dir}${n}.js`, import.meta.url));
  }
});
