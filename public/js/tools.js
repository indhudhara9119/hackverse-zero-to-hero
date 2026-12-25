export const SUBMISSION_CHECKLIST = [
  { id: 'c1', text: 'Read Rules & Judging Criteria one final time — zero rule violations.' },
  { id: 'c2', text: 'Verified exact deadline in my local timezone (buffer: submit 2 hrs early!).' },
  { id: 'c3', text: 'Live Demo URL works cleanly in an Incognito browser window AND on mobile.' },
  { id: 'c4', text: 'GitHub repository is set to PUBLIC (unless rules require private).' },
  { id: 'c5', text: 'No `.env` or secret API keys leaked anywhere in Git history or frontend JS.' },
  { id: 'c6', text: 'README.md includes tagline, live link, demo video, screenshots, stack & setup.' },
  { id: 'c7', text: 'Demo video is strictly under the time limit & set to PUBLIC or UNLISTED (not Private!).' },
  { id: 'c8', text: 'Audio is clear in demo video and browser is zoomed in for easy reading.' },
  { id: 'c9', text: 'Thumbnail / banner image is crisp, high-contrast, with project name + tagline.' },
  { id: 'c10', text: 'Sponsor APIs/SDKs clearly listed & demonstrated for every targeted bounty.' },
  { id: 'c11', text: 'All teammates added accurately on Devpost / Unstop / Devfolio / DoraHacks.' },
  { id: 'c12', text: 'Team prize-split agreement confirmed & offline backup video saved locally.' },
];

export const STACK_FINDER = [
  {
    name: 'Zero-Build Web Starter',
    track: 'Beginner',
    level: 'Level 0–1',
    frontend: 'HTML5 + Modern CSS + Vanilla JS',
    backend: 'Node.js built-in HTTP / Express',
    db: 'localStorage / JSON / Supabase',
    host: 'Vercel / Render',
    why: 'Fastest possible path from blank folder to live demo with zero bundler errors!',
  },
  {
    name: 'Modern Full-Stack SaaS',
    track: 'Web',
    level: 'Level 2–4',
    frontend: 'Next.js / React + Tailwind CSS',
    backend: 'Next.js API Routes / Node.js',
    db: 'Supabase (Postgres + Auth + Realtime)',
    host: 'Vercel (free instant CI/CD)',
    why: 'Industry-standard hackathon winner stack for polished dashboards & web apps.',
  },
  {
    name: 'Lightning AI Agent / RAG',
    track: 'AI / ML',
    level: 'Level 2–4',
    frontend: 'React / Next.js or Streamlit',
    backend: 'Python FastAPI or Node.js',
    db: 'pgvector / Chroma / Supabase',
    host: 'Render / HuggingFace Spaces',
    why: 'Pair with Gemini Flash or Groq for ultra-fast responses during live judging!',
  },
  {
    name: 'Voice AI Assistant',
    track: 'Voice / AI',
    level: 'Level 2–4',
    frontend: 'Web Speech API (zero API key!) + React',
    backend: 'Twilio Voice / ElevenLabs + LLM',
    db: 'Firebase / Supabase',
    host: 'Railway / Render',
    why: 'Live voice demos consistently steal the room — judges instantly lean in!',
  },
  {
    name: 'Cross-Platform Mobile App',
    track: 'Mobile',
    level: 'Level 2–3',
    frontend: 'Expo (React Native) or Responsive PWA',
    backend: 'Supabase Edge Functions',
    db: 'Supabase / Firebase',
    host: 'Expo Go / Vercel PWA',
    why: 'Skip App Store delays — let judges open or scan a QR code immediately!',
  },
  {
    name: 'Web3 / On-Chain Prototype',
    track: 'Web3',
    level: 'Level 3–4',
    frontend: 'Next.js + Wagmi + RainbowKit',
    backend: 'Hardhat / Foundry + Solidity',
    db: 'Testnet (Base Sepolia / Sepolia) + IPFS',
    host: 'Vercel',
    why: 'Great for DoraHacks, Devfolio, and ETHGlobal bounties with high prize-to-team ratios.',
  },
  {
    name: 'No-Code Rapid MVP',
    track: 'Beginner',
    level: 'Level 0–1',
    frontend: 'Bolt / Lovable / FlutterFlow / Bubble',
    backend: 'Make.com / n8n / Zapier',
    db: 'Airtable / Supabase',
    host: 'Built-in 1-click publish',
    why: 'Lets non-coders ship real working solutions in hours (verify event allows no-code first!).',
  },
];

