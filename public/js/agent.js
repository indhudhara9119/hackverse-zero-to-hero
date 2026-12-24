import { getLangInfo } from './i18n.js';
import { MODULES } from './curriculum.js';

const LOCAL_GREETINGS = {
  en: '👋 Hey builder! I’m your **HackVerse 0→Hero Mentor**. Ask me anything about hackathons — from absolute zero to winning advanced prizes — or pick a quick mode!',
  hi: '👋 नमस्ते बिल्डर! मैं आपका **HackVerse 0→Hero मेंटर** हूँ। बिल्कुल शून्य से हैकथॉन जीतने तक कुछ भी पूछें — आइडिया, टाइमलाइन, टेक स्टैक, पिच या लाइव हैकथॉन!',
  te: '👋 హలో బిల్డర్! నేను మీ **HackVerse 0→Hero మెంటర్**. హ్యాకథాన్ గురించి సున్నా నుండి గెలిచే వరకు ఏదైనా అడగండి!',
  ta: '👋 வணக்கம்! நான் உங்கள் **HackVerse 0→Hero வழிகாட்டி**. பூஜ்ஜியத்திலிருந்து ஹேக்கத்தான் வெற்றி வரை எதையும் கேளுங்கள்!',
  bn: '👋 হ্যালো বিল্ডার! আমি আপনার **HackVerse 0→Hero মেন্টর**। শূন্য থেকে হ্যাকাথন জেতা পর্যন্ত যেকোনো প্রশ্ন করুন!',
  es: '👋 ¡Hola builder! Soy tu **Mentor HackVerse 0→Hero**. Pregúntame lo que quieras desde cero hasta ganar hackathons avanzados.',
  fr: '👋 Salut builder ! Je suis ton **Mentor HackVerse 0→Hero**. Pose-moi n’importe quelle question, de zéro jusqu’à la victoire !',
  de: '👋 Hallo Builder! Ich bin dein **HackVerse 0→Hero Mentor**. Frag mich alles – von Null bis zum Hackathon-Sieg!',
  pt: '👋 Olá builder! Sou seu **Mentor HackVerse 0→Hero**. Pergunte qualquer coisa do zero até vencer grandes hackathons!',
  zh: '👋 你好构建者！我是你的 **HackVerse 0→Hero 导师**。从零基础到夺得冠军，任何黑客松问题都可以问我！',
  ja: '👋 こんにちは！**HackVerse 0→Hero メンター**です。初心者から優勝まで、何でも質問してください！',
  ar: '👋 مرحبًا! أنا **موجه HackVerse من الصفر إلى الاحتراف**. اسألني أي شيء عن الهاكاثونات من البداية حتى الفوز!',
};

const LOCAL_NOTE_PREFIX = {
  hi: '🇮🇳 **सरल हिंदी सारांश:**',
  te: '🇮🇳 **తెలుగులో సులభంగా:**',
  ta: '🇮🇳 **தமிழில் எளிமையாக:**',
  bn: '🇧🇩 **বাংলায় সহজ উত্তর:**',
  es: '🇪🇸 **En español:**',
  fr: '🇫🇷 **En français :**',
  de: '🇩🇪 **Auf Deutsch:**',
  pt: '🇧🇷 **Em português:**',
  zh: '🇨🇳 **中文讲解：**',
  ja: '🇯🇵 **日本語ポイント：**',
  ar: '🇸🇦 **ملخص بالعربية:**',
};

