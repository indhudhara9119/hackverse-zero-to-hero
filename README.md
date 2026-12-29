# HackVerse

Free hackathon prep: lessons, an event finder and planning tools.

**Live:** https://indhudhara9119.github.io/hackverse-zero-to-hero/

## The problem
First-time participants must learn how hackathons work, find an event they can join, and finish on time, usually from scattered sources.

## Features
- 14 lessons with templates and a quick check, plus saved progress
- Events from Devpost and a small hand-picked list, with filters and saving
- "For you": rule-based ranking that shows its reasons
- Toolkit: idea score, timeline, pitch timer and script, checklist, README generator, stacks
- Mentor: offline guide with prepared answers; optional live AI with your own key

## How it works
```
Devpost ─┐
         ├─ scripts/sync-snapshot.js ── hackathons-snapshot.json ── browser (GitHub Pages)
data/ ───┘        (GitHub Actions, every 6 hours)                  └─ localStorage
```
Plain HTML, CSS and JavaScript with no dependencies. No server and no accounts.

## Run and test
```bash
npm start      # http://localhost:3456
npm test
npm run sync   # refresh the event list
```

## Recommendation rules
Points for matching interests, experience level, online or same region, and 5–30 days left; points removed for in-person events elsewhere or under 2 days left. See `public/js/recommend.js`. The weights are hand-chosen and **not yet evaluated with users**.

## Limitations
- English only. No sign-in or sync between devices.
- The offline mentor matches keywords; it is not an AI model.
- Hand-picked events are typed by hand and can be wrong.
- The Devpost endpoint used is not a documented public API and may change.
- GitHub pauses scheduled workflows in inactive public repos, and Devpost can be unreachable, so the feed can go stale. The site shows a warning.

## Future work
Real accounts and sync with per-user database rules, a user study of the recommendations, and a server-side AI mentor with rate limits.
