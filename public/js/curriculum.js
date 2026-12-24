export const LEVELS = [
  { id: 'all', label: 'All Levels', icon: '🗺️' },
  { id: 'level0', label: 'Level 0 · Zero', icon: '🌱' },
  { id: 'level1', label: 'Level 1 · Rookie', icon: '🧭' },
  { id: 'level2', label: 'Level 2 · Builder', icon: '🔨' },
  { id: 'level3', label: 'Level 3 · Strategist', icon: '🎯' },
  { id: 'level4', label: 'Level 4 · Pro Winner', icon: '🏆' },
  { id: 'level5', label: 'Level 5 · Ecosystem', icon: '🚀' },
];

export const MODULES = [
  {
    id: 'm1-what-is-hackathon',
    num: 1,
    level: 'level0',
    icon: '🌱',
    duration: '8 min',
    title: 'What is a Hackathon? (Absolute Zero)',
    summary: 'No coding experience? No problem. Learn what actually happens at a hackathon, common myths busted, and how beginners win.',
    summaryLocal: {
      hi: 'कोडिंग नहीं आती? कोई बात नहीं! जानें हैकथॉन में असल में क्या होता है, बड़े मिथक और शुरुआत करने वाले कैसे जीतते हैं।',
      te: 'కోడింగ్ అనుభవం లేదా? పర్వాలేదు! హ్యాకథాన్‌లో అసలు ఏమి జరుగుతుందో, బిగినర్స్ ఎలా గెలుస్తారో సున్నా నుండి నేర్చుకోండి.',
      ta: 'கோடிங் அனுபவம் இல்லையா? கவலைப்பட வேண்டாம்! ஹேக்கத்தானில் உண்மையில் என்ன நடக்கும் என்பதை பூஜ்ஜியத்திலிருந்து கற்றுக்கொள்ளுங்கள்.',
      bn: 'কোডিং অভিজ্ঞতা নেই? সমস্যা নেই! হ্যাকাথনে আসলে কী হয় এবং নতুনরা কীভাবে জেতে তা শিখুন।',
      es: '¿Sin experiencia programando? No importa. Aprende qué pasa realmente en un hackathon y cómo ganan los principiantes.',
      fr: 'Aucune expérience en code ? Pas de problème. Découvrez ce qui se passe vraiment lors d’un hackathon.',
      de: 'Keine Programmiererfahrung? Kein Problem. Lerne, was bei einem Hackathon wirklich passiert.',
      pt: 'Sem experiência em código? Sem problemas. Entenda o que acontece em um hackathon e como iniciantes vencem.',
      zh: '零编程基础？完全没关系！了解黑客松到底是什么、打破常见误区，看看新手如何也能脱颖而出。',
      ja: 'プログラミング未経験でも大丈夫！ハッカソンとは何か、初心者でも勝てる理由をゼロから解説します。',
      ar: 'لا تملك خبرة في البرمجة؟ لا مشكلة! تعرّف على ما يحدث فعليًا في الهاكاثون وكيف يفوز المبتدئون.',
    },
    objectives: [
      'Understand the word "hackathon" = "hack" (creative building) + "marathon" (short sprint, usually 24–72 hours).',
      'Bust the #1 myth: "hackathons are NOT about hacking into systems or being a genius coder."',
      'Know the 3 formats: Online (virtual worldwide), In-Person (campus/venue with food & swag), and Hybrid.',
      'See the 5 winning benefits even if you don’t win cash: portfolio project, teammates, mentor feedback, free cloud credits, and internships.',
    ],
    deepDive: [
      'Most hackathons are **free to enter** (especially MLH, Devpost, Devfolio, and Unstop events).',
      'Non-coders are **essential**: teams desperately need designers (Figma/Canva), researchers, testers, and storytellers who present the final demo.',
      'With modern AI coding tools, a motivated beginner can build a working interactive prototype in a single weekend.',
      'Your only goal in your **first hackathon** is simple: **Submit a working demo before the deadline.** Finishing already puts you ahead of 50%+ of registrants!',
    ],
    dos: [
      'Pick a "Beginner Friendly" event (like MLH Global Hack Week or Devpost open tracks) for your first try.',
      'Join the event Discord/Slack 2–3 days early to introduce yourself and meet teammates.',
      'Treat it as a safe playground to learn one new tool or API.',
    ],
    donts: [
      'Don’t wait until you "know everything" before joining your first hackathon — you learn by doing.',
      'Don’t skip sleeping for 48 hours straight; exhausted teams build buggy demos and pitch poorly.',
      'Don’t reuse an old finished project — nearly all rules disqualify pre-built code.',
    ],
    templateTitle: 'Your First Discord Intro Message (Copy & Paste)',
    template: `Hi everyone! 👋 I'm [Your Name], joining my [first / second] hackathon!
• Skills / Role: [e.g., Beginner Web Dev / UI Designer / AI Explorer / Pitcher]
• Interests: [e.g., AI, Education, Health, Social Good]
• Timezone: [e.g., IST / EST / UTC+1]
• What I want to build: Open to creative ideas that solve a real everyday problem!
DM me if you'd like to team up! 🚀`,
    quiz: {
      question: 'What is the most realistic and effective goal for your very first hackathon?',
      options: [
        'Build a production-ready startup for 1 million users with zero bugs',
        'Finish and submit a working demo before the deadline while learning',
        'Stay awake for 48 hours straight coding alone without talking to anyone',
        'Wait 2 years until you memorize every programming language',
      ],
      answer: 1,
      explanation: 'Finishing and submitting a working prototype puts you ahead of more than half of all registered hackers and gives you a real portfolio project!',
    },
  },
  {
    id: 'm2-platforms-and-selection',
    num: 2,
    level: 'level0',
    icon: '🧭',
    duration: '10 min',
    title: 'Choosing the Right Hackathon & Reading Rules',
    summary: 'Master Devpost, MLH, Unstop, Devfolio, and DoraHacks — and learn how to decode eligibility, tracks, and judging rubrics.',
    summaryLocal: {
      hi: 'Devpost, MLH, Unstop, Devfolio और DoraHacks को समझें और नियम व जजिंग क्राइटेरिया पढ़ना सीखें।',
      es: 'Domina Devpost, MLH, Unstop, Devfolio y DoraHacks, y aprende a leer reglas y rúbricas de evaluación.',
      zh: '掌握 Devpost、MLH、Unstop、Devfolio 和 DoraHacks 五大平台，学会看懂比赛规则和评分标准。',
      ar: 'تعرّف على منصات Devpost وMLH وUnstop وDevfolio وDoraHacks وكيفية قراءة القواعد ومعايير التحكيم.',
    },
    objectives: [
      'Know which platform matches your goal: Devpost (largest global public ecosystem), MLH (students & beginners), Unstop (India/early career), Devfolio (Web3 & community), DoraHacks (Web3/AI grants).',
      'Always read the **Rules** and **Judging Criteria** tabs BEFORE writing a single line of code.',
      'Spot red flags (unclear payouts, hidden fees, unrealistic IP takeover clauses).',
      'Check country eligibility, student status, age limits (13+/18+), and team size (usually 1–4 or 3–5).',
    ],
    deepDive: [
      '**Prize vs. Competition Ratio**: A $2,000 beginner hackathon with 200 people is often easier to win than a $50,000 event with 10,000 experts — pick events matching your current level!',
      '**Submission Requirements**: Check early whether you need a live URL, a public GitHub repo, a 2-minute YouTube/Loom demo video, a slide deck, or specific sponsor API usage.',
      '**Timezone Trap**: Deadlines are often listed in UTC, PST, EST, or IST. Convert the deadline to your local time and set an alarm **2 hours early**.',
    ],
    dos: [
      'Use our Live Hackathons tab to filter by "Beginner Friendly", "Online", and "Free Entry".',
      'Bookmark the official rules page and write down the exact judging weights (e.g., 25% Impact, 25% Tech, 25% Design, 25% Demo).',
      'Check if sponsors offer free API credits on the Resources tab.',
    ],
    donts: [
      'Don’t miss the submission deadline by 1 minute — Devpost/Unstop portals lock strictly.',
      'Don’t join a hackathon that requires you to pay a registration fee unless it is a well-known verified conference.',
      'Don’t ignore sponsor track requirements (missing one required SDK disqualifies you from that prize).',
    ],
    templateTitle: '5-Minute Pre-Registration Check Sheet',
    template: `Event Name: _______________________
Platform: [ ] Devpost [ ] MLH [ ] Unstop [ ] Devfolio [ ] DoraHacks
My Local Deadline (minus 2 hrs buffer): _______________________
Team Size Allowed: _____ | Eligible (age/country/student)? [ ] Yes
Required Deliverables:
  [ ] Working Live URL / APK
  [ ] Public GitHub Repository
  [ ] Demo Video (Max length: ___ min)
  [ ] Slide Deck / Devpost Writeup
Judging Rubric Weights:
  1. _______________ (___%)
  2. _______________ (___%)
  3. _______________ (___%)
Target Sponsor Track(s): _______________________`,
    quiz: {
      question: 'When should you read the official Rules and Judging Criteria?',
      options: [
        '10 minutes before the submission deadline',
        'After the winners are announced',
        'Before choosing your idea or writing a single line of code',
        'Never — judges only look at how many lines of code you wrote',
      ],
      answer: 2,
      explanation: 'Knowing the rubric and required deliverables upfront prevents disqualification and aligns your whole build with what judges actually score.',
    },
  },
  {
    id: 'm3-essential-setup',
    num: 3,
    level: 'level1',
    icon: '💻',
    duration: '12 min',
    title: 'Zero-Friction Developer & Account Setup',
    summary: 'Prepare your laptop, browser, accounts, and free hosting BEFORE the clock starts so you never waste 6 hours installing tools.',
    summaryLocal: {
      hi: 'हैकथॉन शुरू होने से पहले अपना लैपटॉप, GitHub, VS Code, और फ्री होस्टिंग तैयार रखें ताकि समय बर्बाद न हो।',
      es: 'Prepara tu entorno (VS Code, GitHub, Node/Python, despliegue gratuito) ANTES de que empiece el reloj.',
      zh: '在比赛倒计时开始前准备好 VS Code、GitHub、Node/Python 和免费部署平台，避免浪费宝贵的开发时间。',
      ar: 'جهّز بيئة العمل وحساباتك المجانية قبل بدء المؤقت حتى لا تضيع ساعات في التثبيت.',
    },
    objectives: [
      'Install your core toolkit: VS Code (or Cursor/OpenCode), Git, Node.js LTS, Python 3.x, and Postman/Thunder Client.',
      'Set up free accounts ahead of time: GitHub, Vercel/Netlify/Render/Railway, Supabase/Firebase, Figma, Loom/OBS, and YouTube (for unlisted demo videos).',
      'Create a clean browser profile/folder for hackathon tabs and bookmarked API docs.',
      'Know the golden rule: "If you have never used a tool before, either test a 5-minute Hello World BEFORE the hackathon or pick a tool you already know."',
    ],
    deepDive: [
      '**Account Warmup**: Creating cloud accounts (AWS, Google Cloud, Twilio, MongoDB Atlas) during a hackathon can trigger verification delays or credit card holds. Activate them 48 hours early!',
      '**Environment Security**: Never commit `.env` API keys to GitHub! Create a `.gitignore` file immediately and store secrets in Vercel/Render environment settings.',
      '**Hardware / In-Person Pack**: Bring charger + extension strip, headphones, water bottle, notebook, jacket (venues are freezing!), student ID, and a phone hotspot backup in case venue Wi-Fi crashes.',
    ],
    dos: [
      'Keep a reusable starter boilerplate (empty React/Next/HTML template with CSS ready).',
      'Install OBS Studio or Loom early and test a 15-second screen+mic recording.',
      'Test `git push` from your laptop so SSH/token login works smoothly.',
    ],
    donts: [
      'Don’t update your OS or major SDKs the morning of the hackathon.',
      'Don’t push your OpenAI/Gemini/Stripe API keys to a public GitHub repo (bots scrape and drain them in seconds!).',
      'Don’t rely solely on one teammate having all logins or deployment access.',
    ],
    templateTitle: '.gitignore & Ready-to-Hack Checklist',
    template: `# Essential .gitignore (create in minute 1!)
node_modules/
.env
.env.local
dist/
build/
__pycache__/
*.pyc
.DS_Store

# Pre-Hackathon Account Readiness:
[ ] GitHub account + SSH/token push tested
[ ] Devpost / MLH / Unstop / Devfolio profile completed
[ ] Vercel / Netlify / Render free tier connected to GitHub
[ ] Supabase / Firebase project ready
[ ] Figma / Canva account for slides & UI
[ ] Loom / OBS tested for screen + audio recording`,
    quiz: {
      question: 'Which mistake causes the most dangerous security issue during hackathons?',
      options: [
        'Using dark mode in VS Code',
        'Pushing .env files containing real API keys to a public GitHub repo',
        'Creating a README file early',
        'Recording a backup video with Loom',
      ],
      answer: 1,
      explanation: 'Automated bots scan public GitHub repositories within seconds for exposed API keys. Always add .env to .gitignore immediately!',
    },
  },
  {
    id: 'm4-teams-and-roles',
    num: 4,
    level: 'level1',
    icon: '🤝',
    duration: '10 min',
    title: 'Team Formation & High-Performance Roles',
    summary: 'Solo vs. Team? Learn the Hacker-Hipster-Hustler formula and how to divide work so nobody blocks anyone else.',
    summaryLocal: {
      hi: 'अकेले खेलें या टीम बनाएं? जानें जीतने वाली टीम में कौन-से रोल होते हैं और काम कैसे बाँटें।',
      es: '¿Solo o en equipo? Aprende la fórmula Hacker-Hipster-Hustler y cómo dividir tareas sin bloqueos.',
      zh: '单打独斗还是组队？掌握经典的“黑客+设计师+演讲者”黄金组合与高效分工法则。',
      ar: 'فردي أم ضمن فريق؟ تعرّف على الأدوار الأساسية وتقسيم المهام دون تضارب.',
    },
    objectives: [
      'Understand the **Golden Trio** of winning hackathon teams: **Hacker** (frontend/backend/AI builder), **Hipster** (UI/UX designer & product flow), **Hustler** (problem research, pitch deck, demo video, Devpost writeup).',
      'Balance team size: 3–4 people is the sweet spot (enough hands to parallelize, small enough to communicate fast).',
      'Pick ONE team lead/timekeeper who checks progress every 3 hours and cuts scope when time runs tight.',
    ],
    deepDive: [
      '**How to spot great teammates in Discord**: Look for builders who reply clearly, share their timezone and commitment hours (e.g., "I can put in 12 hours Sat + 8 hours Sun"), and are excited to *finish*, not just brainstorm.',
      '**Going Solo?** Totally viable! Especially for online AI/web hackathons. Just keep your scope ultra-tight: 1 killer screen, 1 API, 1 unforgettable user flow.',
      '**Avoiding Silent Disasters**: Use a 10-minute standup every 4 hours: (1) What is done? (2) What is blocked? (3) What are we cutting?',
    ],
    dos: [
      'Define exact API contracts (JSON shape) in Hour 2 so Frontend and Backend build in parallel with mock data.',
      'Assign ONE person to own the pitch deck, demo script, and submission form starting at Hour 12 (not Hour 23!).',
      'Agree on communication channel + sleep schedule right away.',
    ],
    donts: [
      'Don’t join a team of 4 backend engineers with zero design or presentation focus.',
      'Don’t disappear for 8 hours without pushing code or sending a status update.',
      'Don’t start building without agreeing on the exact ONE sentence describing what your app does.',
    ],
    templateTitle: 'Team Kickoff Agreement (10 Minutes)',
    template: `Team Name: ____________________
One-Line Project Pitch: "We help [who] do [what] so that [measurable benefit]."

Roles & Owners:
• Frontend / UI: ___________ (Owns demo screen + responsive layout)
• Backend / AI / API: ___________ (Owns endpoints + integration)
• Design / Deck / Video: ___________ (Owns Figma, slides, README, Devpost)
• Integration Lead (Git): ___________ (Merges PRs + deploys live URL)

Sync Schedule: Every 4 hours (10-min standup)
Feature Freeze Time: ___ hours before deadline (no new features after this!)
Primary Channel: Discord / WhatsApp / Slack`,
    quiz: {
      question: 'In a winning hackathon team, when should someone start working on the pitch deck, demo script, and submission page?',
      options: [
        '5 minutes before the portal closes',
        'Around the midpoint of the hackathon (with a clear owner)',
        'Only after winning first place',
        'Never — judges ignore descriptions and videos',
      ],
      answer: 1,
      explanation: 'Starting the submission story halfway through guarantees clear slides, a polished video, and zero last-minute panic!',
    },
  },
  {
    id: 'm5-winning-ideas',
    num: 5,
    level: 'level2',
    icon: '💡',
    duration: '12 min',
    title: 'Finding a Winning Problem & Idea Validation',
    summary: 'Stop building generic "AI chatbot #948." Learn how repeat winners uncover sharp, memorable, judge-stopping ideas.',
    summaryLocal: {
      hi: 'सामान्य AI चैटबॉट की जगह ऐसा यूनिक और असरदार आइडिया कैसे ढूँढें जो जज को तुरंत पसंद आए।',
      es: 'Deja de construir "otro chatbot genérico". Descubre cómo encontrar ideas memorables que impacten a los jueces.',
      zh: '告别千篇一律的“又一个聊天机器人”，学会挖掘让评委眼前一亮的真实痛点与创意。',
      ar: 'توقف عن بناء أفكار مكررة! تعلّم كيف تجد فكرة مبتكرة ومقنعة تبهر الحكّام.',
    },
    objectives: [
      'Start from a **painful, specific problem** — never from "let’s just slap AI onto something."',
      'Apply the **3-Filter Winning Idea Test**: (1) Can a judge understand it in 10 seconds? (2) Can we show a dramatic "before vs. after" in a 60-second demo? (3) Can we actually build the core flow in 12 hours?',
      'Stand out by combining **specific niche user + real pain + fresh insight** (e.g., instead of "AI study helper", build "Voice-first exam coach for rural students in their native dialect with offline flashcards").',
    ],
    deepDive: [
      '**Best Places to Find Ideas**: Personal annoyances, your campus/community, accessibility gaps (blind/deaf/elderly users), disaster/health workflows, small business paperwork, or reading the sponsor’s exact blog/docs for what they *wish* someone would build.',
      '**Avoid the Overdone Trio** (unless you have a wild, working twist): Generic to-do list, generic chatbot wrapper, generic stock predictor.',
      '**Use the Problem-Proof Statement**: "Right now, [User] wastes [time/money/life] doing [workaround]. Our app turns that into a [1-click/30-second] flow."',
    ],
    dos: [
      'Brainstorm 10 rough ideas in 20 minutes, score each on Impact / Feasibility / Wow-Factor, and pick #1.',
      'Validate with a mentor at the hackathon during Hour 2: "If you saw this as a judge, what would worry you?"',
      'Make sure the idea directly matches the hackathon theme or sponsor API.',
    ],
    donts: [
      'Don’t spend 8 hours debating ideas — lock your idea by Hour 2 and start prototyping.',
      'Don’t build a platform that requires 10,000 users before it looks cool (cold-start problem kills demos).',
      'Don’t fake results — judges respect a small real demo way more than a giant fake mockup.',
    ],
    templateTitle: 'The 10-Second Idea Scorecard',
    template: `Idea Name: ___________________________
Target User (be specific!): ___________________________
Pain Today (number or real story): ___________________________
The "Magic Moment" in our Demo: ___________________________
Theme / Sponsor Fit (1-5): ___ / 5
Wow Factor (1-5): ___ / 5
Can we build it in 12 hrs? (1-5): ___ / 5
Clarity in 10 seconds? (1-5): ___ / 5
TOTAL: ___ / 20  (Aim for 16+ before locking!)`,
    quiz: {
      question: 'Which idea is strongest for a 36-hour hackathon?',
      options: [
        'A decentralized global bank replacing all countries’ currencies',
        'A generic ChatGPT wrapper with no specific user or theme',
        'A live voice assistant that translates emergency hospital symptoms into the doctor’s language in real time',
        'A social network that only becomes useful after 1 million signups',
      ],
      answer: 2,
      explanation: 'Specific user + high real-world impact + instant live "aha!" moment in a 60-second demo beats vague or impossible platforms every time.',
    },
  },
  {
    id: 'm6-mvp-and-timeline',
    num: 6,
    level: 'level2',
    icon: '⏱️',
    duration: '10 min',
    title: 'MVP Scoping & The Golden 24h / 48h Timeline',
    summary: 'Win the clock! Cut 70% of features ruthlessly so your ONE core "good path" works flawlessly on stage.',
    summaryLocal: {
      hi: 'समय जीतना सीखें! 70% एक्स्ट्रा फीचर हटाएं और 24/48 घंटे का परफेक्ट टाइमलाइन बनाएं।',
      es: 'Domina el reloj: recorta el 70% de funciones para que el flujo principal funcione perfecto en la demo.',
      zh: '学会掌控时间！果断砍掉 70% 非核心功能，让最惊艳的主流程在演示时稳如磐石。',
      ar: 'أتقن إدارة الوقت وركّز على النموذج الأولي MVP لتقديم عرض خالٍ من الأعطال.',
    },
    objectives: [
      'Separate **P0 (Must-have for the 90-second demo)** from **P1 (Nice polish)** and **P2 (Cut it! Mention as "Future Roadmap" on your last slide)**.',
      'Follow the **Golden 24-Hour Split**: 2h Ideation & Setup → 14h Core Build → 3h Integration & Deploy → 3h Polish, Video & Slides → 2h Buffer & Submit.',
      'Always build the **visible demo path FIRST** (frontend + live working backend endpoint) before login screens, settings pages, or admin dashboards!',
    ],
    deepDive: [
      '**Skip Auth Unless Required**: Nobody wants to watch you type a password and verify an email during a 3-minute pitch. Use a "Try Instant Demo" button or seeded sample data!',
      '**The Hour-18 Rule**: At 75% of the hackathon, declare **FEATURE FREEZE**. Stop adding new features. Only fix bugs, deploy, record the backup video, and sharpen your story.',
      '**Plan Sleep in Shifts**: Even 3–4 hours of real sleep dramatically boosts debugging speed and pitch energy.',
    ],
    dos: [
      'Use our interactive **Timeline Generator** in the Builder Toolkit for your exact event length (24h/36h/48h).',
      'Deploy a blank "Hello World" live URL by Hour 4 so deployment never surprises you at Hour 23.',
      'Upload your draft Devpost/Unstop submission 3 hours early (you can usually keep editing until the deadline!).',
    ],
    donts: [
      'Don’t spend 6 hours building a login/signup page before your core magic feature works.',
      'Don’t start refactoring working code 2 hours before submission.',
      'Don’t leave video recording/exporting for the final 20 minutes.',
    ],
    templateTitle: 'Golden 24-Hour Sprint Blueprint',
    template: `Hours 0–2   : Read rubric, lock P0 idea, sketch 3 screens, create repo + deploy stub
Hours 2–6   : Build core backend/AI endpoint + main UI skeleton (mock data OK)
Hours 6–12  : Connect real API/AI, verify the single "Aha!" demo flow end-to-end
Hours 12–16 : Add visual polish, sample presets, loading states, error handling
Hours 16–18 : FEATURE FREEZE! Deploy live production build, run clean test
Hours 18–21 : Write README, build 7-slide deck, record 2-min demo video
Hours 21–22 : Submit draft on Devpost/Unstop/Devfolio early!
Hours 22–24 : Final sanity check on incognito browser + rehearsed 3-min pitch`,
    quiz: {
      question: 'Which feature should you usually SKIP or fake with a "Demo Mode" button during a short hackathon?',
      options: [
        'Your core AI/product magic feature',
        'A polished landing hero explaining the problem',
        'Complex email-verification signup, password reset, and billing settings',
        'A live working deployment URL',
      ],
      answer: 2,
      explanation: 'Judges care about your core innovation and demo impact — spending 6 hours on auth/password reset wastes your most precious time!',
    },
  },
  {
    id: 'm7-tech-stacks-free-apis',
    num: 7,
    level: 'level2',
    icon: '🧱',
    duration: '14 min',
    title: 'Battle-Tested Tech Stacks, Free APIs & Cloud Credits',
    summary: 'Pick fast, reliable, zero-setup tools for Web, AI/LLM, Mobile, Web3, Hardware, and No-Code builds.',
    summaryLocal: {
      hi: 'Web, AI, Mobile, Web3 और No-Code के लिए सबसे तेज़ और फ्री टेक स्टैक व API चुनें।',
      es: 'Elige los stacks más rápidos y gratuitos para Web, AI, Mobile, Web3 y No-Code.',
      zh: '为 Web、AI/LLM、移动端、Web3 和无代码项目选择最快最可靠的免费技术栈与 API。',
      ar: 'اختر أسرع التقنيات وواجهات البرمجة المجانية لمشروعك في الويب والذكاء الاصطناعي والموبايل.',
    },
    objectives: [
      'Choose speed-to-demo over "resume-driven complexity" (monolith > microservices at a hackathon!).',
      'Know the top free tiers: Vercel / Netlify (frontend), Render / Railway / Fly.io (backend), Supabase / Firebase / MongoDB Atlas (DB + Auth + Realtime).',
      'Know top AI & Utility APIs: Gemini API, OpenAI, Groq (ultra-fast), OpenRouter, ElevenLabs / Web Speech API (voice), Twilio (SMS/Voice), Mapbox / Leaflet (maps), Tesseract / Vision models (OCR).',
    ],
    deepDive: [
      '**Web / Full-Stack**: Next.js / React + Tailwind + Supabase OR plain HTML/CSS/JS + Node.js/Express (zero build issues!).',
      '**AI / ML / Agents**: Python FastAPI + Gemini/OpenAI/Groq + Streamlit/Gradio (fastest demo UI!) OR Node.js + modern web UI for sleeker judge appeal.',
      '**Mobile**: Expo (React Native) or Flutter — OR build a responsive PWA (Progressive Web App) that installs on any phone instantly with zero App Store delay!',
      '**Web3 / Blockchain**: Hardhat/Foundry + Solidity + Wagmi/RainbowKit + testnet faucet (Sepolia/Base Sepolia).',
      '**No-Code / Beginner Track**: Lovable, v0, Bolt, Replit, Bubble, FlutterFlow, Make.com/n8n — check event rules first to confirm allowed AI/no-code usage.',
    ],
    dos: [
      'Pre-check the hackathon sponsor list for free $50–$500 API credits before paying anything.',
      'Add realistic **one-click preset buttons** ("Try Sample Invoice", "Simulate Emergency") so judges can experience your app immediately!',
      'Cache expensive API responses during live demo so slow Wi-Fi doesn’t freeze your app.',
    ],
    donts: [
      'Don’t set up Kubernetes, Kafka, or 8 microservices for a 24-hour hackathon.',
      'Don’t pick a brand-new database or framework you’ve literally never run before unless it’s a learning event.',
      'Don’t leave empty blank dashboards — always preload meaningful sample data!',
    ],
    templateTitle: 'Fastest Hackathon Stack Matrix',
    template: `Track           | Frontend          | Backend / AI              | DB / Hosting
----------------|-------------------|---------------------------|-----------------------
Zero-to-Demo    | HTML/CSS/JS       | Node.js or Python FastAPI | Vercel / Render
Modern Web App  | React / Next.js   | Server Actions / Express  | Supabase + Vercel
AI Agent / RAG  | Next.js / React   | FastAPI + Gemini / Groq   | Chroma / pgvector
Rapid ML Demo   | Streamlit / Gradio| Python + PyTorch / HF     | HuggingFace Spaces
Mobile App      | PWA or Expo       | Supabase Edge Functions   | Expo Go / Vercel
Voice AI        | Web Speech / Live | Twilio / ElevenLabs + LLM | Railway / Render`,
    quiz: {
      question: 'Which architecture is usually BEST for winning a 24–48 hour hackathon?',
      options: [
        '12 Kubernetes microservices with custom message brokers',
        'A simple, fast monolith with managed BaaS (Supabase/Firebase) and instant hosting (Vercel/Render)',
        'Writing a custom database engine from scratch in Assembly',
        'Building only a backend terminal with no visual interface',
      ],
      answer: 1,
      explanation: 'Speed, stability, and polish win hackathons. Simple monoliths with managed hosting let you spend 80% of time on the product experience!',
    },
  },
  {
    id: 'm8-ai-assisted-building',
    num: 8,
    level: 'level2',
    icon: '🤖',
    duration: '12 min',
    title: 'AI-Assisted Prototyping & Agentic Workflows',
    summary: 'Build 5× faster using modern AI coding assistants, structured prompting, RAG, and human-in-the-loop verification.',
    summaryLocal: {
      hi: 'AI कोडिंग एजेंट और सही प्रॉम्प्टिंग से 5 गुना तेज़ी से प्रोजेक्ट बनाना सीखें।',
      es: 'Construye 5× más rápido usando agentes IA, prompts estructurados y flujos modernos de prototipado.',
      zh: '利用现代 AI 编程助手、结构化提示词和智能体工作流，将开发速度提升 5 倍。',
      ar: 'ابنِ مشروعك بسرعة مضاعفة 5 مرات باستخدام مساعدي البرمجة بالذكاء الاصطناعي.',
    },
    objectives: [
      'Write crisp, structured **Spec Prompts** instead of vague one-liners ("build me an app").',
      'Disclose AI tool usage honestly if the hackathon rules require it (always check!).',
      'Build reliable **AI Agent / LLM** features: structured JSON outputs, streaming UX, fallback handling, and visible reasoning/citations (judges love explainability!).',
    ],
    deepDive: [
      '**Demo-First Prompting Workflow**: (1) Write your 1-page `SPEC.md` (user, screens, API shape, edge cases). (2) Generate UI shell with realistic sample data. (3) Wire real backend/API one endpoint at a time. (4) Test EVERY button before moving on.',
      '**Make AI Feel Real & Trustworthy**: Show sources/citations, confidence bars, step-by-step tool calls, and instant latency (e.g., Groq/Gemini Flash) so judges never stare at a 20-second spinner.',
      '**Fallback Safety**: Always handle rate limits or timeouts gracefully with a clear message and retry option.',
    ],
    dos: [
      'Commit to Git every time a feature works — so you can roll back instantly if an AI edit breaks something.',
      'Ask AI to write clear READMEs, architecture diagrams (Mermaid), and judge Q&A prep.',
      'Add human-in-the-loop controls (edit, approve, undo) for AI agent demos.',
    ],
    donts: [
      'Don’t accept AI-generated code blindly without testing the actual flow in your browser.',
      'Don’t fake AI outputs with hardcoded strings while claiming it’s live — technical judges will ask to inspect your repo!',
      'Don’t expose secrets in frontend JavaScript calls; proxy API keys through your backend server.',
    ],
    templateTitle: 'High-Signal Hackathon Spec Prompt',
    template: `Build [App Name]: a [web/mobile] app that helps [target user] solve [specific pain].
Core P0 User Flow (must work end-to-end):
1. User enters/uploads [input]
2. Backend calls [API/model] and returns structured JSON: { summary, actions, score }
3. UI displays [interactive visualization / result cards]
Tech Stack: [exact stack]
Design Direction: Clean, high-contrast modern dashboard, mobile responsive, instant sample preset buttons so judges can test in 1 click.
Keep code modular, handle API errors gracefully, and never hardcode fake secrets.`,
    quiz: {
      question: 'What is the smartest Git habit when coding rapidly with AI assistants during a hackathon?',
      options: [
        'Never use Git until 10 minutes before submission',
        'Commit working checkpoints frequently so you can revert instantly if something breaks',
        'Delete your project folder if you hit a single error',
        'Store your API key directly inside README.md',
      ],
      answer: 1,
      explanation: 'Frequent Git commits give you an instant "undo button" when moving fast, keeping your working demo safe at all times!',
    },
  },
  {
    id: 'm9-git-collaboration',
    num: 9,
    level: 'level3',
    icon: '🌿',
    duration: '9 min',
    title: 'Git Workflow & Zero-Conflict Teamwork',
    summary: 'Collaborate cleanly without terrifying merge conflicts deleting half your app at 3 AM.',
    summaryLocal: {
      hi: 'रात 3 बजे merge conflict से बचने के लिए आसान और सेफ Git वर्कफ़्लो सीखें।',
      es: 'Colabora sin conflictos de merge que rompan tu app a las 3 AM.',
      zh: '掌握零冲突的团队 Git 协作流，再也不用担心凌晨 3 点代码合并爆炸。',
      ar: 'تعاون مع فريقك عبر Git بدون تعارضات تحذف عملكم في اللحظة الأخيرة.',
    },
    objectives: [
      'Use simple feature branches: `feat/ui-home`, `feat/api-ai`, `feat/pitch-readme` — merge into `main` every 2–3 hours.',
      'Split folders cleanly so two people rarely edit the exact same file at the same time.',
      'Keep `main` ALWAYS deployable (auto-deploy from `main` to Vercel/Render).',
    ],
    deepDive: [
      '**The Golden Git Rhythm**: `git pull origin main` → work in small chunk → test locally → `git add .` → `git commit -m "feat: working voice input"` → `git push`.',
      '**If Conflict Hits**: Don’t panic! Run `git status`, open the conflicted file, look for `<<<<<<<`, pick the right lines, delete markers, test, commit.',
      '**Clean Public Repo**: Judges DO open GitHub repos! Add a clear license (MIT), setup instructions, screenshots, architecture diagram, and meaningful commit messages (not 1 giant "final" commit!).',
    ],
    dos: [
      'Add screenshots + a 1-line live demo link at the very top of your GitHub `README.md`.',
      'Designate one person as "Merge Keeper" during integration sprints.',
      'Use `.env.example` showing variable names WITHOUT real secret values.',
    ],
    donts: [
      'Don’t run `git push --force` on `main` during a team hackathon.',
      'Don’t wait 18 hours to merge everyone’s branches together ("integration hell").',
      'Don’t commit `node_modules/`, huge raw datasets, or `.mp4` videos into Git.',
    ],
    templateTitle: 'Winning GitHub README.md Skeleton',
    template: `# 🚀 [Project Name]
> [One-sentence punchy pitch: what it does & why it matters.]

🔗 **Live Demo:** https://your-app.vercel.app
🎥 **Demo Video (2 min):** https://youtu.be/...

## 🎯 Problem
[2 sentences + 1 surprising stat about who suffers today.]

## ✨ Solution & Key Features
- Feature 1 — [user benefit]
- Feature 2 — [magic AI/tech differentiator]
- Feature 3 — [accessibility / speed / impact]

## 🏗️ Architecture & Tech Stack
- Frontend: [...]
- Backend / AI: [...]
- Data / APIs: [...]

## ⚡ Run Locally
\`\`\`bash
git clone <repo-url>
cp .env.example .env
npm install && npm start
\`\`\`

## 🔮 What's Next
- [Realistic next milestone after the hackathon]

## 👥 Team
- [Name] — [Role]`,
    quiz: {
      question: 'What is the #1 way to avoid catastrophic Git "integration hell" at the end of a hackathon?',
      options: [
        'Merge everyone’s branches into main only 10 minutes before submitting',
        'Keep files separated by role and merge small working changes every 2–3 hours',
        'Email ZIP files back and forth instead of using Git',
        'Have everyone force-push directly to main simultaneously',
      ],
      answer: 1,
      explanation: 'Small, frequent merges catch integration bugs early when you still have plenty of calm time to fix them.',
    },
  },
  {
    id: 'm10-deployment-video-submit',
    num: 10,
    level: 'level3',
    icon: '🎬',
    duration: '11 min',
    title: 'Deployment, Demo Video & Flawless Submission',
    summary: 'A working URL + crisp 2-minute video + clear writeup turns a good project into a finalist.',
    summaryLocal: {
      hi: 'लाइव URL, 2-मिनट का बेहतरीन डेमो वीडियो और परफेक्ट सबमिशन फॉर्म तैयार करना सीखें।',
      es: 'Una URL en vivo + un video de 2 minutos + una buena entrega convierten tu proyecto en finalista.',
      zh: '一个稳定可用的线上地址 + 清晰的 2 分钟演示视频 + 完整的提交文档，是将好项目送入决赛的关键。',
      ar: 'رابط مباشر يعمل + فيديو عرض احترافي لمدة دقيقتين = مشروع جاهز للتأهل للنهائيات.',
    },
    objectives: [
      'Test your deployed app in an **Incognito / Private browser window** AND on mobile before submitting.',
      'Record a punchy **90–120 second demo video** (strictly under the event limit!) — judges often watch at 1.5x speed and skip slow intros.',
      'Show the **problem in 10 seconds**, then **live working product immediately** — never spend 60 seconds clicking login or reading slides!',
    ],
    deepDive: [
      '**Backup Video Saves Lives**: Even at in-person live demos, Wi-Fi fails and APIs rate-limit. Having an offline HD `.mp4` backup video ready lets you smoothly narrate over your working build without freezing.',
      '**Audio > 4K Video**: Clear voice narration matters 10× more than fancy transitions. Record in a quiet room, zoom your browser to 125% so text is readable, and hide messy desktop notifications.',
      '**Devpost / Unstop Writeup Secret**: Use headings: *Inspiration*, *What it does*, *How we built it*, *Challenges we ran into*, *Accomplishments*, *What we learned*, *What’s next* — PLUS bold screenshots and a diagram.',
    ],
    dos: [
      'Check all links (GitHub repo set to **Public**, YouTube set to **Unlisted or Public**, NOT Private!).',
      'Upload your draft submission **2–3 hours early**, then polish.',
      'Make sure your demo video shows real interaction from the very first 15 seconds.',
    ],
    donts: [
      'Don’t set your demo video to "Private" — judges literally cannot score it and will skip your project!',
      'Don’t leave `localhost:3000` in your Live Demo URL field.',
      'Don’t forget to add all teammates to the submission before the lock deadline.',
    ],
    templateTitle: '2-Minute Demo Video Script Structure',
    template: `[0:00 - 0:15] HOOK & PROBLEM: "Every day, [who] struggles with [specific pain]..."
[0:15 - 0:30] INTRO SOLUTION: "Meet [Project Name] — it turns [old messy workflow] into [fast magic]."
[0:30 - 1:25] LIVE PRODUCT DEMO: Walk through 1 clean end-to-end user journey!
              (Zoomed in, clear narration, highlight the "AHA!" moment!)
[1:25 - 1:45] UNDER THE HOOD: Show quick architecture slide (APIs, AI, tech stack).
[1:45 - 2:00] IMPACT & FUTURE: Real metric/who benefits + 1-line closing + live URL.`,
    quiz: {
      question: 'Which video privacy setting causes the most heartbreaking accidental disqualifications?',
      options: [
        'Public on YouTube',
        'Unlisted on YouTube',
        'Private on YouTube / restricted Google Drive link',
        'Vimeo with public link',
      ],
      answer: 2,
      explanation: 'Private videos or permission-locked Drive links block judges from viewing your demo. Always verify links in an Incognito window!',
    },
  },
  {
    id: 'm11-judging-psychology',
    num: 11,
    level: 'level3',
    icon: '⚖️',
    duration: '10 min',
    title: 'Inside the Judging Table: How Scores Work',
    summary: 'Think like a tired judge who has to review 40 projects in 2 hours. Learn what actually moves projects to the top.',
    summaryLocal: {
      hi: 'जजों के दिमाग से सोचें! जानें 40 प्रोजेक्ट्स में से टॉप 10 कैसे चुने जाते हैं और हर स्कोर क्राइटेरिया।',
      es: 'Piensa como un juez que revisa 40 proyectos en 2 horas. Descubre qué te lleva realmente al podio.',
      zh: '站在评委视角思考：面对 2 小时评审 40 个项目的疲惫评委，到底什么样的作品能拿到高分？',
      ar: 'فكّر بعقلية المحكّم الذي يراجع 40 مشروعًا! تعلّم ما الذي يرفع تقييم مشروعك فعلًا.',
    },
    objectives: [
      'Master the **4 Universal Pillars of Judging**: (1) **Problem Fit & Impact**, (2) **Innovation / Originality**, (3) **Technical Execution & Feasibility**, (4) **UX / Design & Demo Clarity**.',
      'Understand **Judge Fatigue**: Make your first sentence, thumbnail, and 15-second demo crystal clear and visually unforgettable.',
      'Design an instant **Proof Point**: real user quote, benchmark number, live latency metric, or real-time hardware/voice trigger.',
    ],
    deepDive: [
      '**How Preliminary Screening Works**: At big hackathons, judges may spend only **90 seconds** scanning your Devpost card (Thumbnail + Title + Tagline + Video). Treat your thumbnail and tagline like an App Store icon!',
      '**Feasibility Beats Hype**: A modest real app that works end-to-end beats a huge pitch deck promising flying cars.',
      '**Handling Technical Judges vs. Business Judges**: Keep the main pitch human and problem-focused, then have a clean Architecture slide ready so technical judges instantly respect the engineering.',
    ],
    dos: [
      'Design a crisp, high-contrast custom thumbnail/banner (Canva/Figma) with your project name and 4-word tagline.',
      'Speak directly to each criterion in the official rubric during your pitch.',
      'Know your honest limits — judges respect "Here is what works live now, and here is what we’d harden next."',
    ],
    donts: [
      'Don’t read tiny bullet-point walls off your slides.',
      'Don’t spend 80% of your pitch explaining the problem and run out of time before showing the app!',
      'Don’t argue defensively with a judge during Q&A — thank them for the insight and answer briefly.',
    ],
    templateTitle: 'Judge-Ready 1-Line Positioning Formula',
    template: `BAD:  "We built an AI-powered platform using React, Python, and blockchain."
GOOD: "[Project Name] helps [specific user] achieve [clear outcome] in [time],
       solving [painful problem] using [your unique insight/tech]."

Example:
"MedBridge translates live emergency patient speech into the doctor's language
 in under 1 second — helping rural clinics eliminate life-threatening delays."`,
    quiz: {
      question: 'At a large online hackathon, how long do judges often spend initially deciding if your project stands out?',
      options: [
        'About 2 full hours reading every line of source code',
        'Roughly 90 seconds scanning your thumbnail, tagline, and opening demo',
        'They never look at projects until the next month',
        'They choose randomly without looking at the demo',
      ],
      answer: 1,
      explanation: 'Clear visual thumbnails, a punchy 1-line tagline, and an immediate working demo in the first 15 seconds win the screening round!',
    },
  },
  {
    id: 'm12-pitching-and-stage',
    num: 12,
    level: 'level4',
    icon: '🎤',
    duration: '12 min',
    title: 'Winning the 3-Minute Pitch & Handling Q&A',
    summary: 'Master the exact 7-slide winning deck structure, live demo choreography, vocal pacing, and tough judge questions.',
    summaryLocal: {
      hi: '3-मिनट की जीतने वाली पिच, 7-स्लाइड डेक स्ट्रक्चर और जजों के मुश्किल सवालों के जवाब देने की कला।',
      es: 'Domina la estructura ganadora de 3 minutos, el deck de 7 diapositivas y cómo responder preguntas difíciles.',
      zh: '掌握冠军级 3 分钟路演结构、7 页 PPT 黄金模板以及评委犀利问答的应对技巧。',
      ar: 'أتقن عرض الـ 3 دقائق الفائز وهيكل الشرائح السبع وطريقة الإجابة على أسئلة الحكّام الصعبة.',
    },
    objectives: [
      'Structure your **3-Minute Winning Pitch** using the **7-Slide Arc**: Title → Problem → Why Now → Live Demo → Tech/Secret Sauce → Impact/Validation → Future & Team.',
      'Rehearse **aloud with a stopwatch at least 4 times** (finish at 2:45 to leave a safety buffer!).',
      'Prepare crisp 20-second answers for the **5 Classic Judge Questions**: Competition, Feasibility/Edge Cases, Privacy/Safety, Business Model, What You Actually Built During the Hackathon.',
    ],
    deepDive: [
      '**The Live Demo Dance**: One teammate clicks silently while the other narrates cleanly — OR narrate yourself only after practicing the exact click sequence 5 times. Never improvise inputs live!',
      '**The Hook Opening**: Start with a memorable story, startling stat, or 1 live question ("Raise your hand if you’ve ever waited 3 hours in a clinic...").',
      '**End Strong**: Never finish with "So yeah, uh, that’s it." End with your bold 1-line vision and "Thank you — we’d love your questions!"',
    ],
    dos: [
      'Use our interactive **Pitch Deck Builder & 3-Min Countdown Timer** in the Builder Toolkit (with optional mic check!).',
      'Keep slides to max 10–15 words per slide with big readable fonts (24pt+).',
      'Keep tabs pre-loaded, browser zoomed to 125%, notifications turned OFF.',
    ],
    donts: [
      'Don’t say "Sorry, it’s kind of broken" or "We ran out of time" — focus confidently on what works!',
      'Don’t let the judge cut you off mid-demo because you talked too long on Slide 2.',
      'Don’t let all 4 teammates awkwardly read 1 sentence each with slow mic handoffs.',
    ],
    templateTitle: 'The 7-Slide Championship Pitch Deck',
    template: `Slide 1 (15s): TITLE — Project Name, crisp 1-line tagline, team name.
Slide 2 (25s): PROBLEM — Specific person + real cost/pain + 1 memorable stat.
Slide 3 (15s): SOLUTION — "Before vs After" in 3 words or 1 visual.
Slide 4 (75s): LIVE DEMO — The star of the show! Trigger → Magic → Result.
Slide 5 (25s): SECRET SAUCE / TECH — Clean architecture box diagram + APIs/AI.
Slide 6 (15s): TRACTION / IMPACT — Real test result, latency, or user feedback.
Slide 7 (10s): WHAT'S NEXT & TEAM — Bold roadmap + close with confidence!`,
    quiz: {
      question: 'When rehearsing a strict 3-minute pitch, what target time should you aim to finish in?',
      options: [
        '4 minutes 30 seconds (hope they give extra time)',
        '3 minutes 00 seconds to the exact millisecond',
        '2 minutes 40–45 seconds (leaving a calm safety buffer)',
        '30 seconds with no demo',
      ],
      answer: 2,
      explanation: 'Finishing at 2:40–2:45 guarantees you never get cut off before your big closing line, even if a click takes 2 extra seconds live!',
    },
  },
  {
    id: 'm13-advanced-winning-strategies',
    num: 13,
    level: 'level4',
    icon: '🏆',
    duration: '12 min',
    title: 'Advanced Strategies: Sponsor Tracks & Multi-Prize Stacking',
    summary: 'How repeat hackathon winners strategically stack sponsor bounties, target niche tracks, and win cash consistently.',
    summaryLocal: {
      hi: 'लगातार हैकथॉन जीतने वालों के एडवांस सीक्रेट: स्पॉन्सर ट्रैक स्टैकिंग, नीच कैटेगरी और प्राइज रणनीति।',
      es: 'Cómo los ganadores recurrentes combinan premios de patrocinadores y nichos estratégicos.',
      zh: '连续夺冠的资深黑客秘密：如何策略性叠加赞助商赛道奖金，大幅提高获奖概率。',
      ar: 'استراتيجيات الفائزين المحترفين: دمج جوائز الرعاة واختيار المسارات الأقل ازدحامًا.',
    },
    objectives: [
      'Master **Sponsor Track Stacking**: Build ONE cohesive product that genuinely solves a real problem while cleanly integrating 1–2 sponsor APIs so you qualify for BOTH the Grand Prize AND Best Use of [Sponsor] bounties!',
      'Find **High-ROI Niche Tracks**: Hardware/IoT, Voice AI, AR/VR, Accessibility, Databases, and Documentation awards often have 10× fewer submissions than "General Web/AI."',
      'Read sponsor engineering blogs or talk directly to the sponsor rep in Discord/at the booth to learn their #1 priority feature.',
    ],
    deepDive: [
      '**Clean Sponsor Integration vs. Duct Tape**: Only integrate a sponsor tool if it genuinely powers your core user flow — never randomly bolt on 5 unrelated SDKs (judges penalize "prize-farming").',
      '**Winning "Best Design" or "Most Impactful"**: Even if another team has deeper ML research, crisp typography, micro-interactions, real accessibility (high contrast, keyboard nav, screen reader labels, multilingual support!), and an emotional story routinely sweep design/impact awards.',
      '**Prize Payout Reality (Advanced!)**: Learn how Devpost/DoraHacks/MLH verify winners — KYC, tax forms (**W-9** for US residents, **W-8BEN** for international winners), payout windows (often 30–60 days!), and bank/Wise/PayPal setup. Always keep team prize split agreements written down *before* winning!',
    ],
    dos: [
      'Write down a clear team prize-split agreement before submitting.',
      'Check if a sponsor awards "Best Feedback" or "Best Use of New Feature" — easy high-odds wins!',
      'Show your exact sponsor API call clearly in your architecture diagram AND README.',
    ],
    donts: [
      'Don’t bolt on 6 unrelated sponsor APIs poorly — it slows down your demo and feels spammy.',
      'Don’t miss the post-win KYC/tax email (check spam folder for 2 weeks after results!).',
      'Don’t ignore non-cash prizes like cloud credits, hardware kits, or interview fast-tracks — they can be worth thousands!',
    ],
    templateTitle: 'Sponsor Track Matrix (Pick 1–2 Clean Fits)',
    template: `Core Project Idea: ____________________________
Grand Prize Fit? [ ] Yes — Why: ___________________________

Sponsor #1: ____________ | Bounty: $______
Required Tech/API: ____________ | Natural Role in App: _______________

Sponsor #2: ____________ | Bounty: $______
Required Tech/API: ____________ | Natural Role in App: _______________

Prize Split Agreement (All members confirm before submit):
Equal split (100% / team size)? [ ] Yes  [ ] Custom: ___________`,
    quiz: {
      question: 'Which approach to sponsor tracks gives you the HIGHEST chance of winning?',
      options: [
        'Randomly installing 8 sponsor SDKs even if they do nothing',
        'Choosing 1–2 sponsor APIs that genuinely power your core user flow and showcasing them clearly',
        'Ignoring sponsor tracks and never checking the Resources tab',
        'Building zero working features and only mentioning the sponsor name on Slide 1',
      ],
      answer: 1,
      explanation: 'Judges reward authentic, clean integrations that unlock real value — especially in less-crowded niche tracks!',
    },
  },
  {
    id: 'm14-post-hackathon-growth',
    num: 14,
    level: 'level5',
    icon: '🚀',
    duration: '10 min',
    title: 'After the Hackathon: Turning Demos into Careers & Startups',
    summary: 'Most teams abandon their project Sunday night. Turn yours into LinkedIn/X traction, internships, grants, or a real product.',
    summaryLocal: {
      hi: 'हैकथॉन के बाद अपने प्रोजेक्ट को लिंक्डइन पोर्टफोलियो, इंटर्नशिप, ग्रांट या असली स्टार्टअप में बदलें।',
      es: 'Convierte tu demo del fin de semana en tracción, entrevistas, becas o un startup real.',
      zh: '大多数团队在比赛结束就放弃了项目。学会把周末 Demo 变成实习机会、资助金或真正的产品。',
      ar: 'حوّل مشروعك بعد الهاكاثون إلى فرص عمل أو منح أو شركة ناشئة حقيقية.',
    },
    objectives: [
      'Publish a compelling **Post-Hackathon Build Story** on LinkedIn, X/Twitter, Dev.to, or Medium within 48 hours (tag the organizers & sponsors — they LOVE amplifying hackers!).',
      'Upgrade your repo for recruiters: clean code, architecture diagram, GIF demo in README, and metrics on your resume.',
      'Know the **Next-Step Pathways**: Accelerator/grant applications (DoraHacks grants, YC/Antler/campus incubators), open-source communities, and cold-emailing hiring managers with your live demo link.',
    ],
    deepDive: [
      '**Recruiter Magic Formula**: On your resume, write: *"Built [App] in 36h using [Stack] — won [Award] among [N] teams; [specific metric/outcome]."*',
      '**Mentoring & Organizing (Level 5 Mastery)**: After 3–5 hackathons, volunteer as a mentor, judge, or campus organizer (apply to MLH, Devfolio, or GDG). Teaching and judging rapidly multiplies your network and career opportunities!',
    ],
    dos: [
      'Post a 30-second GIF/video of your demo within 48 hours while excitement is high.',
      'Send a quick thank-you message to mentors and judges you met.',
      'Keep your live URL online for at least 3 months (recruiter links break too often!).',
    ],
    donts: [
      'Don’t let your winning hackathon demo stay hidden on a private laptop.',
      'Don’t take down your deployed app right after judging ends.',
      'Don’t stop building — turn one weekend project into a real user test with 5 real people!',
    ],
    templateTitle: '48-Hour Post-Hackathon LinkedIn / X Post',
    template: `Just wrapped up [Hackathon Name] — and we built [Project Name] in [24/36/48] hours! 🚀

The problem we tackled: [1 sharp sentence].
What we shipped: [2-3 bullet points of real working features].
Tech stack: [tools/APIs used].

Biggest lesson learned: [honest takeaway].
Huge thanks to @[Organizer] and @[Sponsor] + my awesome teammates @[Team]!

Try it live: [URL]
Demo video (2 min): [URL]
#hackathon #buildinpublic #ai`,
    quiz: {
      question: 'Why should you keep your hackathon app deployed live after the event finishes?',
      options: [
        'Recruiters, sponsors, grant reviewers, and fellow builders click your link weeks or months later',
        'It automatically mines cryptocurrency',
        'You must delete it within 1 hour of winning',
        'It makes the project invisible on GitHub',
      ],
      answer: 0,
      explanation: 'A live clickable demo is worth 10× more than a static resume bullet when recruiters or investors check your portfolio!',
    },
  },
];

export function getLevelInfo(levelId) {
  return LEVELS.find((l) => l.id === levelId) || LEVELS[0];
}