const TOPIC_SUMMARIES = {
  basics: {
    hi: 'हैकथॉन कोई गैर-कानूनी हैकिंग नहीं है! यह 24–72 घंटे का रचनात्मक बिल्ड स्प्रिंट है जहाँ आप टीम के साथ किसी असली समस्या का वर्किंग प्रोटोटाइप बनाते हैं। बिना कोडिंग जाने भी आप डिज़ाइनर, रिसर्चर या पिचर बनकर जीत सकते हैं।',
    te: 'హ్యాకథాన్ అంటే 24–72 గంటలలో టీమ్‌తో కలిసి ఒక సమస్యకు వర్కింగ్ యాప్/సొల్యూషన్ తయారు చేసే సృజనాత్మక పోటీ. కోడింగ్ రాకపోయినా డిజైన్/ప్రెజెంటేషన్ ద్వారా పాల్గొనవచ్చు.',
    ta: 'ஹேக்கத்தான் என்பது 24–72 மணி நேரத்தில் குழுவாக சேர்ந்து ஒரு பிரச்சனைக்கு தீர்வாக செயலி/மாதிரி உருவாக்கும் போட்டி.',
    bn: 'হ্যাকাথন হলো ২৪–৭২ ঘণ্টার একটি সৃজনশীল প্রতিযোগিতা যেখানে দলগতভাবে কোনো বাস্তব সমস্যার সমাধান তৈরি করা হয়।',
    es: 'Un hackathon es un sprint creativo de 24–72 horas donde construyes un prototipo real. No necesitas ser experto: ¡diseñadores y comunicadores también son clave!',
    fr: 'Un hackathon est un sprint créatif de 24 à 72h pour bâtir un prototype fonctionnel. Les débutants et non-codeurs y ont toute leur place !',
    de: 'Ein Hackathon ist ein kreativer 24–72h-Sprint, in dem du im Team einen echten Prototyp baust – auch als Anfänger!',
    pt: 'Um hackathon é uma maratona criativa de 24–72h para criar um protótipo real em equipe. Iniciantes são super bem-vindos!',
    zh: '黑客松不是违法“黑电脑”，而是一场 24–72 小时的创意编程冲刺！哪怕零基础，也可以做设计、调研或路演来赢奖。',
    ja: 'ハッカソンは24〜72時間でチームと動く試作品を作るクリエイティブなイベントです。初心者でも十分活躍できます！',
    ar: 'الهاكاثون سباق إبداعي لمدة 24-72 ساعة لبناء نموذج أولي يحل مشكلة حقيقية — ومناسب تمامًا للمبتدئين!',
  },
  idea: {
    hi: 'साधारण AI चैटबॉट मत बनाओ! ऐसा आइडिया चुनो जो 10 सेकंड में समझ आए, असली दर्द हल करे और 60 सेकंड के डेमो में "वाह!" प्रभाव दिखाए।',
    es: 'Evita chatbots genéricos. Elige un problema real, un usuario específico y un "momento mágico" demostrable en 60 segundos.',
    zh: '不要做千篇一律的聊天机器人！选一个“特定用户 + 真实痛点 + 60 秒内能演示的惊艳瞬间”。',
    ar: 'تجنّب الأفكار المكررة! اختر مشكلة محددة وحلًا يمكنك إبهار الحكّام به خلال 60 ثانية.',
  },
  timeline: {
    hi: '24 घंटे का गोल्डन रूल: 2h आइडिया और सेटअप → 14h कोर बिल्ड → 3h इंटीग्रेशन व डिप्लॉय → 3h वीडियो व स्लाइड्स → 2h बफर और पहले सबमिट!',
    es: 'Regla de oro 24h: 2h idea → 14h core → 3h deploy → 3h video/slides → 2h buffer y entrega temprana.',
    zh: '24 小时黄金分配：2h 选题与环境 → 14h 核心开发 → 3h 联调部署 → 3h 视频与 PPT → 2h 缓冲并提前提交！',
    ar: 'القاعدة الذهبية لـ 24 ساعة: ساعتان للفكرة ← 14 للبناء ← 3 للنشر ← 3 للفيديو والعرض ← ساعتان احتياط للتسليم المبكر.',
  },
  pitch: {
    hi: '3-मिनट की जीतने वाली पिच: हुक/समस्या (25s) → समाधान (15s) → लाइव डेमो (75s) → टेक आर्किटेक्चर (25s) → असर और भविष्य (25s)। 2:45 पर खत्म करने की प्रैक्टिस करें!',
    es: 'Pitch de 3 min: Problema (25s) → Solución (15s) → Demo en vivo (75s) → Tech (25s) → Impacto (25s). Apunta a 2:45.',
    zh: '3 分钟冠军路演：痛点 (25s) → 方案 (15s) → 实时演示 (75s) → 技术架构 (25s) → 影响与未来 (25s)。建议练到 2:45 结束！',
    ar: 'عرض 3 دقائق فائز: المشكلة (25ث) ← الحل (15ث) ← عرض مباشر (75ث) ← التقنية (25ث) ← الأثر (25ث).',
  },
  stack: {
    hi: 'सबसे तेज़ फ्री स्टैक: फ्रंटएंड (React/Next.js/HTML → Vercel), बैकएंड (Node/FastAPI → Render), डेटाबेस (Supabase/Firebase), AI (Gemini/Groq)।',
    es: 'Stack rápido y gratis: Frontend (React/Next → Vercel), Backend (Node/FastAPI → Render), DB (Supabase), AI (Gemini/Groq).',
    zh: '最快免费技术栈：前端 Vercel + 后端 Render/FastAPI + 数据库 Supabase + AI 接口 Gemini/Groq！',
    ar: 'أسرع تقنيات مجانية: واجهة Vercel + خادم Render + قاعدة بيانات Supabase + ذكاء اصطناعي Gemini/Groq.',
  },
  winning: {
    hi: 'जीतने का एडवांस सीक्रेट: 1–2 स्पॉन्सर API को असली तरीके से इंटीग्रेट करो ताकि ग्रैंड प्राइज + स्पॉन्सर बाउंटी दोनों जीत सको।',
    es: 'Secreto pro: integra 1–2 APIs de patrocinadores de forma natural para competir por el premio principal y bounties.',
    zh: '高阶夺冠策略：自然地整合 1–2 个赞助商 API，同时冲击主赛道和赞助商专项奖金！',
    ar: 'سر الفوز المتقدم: ادمج واجهة برمجة أو اثنتين من الرعاة بطريقة حقيقية للمنافسة على الجائزة الكبرى وجوائز الرعاة.',
  },
  events: {
    hi: 'आपके लिए अभी खुले और आने वाले सबसे अच्छे लाइव हैकथॉन नीचे दिए गए हैं — सीधे खोलें और रजिस्टर करें!',
    es: 'Aquí tienes los mejores hackathons activos y próximos según nuestra lista en vivo:',
    zh: '以下是当前实时数据中最值得参加的开放及即将开始的黑客松：',
    ar: 'إليك أفضل الهاكاثونات المفتوحة والقادمة الآن من التحديث المباشر:',
  },
};

