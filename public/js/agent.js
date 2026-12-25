import { getLangInfo } from './i18n.js';
import { MODULES } from './curriculum.js';
import { SUBMISSION_CHECKLIST } from './tools.js';

const LOCAL_GREETINGS = {
  en: '👋 Hey builder! I’m your **HackVerse 0→Hero Mentor**. Ask me anything about hackathons — from absolute zero to winning advanced prizes — or pick a quick mode!',
  hi: '👋 नमस्ते बिल्डर! मैं आपका **HackVerse 0→Hero मेंटर** हूँ। बिल्कुल शून्य से हैकथॉन जीतने तक कुछ भी पूछें — आइडिया, टाइमलाइन, टेक स्टैक, पिच या लाइव हैकथॉन!',
  te: '👋 హలో బిల్డర్! నేను మీ **HackVerse 0→Hero మెంటర్**. హ్యాకథాన్ గురించి సున్నా నుండి గెలిచే వరకు ఏదైనా అడగండి!',
  ta: '👋 வணக்கம்! நான் உங்கள் **HackVerse 0→Hero வழிகாட்டி**. பூஜ்ஜியத்திலிருந்து ஹேக்கத்தான் வெற்றி வரை எதையும் கேளுங்கள்!',
  bn: '👋 হ্যালো বিল্ডার! আমি আপনার **HackVerse 0→Hero মেন্টর**। শূন্য থেকে হ্যাকাথন জেতা পর্যন্ত যেকোনো প্রশ্ন করুন!',
  kn: '👋 ನಮಸ್ಕಾರ! ನಾನು ನಿಮ್ಮ **HackVerse 0→Hero ಮಾರ್ಗದರ್ಶಕ**. ಹ್ಯಾಕಥಾನ್ ಬಗ್ಗೆ ಏನಾದರೂ ಕೇಳಿ!',
  ml: '👋 നമസ്കാരം! ഞാൻ നിങ്ങളുടെ **HackVerse 0→Hero മെന്റർ**. ഹാക്കത്തോണിനെക്കുറിച്ച് എന്തും ചോദിക്കൂ!',
  mr: '👋 नमस्कार! मी तुमचा **HackVerse 0→Hero मार्गदर्शक**. हॅकाथॉनबद्दल काहीही विचारा!',
};

const LOCAL_NOTE_PREFIX = {
  hi: '🇮🇳 **सरल हिंदी सारांश:**',
  te: '🇮🇳 **తెలుగులో సులభంగా:**',
  ta: '🇮🇳 **தமிழில் எளிமையாக:**',
  bn: '🇮🇳 **বাংলায় সহজ উত্তর:**',
  kn: '🇮🇳 **ಕನ್ನಡದಲ್ಲಿ:**',
  ml: '🇮🇳 **മലയാളത്തിൽ:**',
  mr: '🇮🇳 **मराठीत:**',
};