export const FREE_APIS = [
  { name: 'Gemini API', category: 'AI / LLM', note: 'Free tier for prototyping, fast multimodal text/vision', url: 'https://ai.google.dev/' },
  { name: 'Groq Cloud', category: 'AI / LLM', note: 'Blazing-fast open LLM inference for zero-lag demos', url: 'https://console.groq.com/' },
  { name: 'OpenRouter', category: 'AI / LLM', note: 'One API key for dozens of free & paid AI models', url: 'https://openrouter.ai/' },
  { name: 'Supabase', category: 'Database / Auth', note: 'Free Postgres DB, Auth, Storage, Vector & Realtime', url: 'https://supabase.com/' },
  { name: 'Vercel', category: 'Hosting', note: 'Instant free frontend + serverless deploys from GitHub', url: 'https://vercel.com/' },
  { name: 'Render', category: 'Hosting', note: 'Free web services for Node.js & Python backends', url: 'https://render.com/' },
  { name: 'Open-Meteo', category: 'Weather', note: '100% free weather API with zero API key required', url: 'https://open-meteo.com/' },
  { name: 'Leaflet + OpenStreetMap', category: 'Maps', note: 'Free interactive maps without billing setup', url: 'https://leafletjs.com/' },
  { name: 'Web Speech API', category: 'Voice', note: 'Built right into Chrome/Edge for free STT & TTS', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API' },
  { name: 'Twilio', category: 'Voice / SMS', note: 'Trial credits + frequent major hackathon bounties', url: 'https://www.twilio.com/' },
];

export function generateTimeline(totalHours = 24) {
  const h = Number(totalHours) || 24;
  const pct = (p) => Math.round(h * p * 2) / 2; // half-hour steps
  const marks = [
    { start: 0, end: pct(0.08), phase: 'Ideate, Read Rubric & Setup', detail: 'Pick P0 idea, read judging weights, create GitHub repo, deploy blank stub.' },
    { start: pct(0.08), end: pct(0.25), phase: 'Core Skeleton & Contracts', detail: 'Build main UI layout with mock data + first backend/AI endpoint.' },
    { start: pct(0.25), end: pct(0.55), phase: 'Core Build & Magic Flow', detail: 'Wire real API/AI end-to-end. Verify the ONE "aha!" demo journey works!' },
    { start: pct(0.55), end: pct(0.72), phase: 'Polish, Presets & Edge Cases', detail: 'Add 1-click sample buttons, clean typography, mobile layout, loading/error states.' },
    { start: pct(0.72), end: pct(0.78), phase: '🧊 FEATURE FREEZE & Live Deploy', detail: 'Stop adding new features! Merge, deploy, test on Incognito & mobile.' },
    { start: pct(0.78), end: pct(0.9), phase: 'README, 7-Slide Deck & 2-Min Video', detail: 'Record crisp narration, upload Unlisted/Public YouTube, take screenshots.' },
    { start: pct(0.9), end: pct(0.94), phase: '✅ EARLY DRAFT SUBMIT', detail: 'Submit on Devpost/Unstop/Devfolio early! Confirm all links work.' },
    { start: pct(0.94), end: h, phase: 'Rehearse Pitch & Buffer', detail: 'Practice 3-min pitch 4× targeting 2:45. Relax & sleep a little!' },
  ];
  return marks;
}