export function getWelcomeMessage(lang) {
  return {
    role: 'assistant',
    content: LOCAL_GREETINGS[lang] || LOCAL_GREETINGS.en,
    followups: [
      'Explain hackathons from zero',
      'Give me 3 winning hackathon ideas',
      'Build a 24-hour timeline',
      'Recommend beginner hackathons open now',
      'Quiz me!',
    ],
  };
}

function localizedPrefix(lang, topicKey) {
  if (lang === 'en') return '';
  const summary = TOPIC_SUMMARIES[topicKey]?.[lang];
  if (!summary) return '';
  const head = LOCAL_NOTE_PREFIX[lang] || '🌐';
  return `${head}\n${summary}\n\n---\n\n`;
}

function generateLocalReply(userText, lang, liveHackathons = []) {
  const q = userText.toLowerCase();

  // Quiz mode
  if (q.includes('quiz') || q.includes('test me') || q.includes('क्विज़') || q.includes('测验')) {
    const mod = MODULES[Math.floor(Math.random() * MODULES.length)];
    return {
      role: 'assistant',
      content: `#### 🎯 Quick Hackathon Challenge (from Module ${mod.num}: ${mod.title})\n\n**Question:** ${mod.quiz.question}\n\n${mod.quiz.options.map((o, i) => `**${String.fromCharCode(65 + i)})** ${o}`).join('\n')}\n\n> **Answer:** **${String.fromCharCode(65 + mod.quiz.answer)}** — ${mod.quiz.explanation}`,
      followups: ['Quiz me again!', 'Open this lesson in Academy', 'How do judges score projects?'],
    };
  }

  // Live hackathon recommendations
  if (
    q.includes('recommend') ||
    q.includes('upcoming') ||
    q.includes('open now') ||
    q.includes('find') && q.includes('hack') ||
    q.includes('event') ||
    q.includes('happen') ||
    q.includes('live') ||
    q.includes('हैकथॉन दिखा') ||
    q.includes('推荐')
  ) {
    const wantBeginner = /begin|first|easy|new|zero|student/.test(q);
    const wantAI = /\bai\b|ml|agent|llm|voice|gpt/.test(q);
    const wantIndia = /india|unstop|devfolio|asia/.test(q);
    const wantPrize = /prize|cash|money|high|\$/.test(q);

    let list = [...liveHackathons];
    if (wantBeginner) list = list.filter((h) => h.level === 'Beginner Friendly');
    if (wantAI) list = list.filter((h) => (h.themes || []).some((t) => /ai|machine|voice/i.test(t)));
    if (wantIndia) list = list.filter((h) => /india|asia/i.test(h.region || '') || /unstop|devfolio/i.test(h.platform));
    if (wantPrize) list.sort((a, b) => (b.prizeUsd || 0) - (a.prizeUsd || 0));
    if (!list.length) list = [...liveHackathons].slice(0, 5);
    const top = list.slice(0, 5);

    const bullets = top
      .map(
        (h) =>
          `- **${h.title}** (${h.platform} • ${h.mode} • ${h.level})\n  💰 Prize: ${h.prizeText} | ⏰ ${h.timeLeft} | [Open & Register ↗](${h.url})`
      )
      .join('\n');

    return {
      role: 'assistant',
      content: `${localizedPrefix(lang, 'events')}#### 🔴 Live Matching Hackathons (${top.length} picks)\n\n${bullets}\n\n💡 *Tip: Go to the **Live Hackathons** tab to apply 10+ filters by prize, platform, theme, region, and deadline!*`,
      followups: ['Build a 24-hour timeline', 'Pick a winning idea for one of these', 'Beginner checklist before joining'],
    };
  }

  // Basics / 0 to zero
  if (/what is|zero|begin|never|first time|no cod|explain|basic|start|0 to|zero to|शुरू|बेसिक|什么是|beginner/.test(q)) {
    return {
      role: 'assistant',
      content: `${localizedPrefix(lang, 'basics')}#### 🌱 Complete Beginner Roadmap (0 → First Submission)

1. **Understand the Game:** A hackathon is a 24–72 hour creative sprint — **NOT illegal hacking!** Non-coders (designers, researchers, presenters) are huge assets.
2. **Pick Your First Event:** Start with a **Free, Online, Beginner-Friendly** event (like MLH Global Hack Week or Devpost open tracks).
3. **Prepare Before Hour 0:** Create accounts on GitHub, Devpost/Unstop/Devfolio, Vercel, and Canva. Test \`git push\` once.
4. **Keep Scope Tiny:** Your #1 goal is **one working live flow + a 2-minute video** submitted 2 hours before the deadline!
5. **Learn & Network:** Finishing puts you ahead of **50%+ of registered participants** and gives you a real portfolio project.

Ready to dive deeper? Start **Module 1** in the **0 → Hero Academy**!`,
      followups: ['Essential tools to install', 'Solo vs team — what is better?', 'Recommend beginner hackathons open now'],
    };
  }

  // Idea brainstorming
  if (/idea|brainstorm|project|problem|unique|creative|topic|आइडिया|想法|فكرة/.test(q)) {
    return {
      role: 'assistant',
      content: `${localizedPrefix(lang, 'idea')}#### 💡 4 High-Impact Winning Hackathon Idea Formulas

1. **Voice-First Accessibility Helper** *(Health / Social Good)*
   Live browser speech → instant plain-language medical/government form translator in the user's native dialect + emergency summary card.
   *Why judges love it:* Instant 20-second live mic demo + huge human impact!

2. **Micro-Business "Photo to Action" Agent** *(AI / Web / Automation)*
   Snap a messy handwritten invoice/receipt → AI extracts line items, flags anomalies, updates a live dashboard, and drafts a WhatsApp payment reminder.
   *Why judges love it:* Clear "before vs. after" ROI anyone understands immediately.

3. **Zero-Anxiety Disaster / Campus Safety Navigator** *(Maps / IoT / Social Good)*
   Real-time crowd-sourced hazard pinboard with offline fallback checklist and one-tap SOS location card.

4. **Hyper-Personal Exam & Skill Coach** *(Education / AI)*
   Upload a syllabus PDF → auto-generates adaptive flashcards, spoken mini-quizzes, and weak-spot tracking in the student's home language.

**Quick Check:** Aim for **16+/20** on our Idea Validator in the **Builder Toolkit** before locking your build!`,
      followups: ['Help me pick a tech stack', 'Build a 24-hour timeline', 'How do judges score ideas?'],
    };
  }

  // Timeline / MVP / Scoping
  if (/timeline|24|36|48|schedule|time|hour|mvp|scope|plan|टाइमलाइन|时间表/.test(q)) {
    return {
      role: 'assistant',
      content: `${localizedPrefix(lang, 'timeline')}#### ⏱️ Battle-Tested 24-Hour Hackathon Timeline

- **Hours 0–2 (Lock & Setup):** Read rubric, pick 1 P0 idea, sketch 3 screens, create GitHub repo, deploy a blank "Hello World" URL.
- **Hours 2–6 (Core Skeleton):** Build the main UI + one working backend/AI endpoint. Skip login/signup pages!
- **Hours 6–12 (Core Magic):** Connect real API/AI end-to-end so the #1 demo flow actually works.
- **Hours 12–16 (Polish & Presets):** Add 1-click sample data buttons, loading spinners, crisp styling, and error handling.
- **Hours 16–18 (FEATURE FREEZE 🧊):** Stop adding features! Deploy live build and test on mobile + incognito.
- **Hours 18–21 (Story & Video):** Write README with screenshots, build 7-slide deck, record 2-min demo video (YouTube Unlisted/Public).
- **Hours 21–22 (EARLY SUBMIT):** Submit draft on Devpost/Unstop/Devfolio!
- **Hours 22–24 (Rehearse):** Practice your 3-minute pitch 4× aloud targeting **2:45**.

Use the interactive **Timeline Generator** in **Builder Toolkit** for 24h, 36h, or 48h events!`,
      followups: ['What should I cut from my MVP?', 'Write my 3-minute pitch script', 'Checklist before submitting'],
    };
  }

  // Tech stack / free APIs / deployment
  if (/stack|tech|api|free|deploy|vercel|render|supabase|database|backend|frontend|firebase|टेक|技术栈/.test(q)) {
    return {
      role: 'assistant',
      content: `${localizedPrefix(lang, 'stack')}#### 🧱 Fastest Free Hackathon Tech Stacks

- **Zero-to-Live Web App:** HTML/CSS/JS or React/Next.js + **Vercel / Netlify** (free instant deploys on push).
- **Backend API:** **Node.js (Express)** or **Python (FastAPI)** hosted on **Render / Railway**.
- **Database + Realtime + Auth:** **Supabase** or **Firebase** or **MongoDB Atlas** free tier.
- **Fast AI / LLM APIs:** **Gemini API**, **Groq** (blazing fast for live demos!), **OpenRouter**, or **HuggingFace**.
- **Voice & Media:** Built-in browser **Web Speech API** (zero key needed!), ElevenLabs, or Twilio Voice.
- **Rapid ML Prototype:** **Streamlit** or **Gradio** on HuggingFace Spaces.

**Golden Rule:** Always add \`.env\` to \`.gitignore\` in Minute 1 so bots never steal your API keys!`,
      followups: ['How to deploy cleanly & avoid bugs?', 'AI agent prompting workflow', 'Git team workflow'],
    };
  }

  // Pitch / Demo / Slides / Video
  if (/pitch|present|demo|slide|deck|video|stage|speak|script|पिच|路演|عرض/.test(q)) {
    return {
      role: 'assistant',
      content: `${localizedPrefix(lang, 'pitch')}#### 🎤 Championship 3-Minute Pitch Formula (7 Slides)

1. **Title (15s):** Project name + 1 crisp sentence ("We help [who] do [what] in [time]").
2. **Problem (25s):** Real human pain + 1 unforgettable number or story.
3. **Solution (15s):** Visual "Before vs. After."
4. **Live Demo (75s):** The STAR! Trigger → Magic moment → Result. *(Keep a backup offline video ready!)*
5. **Tech / Secret Sauce (25s):** Simple architecture box diagram + sponsor APIs used.
6. **Impact / Proof (15s):** Real test metric, latency, or user feedback.
7. **What’s Next & Team (10s):** Bold vision + *"Thank you — we’d love your questions!"*

**Practice Rule:** Time yourself aloud 4 times and finish around **2:40–2:45** so you never get cut off! Open the **Pitch Timer** in **Builder Toolkit** to rehearse now.`,
      followups: ['Common judge Q&A traps', 'How to record a 2-min demo video', 'Judging rubric breakdown'],
    };
  }

  // Team / Roles / Git
  if (/team|solo|role|git|github|merge|conflict|discord|partner|टीम|组队/.test(q)) {
    return {
      role: 'assistant',
      content: `#### 🤝 High-Performance Team & Git Playbook

- **The Golden Trio:** **Hacker** (code/API/AI) + **Hipster** (UI/Figma/UX) + **Hustler** (research/deck/video/pitch).
- **Sweet Spot Size:** 3–4 people (or **solo** with ultra-tight scope!).
- **Git Without Tears:**
  - Create small feature branches (\`feat/ui\`, \`feat/api\`)
  - Merge into \`main\` every **2–3 hours** (never wait until Hour 23!)
  - Keep \`main\` auto-deployed to Vercel/Render
  - Run a 10-minute standup every 4 hours: *Done? Blocked? What do we cut?*

**Pro Tip:** Assign someone to own the Pitch Deck & Devpost writeup starting halfway through!`,
      followups: ['Write a Discord team-finder intro', 'How to handle merge conflicts', 'Build a 24-hour timeline'],
    };
  }

  // Judging / Winning / Sponsor tracks / Prizes / Tax
  if (/win|judge|score|rubric|sponsor|bounty|prize|money|payout|kyc|w-9|w-8|career|job|resume|जीत|जज|评委|获奖/.test(q)) {
    return {
      role: 'assistant',
      content: `${localizedPrefix(lang, 'winning')}#### 🏆 Advanced Winning Strategy & Judging Table Secrets

1. **Score Against the 4 Pillars:** Impact/Problem Fit • Innovation • Technical Execution/Feasibility • UX & Demo Clarity.
2. **Win the First 90 Seconds:** At big events, judges scan your thumbnail, tagline, and opening 15s of your video first — make them razor-sharp!
3. **Sponsor Track Stacking:** Build **one** coherent app that naturally uses 1–2 sponsor APIs so you qualify for BOTH the Grand Prize AND Best Use of [Sponsor] bounties (niche tracks often have 10× fewer competitors!).
4. **Prize Payout Prep (Real World!):** Keep team prize-split agreements in writing before submitting. Expect KYC + tax forms (**W-9** US / **W-8BEN** international) and **30–60 day** payout windows on Devpost/major platforms.
5. **Multiply Post-Win Value:** Post a 30s demo GIF within 48h, keep your live URL up for 3+ months, and tag sponsors/organizers!`,
      followups: ['Write my 3-minute pitch script', 'Check Pre-Submission checklist', 'Recommend high-prize hackathons'],
    };
  }

  // Fallback intelligent mentor answer
  const langInfo = getLangInfo(lang);
  return {
    role: 'assistant',
    content: `I’d love to help with **"${userText}"**! (${langInfo.native} mode active)\n\nHere are the fastest ways I can guide you right now:\n- **From Zero:** Ask *"Explain hackathons from zero"* or jump into **0 → Hero Academy**\n- **Building:** Ask *"Give me 3 winning AI ideas"*, *"Best free tech stack"*, or *"Build a 24-hour timeline"*\n- **Winning:** Ask *"Write my 3-minute pitch"*, *"How do judges score?"*, or *"Sponsor track strategy"*\n- **Live Events:** Ask *"Recommend beginner hackathons open now"* or *"Show high-prize AI hackathons"*\n\n💡 *Want unlimited free-form live AI conversations in pure ${langInfo.native}? Connect your optional Gemini / OpenAI / Groq / OpenRouter key inside **Access & Settings**!*`,
    followups: [
      'Explain hackathons from zero',
      'Give me 3 winning hackathon ideas',
      'Recommend beginner hackathons open now',
      'Quiz me!',
    ],
  };
}