const TOPIC_SUMMARIES = {
  basics: {
    kn: 'ಹ್ಯಾಕಥಾನ್ ಎಂದರೆ 24–72 ಗಂಟೆಗಳಲ್ಲಿ ತಂಡವಾಗಿ ಒಂದು ಸಮಸ್ಯೆಗೆ ಕೆಲಸ ಮಾಡುವ ಮಾದರಿ ತಯಾರಿಸುವ ಸ್ಪರ್ಧೆ. ಹೊಸಬರೂ ಭಾಗವಹಿಸಬಹುದು.',
    ml: 'ഹാക്കത്തോൺ എന്നാൽ 24–72 മണിക്കൂറിൽ ടീമായി ഒരു പ്രശ്നത്തിന് പ്രവർത്തിക്കുന്ന മാതൃക നിർമ്മിക്കുന്ന മത്സരമാണ്. തുടക്കക്കാർക്കും പങ്കെടുക്കാം.',
    mr: 'हॅकाथॉन म्हणजे 24–72 तासांत संघाने एखाद्या समस्येवर चालणारा नमुना तयार करण्याची स्पर्धा. नवशिकेही भाग घेऊ शकतात.',
    hi: 'हैकथॉन कोई गैर-कानूनी हैकिंग नहीं है! यह 24–72 घंटे का रचनात्मक बिल्ड स्प्रिंट है जहाँ आप टीम के साथ किसी असली समस्या का वर्किंग प्रोटोटाइप बनाते हैं। बिना कोडिंग जाने भी आप डिज़ाइनर, रिसर्चर या पिचर बनकर जीत सकते हैं।',
    te: 'హ్యాకథాన్ అంటే 24–72 గంటలలో టీమ్‌తో కలిసి ఒక సమస్యకు వర్కింగ్ యాప్/సొల్యూషన్ తయారు చేసే సృజనాత్మక పోటీ. కోడింగ్ రాకపోయినా డిజైన్/ప్రెజెంటేషన్ ద్వారా పాల్గొనవచ్చు.',
    ta: 'ஹேக்கத்தான் என்பது 24–72 மணி நேரத்தில் குழுவாக சேர்ந்து ஒரு பிரச்சனைக்கு தீர்வாக செயலி/மாதிரி உருவாக்கும் போட்டி.',
    bn: 'হ্যাকাথন হলো ২৪–৭২ ঘণ্টার একটি সৃজনশীল প্রতিযোগিতা যেখানে দলগতভাবে কোনো বাস্তব সমস্যার সমাধান তৈরি করা হয়।',
  },
  idea: {
    hi: 'साधारण AI चैटबॉट मत बनाओ! ऐसा आइडिया चुनो जो 10 सेकंड में समझ आए, असली दर्द हल करे और 60 सेकंड के डेमो में "वाह!" प्रभाव दिखाए।',
  },
  timeline: {
    hi: '24 घंटे का गोल्डन रूल: 2h आइडिया और सेटअप → 14h कोर बिल्ड → 3h इंटीग्रेशन व डिप्लॉय → 3h वीडियो व स्लाइड्स → 2h बफर और पहले सबमिट!',
  },
  pitch: {
    hi: '3-मिनट की जीतने वाली पिच: हुक/समस्या (25s) → समाधान (15s) → लाइव डेमो (75s) → टेक आर्किटेक्चर (25s) → असर और भविष्य (25s)। 2:45 पर खत्म करने की प्रैक्टिस करें!',
  },
  stack: {
    hi: 'सबसे तेज़ फ्री स्टैक: फ्रंटएंड (React/Next.js/HTML → Vercel), बैकएंड (Node/FastAPI → Render), डेटाबेस (Supabase/Firebase), AI (Gemini/Groq)।',
  },
  winning: {
    hi: 'जीतने का एडवांस सीक्रेट: 1–2 स्पॉन्सर API को असली तरीके से इंटीग्रेट करो ताकि ग्रैंड प्राइज + स्पॉन्सर बाउंटी दोनों जीत सको।',
  },
  events: {
    hi: 'आपके लिए अभी खुले और आने वाले सबसे अच्छे लाइव हैकथॉन नीचे दिए गए हैं — सीधे खोलें और रजिस्टर करें!',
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

function lessonReply(m) {
  return {
    role: 'assistant',
    content: `#### ${m.icon} Module ${m.num}: ${m.title}\n\n${m.summary}\n\n${m.deepDive.map((d) => `- ${d}`).join('\n')}`,
    followups: ['Quiz me!', 'Checklist before submitting'],
  };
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

  // A specific lesson
  const lessonNum = q.match(/\bmodule (\d+)/);
  const lesson = lessonNum && MODULES[Number(lessonNum[1]) - 1];
  if (lesson) return lessonReply(lesson);

  // Critique of the user's own idea
  const own = userText.match(/idea: "(.*?)" for (.*?)\. Magic demo moment: (.*?)\. Suggest/);
  if (own) {
    return {
      role: 'assistant',
      content: `#### 🔍 Critique: ${own[1]}\n\n- **User:** ${own[2]}. Can you name one real person like this and ask them about the problem today?\n- **Demo moment:** ${own[3]}. It should work in under 60 seconds with one click or one sentence.\n- **Scope:** build only the path to that moment. Skip login and settings.\n- **Stack:** plain web app or Next.js, Supabase if you must store data, Vercel to deploy.\n- **Sponsor tracks:** pick 1–2 sponsor APIs that the core flow really needs.\n\n*The built-in mentor gives general checks. Turn on Live AI for a critique of the idea itself.*`,
      followups: ['Build a 24-hour timeline', 'Write my 3-minute pitch script'],
    };
  }

  // Game plan for one event
  const ev = userText.match(/game plan.*?for "(.*?)"/i);
  if (ev) {
    const h = liveHackathons.find((x) => x.title === ev[1]);
    const facts = h ? `- **Ends:** ${h.endDate || h.dates}\n- **Mode:** ${h.mode}\n- **Themes:** ${(h.themes || []).join(', ')}\n- [Read the official rules ↗](${h.url})\n` : '';
    return {
      role: 'assistant',
      content: `#### 🗺️ Game plan: ${ev[1]}\n\n${facts}\n1. Read the rules and judging criteria before picking an idea.\n2. Pick one problem that fits a listed theme.\n3. Hours 0–2 setup, 2–12 core flow, 12–18 polish then freeze, 18–22 video and submit, 22–24 rehearse.`,
      followups: ['Give me 3 winning hackathon ideas', 'Checklist before submitting'],
    };
  }

  if (/checklist/.test(q) && !/join/.test(q)) {
    return {
      role: 'assistant',
      content: `#### ✅ Pre-submission checklist\n\n${SUBMISSION_CHECKLIST.map((c) => `- ${c.text}`).join('\n')}`,
      followups: ['How to record a 2-min demo video', 'Write my 3-minute pitch script'],
    };
  }
  if (/essential tools|tools to install/.test(q)) return lessonReply(MODULES[2]);
  if (/ai agent|prompting/.test(q)) return lessonReply(MODULES[7]);
  if (/open this lesson/.test(q)) {
    return { role: 'assistant', content: '#### 🎓 Open the Academy\n\nTap **0 → Hero Academy** in the menu and pick the module named in the quiz.', followups: ['Quiz me again!'] };
  }

  // Live hackathon recommendations
  if (/\b(recommend|upcoming|open now|events?|live hackathons?)\b|find .*hack|high-prize|हैकथॉन दिखा|推荐/.test(q)) {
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

  // Judging / Winning / Sponsor tracks / Prizes / Tax
  if (!/brainstorm|winning (hackathon |ai )?ideas?\b/.test(q) && (/\b(win|winning|judges?|judging|score|rubric|sponsors?|bounty|prizes?|payout|kyc|w-9|w-8|career|resume)\b|जीत|जज|评委|获奖/.test(q))) {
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

  // Tech stack / free APIs / deployment
  if (/\b(stack|tech|apis?|deploy|vercel|render|supabase|database|backend|frontend|firebase)\b|टेक|技术栈/.test(q)) {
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

  // Team / Roles / Git
  if (/\b(team|solo|roles?|git|github|merge|conflicts?|discord|teammates?|partner)\b|टीम|组队/.test(q)) {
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

  // Pitch / Demo / Slides / Video
  if (/\b(pitch|present|demo|slides?|deck|video|script)\b|पिच|路演|عرض/.test(q)) {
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

  // Timeline / MVP / Scoping
  if (/\b(timeline|24|36|48|72|schedule|hours?|mvp|scope|plan)\b|टाइमलाइन|时间表/.test(q)) {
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

  // Idea brainstorming
  if (/\b(ideas?|brainstorm)\b|आइडिया|想法|فكرة/.test(q)) {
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

  // Basics / 0 to zero
  if (/what is|\b(zero|beginner|first time|no.?code|explain|basics?|start)\b|शुरू|बेसिक|什么是/.test(q)) {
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

  // If user configured an optional live LLM key, call the provider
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

      // Call the provider straight from the browser, so the key never touches our server
      if (!data) {
        const prov = llmConfig.provider || 'gemini';
        if (prov === 'gemini') {
          const targetModel = llmConfig.model || 'gemini-3.6-flash';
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
