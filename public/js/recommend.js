// Explainable event ranking: every point added comes with a reason shown to the user
export const INTERESTS = {
  'AI / ML': /machine|\bai\b|voice/i,
  Web: /web/i,
  Mobile: /mobile/i,
  'Hardware / IoT': /iot|hardware|embedded|robot/i,
  'Social good': /social|education|health|environment/i,
  'Fintech / Web3': /fintech|blockchain|web3/i,
};

export function scoreEvent(event, profile) {
  let score = 0;
  const reasons = [];
  const add = (points, reason) => { score += points; reasons.push(reason); };

  const matched = (profile.interests || []).filter((i) => INTERESTS[i] && (event.themes || []).some((t) => INTERESTS[i].test(t)));
  if (matched.length) add(30 + 10 * (matched.length - 1), `Matches ${matched.join(', ')}`);
  if (profile.experience === 'new' && event.level === 'Beginner Friendly') add(25, 'Beginner friendly');
  if (profile.experience === 'some' && event.level === 'Intermediate') add(20, 'Fits your experience');
  if (profile.experience === 'pro' && (event.prizeUsd || 0) >= 10000) add(20, 'Large prize pool');
  if (event.mode === 'Online') add(15, 'Join from anywhere');
  else if (profile.region && event.region === profile.region) add(20, `In ${profile.region}`);
  else add(-25, 'In person, outside your region');
  if (typeof event.daysLeft === 'number' && event.status === 'open') {
    if (event.daysLeft >= 5 && event.daysLeft <= 30) add(20, `${event.daysLeft} days to build`);
    else if (event.daysLeft < 2) add(-20, 'Almost no time left');
  }
  return { score, reasons };
}

export function recommend(events, profile, limit = 6) {
  return events
    .map((event) => ({ event, ...scoreEvent(event, profile) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || (a.event.daysLeft ?? 999) - (b.event.daysLeft ?? 999))
    .slice(0, limit);
}
