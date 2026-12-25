export const LANGUAGES = [
  { code: 'en', name: 'English', native: 'English', dir: 'ltr', speech: 'en-IN' },
];

const BASE_EN = {
  brandSub: '0 → Hero Hackathon Agent',
  navHome: 'Home Dashboard',
  navAcademy: '0 → Hero Academy',
  navUpdates: 'Live Hackathons',
  navMentor: 'AI Mentor Agent',
  navToolkit: 'Builder Toolkit',
  navPermissions: 'Access & Settings',
  globalSearchPlaceholder: 'Search lessons, hackathons, stacks, or ask mentor... (Ctrl+K)',
  permissionsPill: 'Access',
  askMentorBtn: '✨ Ask Agent',
  heroEyebrow: 'ZERO TO HERO • 14 MODULES • LIVE UPDATES',
  heroTitle: 'Master Hackathons from Absolute Zero to Winning First Place',
  heroDesc: 'Your complete interactive hackathon mentor. Learn every concept step by step, practice with real tools, chat with your AI agent, and discover live hackathons filtered exactly the way you want.',
  heroBtnStart: 'Start 0→Hero Course',
  heroBtnUpdates: 'Explore Live Hackathons',
  heroBtnMentor: 'Talk to AI Mentor',
  statModules: 'Complete Modules (0→Hero)',
  statLive: 'Live & Upcoming Hackathons',
  statSaved: 'Saved Hackathons',
  statProgress: 'Your Mastery Progress',
  academyTitle: '0 → Hero Hackathon Academy',
  academySubtitle: 'From "What is a hackathon?" to pitching on stage, stacking sponsor tracks, and winning payouts.',
  allLevels: 'All Levels',
  markComplete: 'Mark Module Complete (+100 XP)',
  completedBadge: 'Completed ✓',
  askAboutLesson: 'Ask Agent About This Lesson',
  copyTemplate: 'Copy Template',
  prevLesson: '← Previous',
  nextLesson: 'Next →',
  updatesTitle: 'Live Hackathon Updates Hub',
  updatesSubtitle: 'Live listings synced from Devpost plus curated events across MLH, Unstop, Devfolio & DoraHacks. Filter every way you need.',
  refreshFeed: '↻ Refresh Live Feed',
  resetFilters: 'Reset All Filters',
  filterSearch: 'Search',
  filterSearchPh: 'Title, organizer, tech, city...',
  filterPlatform: 'Platform',
  filterStatus: 'Status',
  filterMode: 'Mode / Format',
  filterLevel: 'Skill Level',
  filterTheme: 'Theme / Track',
  filterPrize: 'Prize Pool',
  filterRegion: 'Region',
  filterSort: 'Sort By',
  filterSavedOnly: 'Saved Only',
  filterFreeOnly: 'Free Entry Only',
  openOfficial: 'Open & Register ↗',
  saveEvent: 'Save',
  savedEvent: 'Saved ★',
  askAgentEvent: 'Prep Plan',
  noEventsMatch: 'No hackathons match these filters. Try resetting or widening your search.',
  mentorTitle: 'Interactive Hackathon Mentor Agent',
  mentorSubtitle: 'Ask anything — basics, idea brainstorming, timelines, tech stacks, pitch scripts, judging rubrics, or live event recommendations.',
  mentorPlaceholder: 'Ask your hackathon mentor anything...',
  send: 'Send',
  listen: 'Read Aloud',
  voiceInput: 'Voice',
  clearChat: 'Clear Chat',
  toolkitTitle: 'Hands-On Builder Toolkit',
  toolkitSubtitle: 'Practical tools to validate ideas, plan 24h/48h timelines, rehearse your 3-minute pitch, generate a README, and submit without panic.',
  permTitle: 'Browser Permissions & Direct Access',
  permSubtitle: 'Grant optional browser permissions for voice mentoring, deadline alerts, clipboard copying, and direct browser access — plus connect an optional live LLM key.',
  grantBtn: 'Grant Access',
  grantedBtn: 'Granted ✓',
  closingSoon: 'Closing Soon',
  featuredPath: 'Recommended Next Step',
  quickActions: 'Quick Agent Modes',
  continueBtn: 'Continue Learning',
  viewAllUpdates: 'View All Updates →',
  level0: 'Level 0 · Zero',
  level1: 'Level 1 · Rookie',
  level2: 'Level 2 · Builder',
  level3: 'Level 3 · Strategist',
  level4: 'Level 4 · Pro Winner',
  level5: 'Level 5 · Ecosystem',
  filtersBtn: 'Filters',
};

export function getLangInfo() {
  return LANGUAGES[0];
}

export function t(_lang, key) {
  return BASE_EN[key] || key;
}

export function applyLanguageToDOM() {
  document.documentElement.lang = 'en';
  document.documentElement.dir = 'ltr';
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    el.textContent = t('en', key);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    const key = el.getAttribute('data-i18n-placeholder');
    el.setAttribute('placeholder', t('en', key));
  });
}
