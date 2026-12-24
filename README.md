# ⚡ HackVerse 0→Hero — Multilingual Hackathon Academy & Live Updates Agent

A complete, zero-dependency, interactive web app & mentor agent that teaches **everything about hackathons from absolute zero to winning advanced events** — in **12 languages** — with a **live filterable Hackathon Updates Hub**, **hands-on Builder Toolkit**, **Browser Permissions & Access Center**, and an **Interactive AI Mentor Agent**.

## ✨ Key Features

- **🎓 0 → Hero Hackathon Academy (6 Levels · 14 Deep Modules)**
  - From *"What is a Hackathon?"* (absolute zero, non-coders welcome) all the way to *Sponsor Track Stacking*, *Judging Table Psychology*, *3-Minute Championship Pitching*, *Prize Payouts (KYC / W-9 / W-8BEN)*, and *Turning Demos into Careers & Startups*.
  - Each module includes objectives, insider notes, Do's & Don'ts, ready-to-copy templates (Discord intro, `.gitignore`, README, 24h sprint blueprint, 7-slide pitch deck, sponsor matrix, post-hackathon post), audio Read Aloud, and interactive quizzes (+100 XP tracking).
- **🌐 12 Languages (with Full Arabic RTL)**
  - English, हिन्दी (Hindi), తెలుగు (Telugu), தமிழ் (Tamil), বাংলা (Bengali), Español (Spanish), Français (French), Deutsch (German), Português (Portuguese), 中文 (Chinese), 日本語 (Japanese), العربية (Arabic, RTL).
  - First-visit language onboarding modal + instant switcher in the sidebar and top bar.
- **🔴 Live Hackathon Updates Hub (Multi-Dimensional Filters)**
  - Zero-dependency Node.js proxy (`server.js`) fetches **live open & upcoming hackathons directly from Devpost's public API**, merged with curated verified listings from **MLH (2027 season), Unstop, Devfolio, and DoraHacks**.
  - Filter by: Search, Platform, Status (`Open` / `Upcoming` / `Closing ≤7 days`), Mode (`Online` / `In-Person` / `Hybrid`), Skill Level (`Beginner Friendly` / `Intermediate` / `Advanced`), Theme / Track, Prize Pool (`Cash`, `$1K+`, `$10K+`, `$25K+`, `$50K+`, `Swag`), Region, Free Entry, Saved Only, and Sort Order (`Featured`, `Closing Soonest`, `Highest Prize`, `Most Participants`, `A–Z`).
  - Direct official registration links, bookmarks, deadline desktop alerts, and one-click *"Prep Plan"* handoff to the AI Mentor.
- **🤖 Interactive AI Mentor Agent**
  - Works **instantly out of the box** (no API key required!) with a rich built-in hackathon expert engine, quick modes, follow-up chips, Read Aloud (TTS), Voice Input (STT), and live event recommendations.
  - **Optional Live LLM Mode**: connect your own **Gemini, OpenAI, Groq, OpenRouter, or custom OpenAI-compatible** API key inside **Access & Settings** (stored privately in browser `localStorage`) for unlimited free-form live AI tutoring in any language!
- **🛠️ Hands-On Builder Toolkit**
  - Winning Idea Validator & Judge Scorecard
  - 12h / 24h / 36h / 48h / 72h Timeline Generator
  - 3-Minute Pitch Practice Timer & Script Builder
  - Saved Pre-Submission Master Checklist
  - Winning Tech Stacks & Free APIs Finder
- **🔐 Browser Permissions & Direct Access Center**
  - Transparent one-click browser access toggles for Microphone, Desktop Notifications, Clipboard, direct external browser links to all major platforms, and Local Storage management.

## 🚀 Run Locally

Requires Node.js 18+ (no `npm install` needed — zero external dependencies!).

```bash
npm start
```

Then open **http://localhost:3456** in your browser.

## API Endpoints

- `GET /api/health` — Server status & cache count
- `GET /api/hackathons` — Cached (10 min) merged live Devpost + curated multi-platform hackathons (`?refresh=1` to force refresh)
- `POST /api/chat` — Optional proxy for user-provided Gemini / OpenAI / Groq / OpenRouter / custom LLM API keys