export async function askMentorAgent({ messages, lang, liveHackathons, llmConfig }) {
  const latestUser = messages[messages.length - 1]?.content || '';

  // If user configured an optional live LLM key, call backend proxy /api/chat
  if (llmConfig && llmConfig.enabled && llmConfig.apiKey) {
    const langInfo = getLangInfo(lang);
    const liveSummary = (liveHackathons || [])
      .slice(0, 12)
      .map((h) => `- ${h.title} (${h.platform}, ${h.mode}, ${h.level}, Prize: ${h.prizeText}, ${h.timeLeft}, ${h.url})`)
      .join('\n');

    const systemPrompt = `You are HackVerse 0→Hero, an expert, encouraging, ultra-practical hackathon mentor.
IMPORTANT: Always reply fluently in ${langInfo.name} (${langInfo.native}) matching the user's selected language.
Teach clearly from absolute beginner (0) to advanced winning strategies (sponsor track stacking, judging rubrics, pitching, deployment, Git, KYC/W-8BEN payouts, careers).
Use crisp Markdown headings, bullet lists, and copy-ready templates when useful.
Here are real current live/upcoming hackathons you can recommend when relevant:
${liveSummary}`;

    try {
      let data = null;
      let ok = false;

      try {
        const resp = await fetch('./api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            provider: llmConfig.provider || 'gemini',
            apiKey: llmConfig.apiKey,
            model: llmConfig.model || '',
            endpoint: llmConfig.endpoint || '',
            systemPrompt,
            messages: messages.slice(-10).map((m) => ({ role: m.role, content: m.content })),
          }),
        });
        if (resp.status !== 404 && resp.status !== 405) {
          data = await resp.json();
          ok = resp.ok;
        }
      } catch {
        // Static hosting fallback below
      }

      // Direct browser fallback for static hosting (e.g., GitHub Pages)
      if (!data) {
        const prov = llmConfig.provider || 'gemini';
        if (prov === 'gemini') {
          const targetModel = llmConfig.model || 'gemini-2.0-flash';
          const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(targetModel)}:generateContent?key=${encodeURIComponent(llmConfig.apiKey)}`;
          const r = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              systemInstruction: { parts: [{ text: systemPrompt }] },
              contents: messages.slice(-10).map((m) => ({
                role: m.role === 'assistant' ? 'model' : 'user',
                parts: [{ text: String(m.content || '') }],
              })),
            }),
          });
          const j = await r.json();
          ok = r.ok;
          data = r.ok
            ? { reply: j?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || '' }
            : { error: j?.error?.message || 'Gemini API error' };
        } else {
          let apiUrl = 'https://api.openai.com/v1/chat/completions';
          if (prov === 'openrouter') apiUrl = 'https://openrouter.ai/api/v1/chat/completions';
          if (prov === 'groq') apiUrl = 'https://api.groq.com/openai/v1/chat/completions';
          if (prov === 'custom' && llmConfig.endpoint) apiUrl = llmConfig.endpoint;
          const r = await fetch(apiUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${llmConfig.apiKey}`,
            },
            body: JSON.stringify({
              model: llmConfig.model || (prov === 'openrouter' ? 'openai/gpt-4o-mini' : prov === 'groq' ? 'llama-3.3-70b-versatile' : 'gpt-4o-mini'),
              messages: [{ role: 'system', content: systemPrompt }, ...messages.slice(-10).map((m) => ({ role: m.role, content: m.content }))],
            }),
          });
          const j = await r.json();
          ok = r.ok;
          data = r.ok ? { reply: j?.choices?.[0]?.message?.content || '' } : { error: j?.error?.message || 'LLM API error' };
        }
      }

      if (ok && data?.reply) {
        return {
          role: 'assistant',
          content: data.reply,
          isLiveLLM: true,
          followups: ['Give me a concrete checklist', 'Quiz me on this', 'Find a matching live hackathon'],
        };
      }
      const fallback = generateLocalReply(latestUser, lang, liveHackathons);
      fallback.content = `⚠️ *Live LLM note: ${data?.error || 'Could not reach provider'}. Switching smoothly to built-in expert mentor:*\n\n${fallback.content}`;
      return fallback;
    } catch (err) {
      const fallback = generateLocalReply(latestUser, lang, liveHackathons);
      fallback.content = `⚠️ *Offline fallback (${err.message}). Built-in expert mentor replied:*\n\n${fallback.content}`;
      return fallback;
    }
  }

  return generateLocalReply(latestUser, lang, liveHackathons);
}
