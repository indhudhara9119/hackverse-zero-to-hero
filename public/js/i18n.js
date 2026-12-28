export const LANGUAGES = [
  { code: 'en', name: 'English', native: 'English', dir: 'ltr', speech: 'en-IN' },
];

const BASE_EN = {
  brandSub: 'Builder Workspace',
  navHome: 'Overview',
  navAcademy: 'Academy',
  navUpdates: 'Live Events',
  navMentor: 'Mentor',
  navToolkit: 'Toolkit',
  navPermissions: 'Account & Settings',
  globalSearchPlaceholder: 'Search modules, events, stacks, or ask mentor... (Ctrl+K)',
  permissionsPill: 'Settings',
  askMentorBtn: 'Ask Mentor',
  heroEyebrow: 'HACKVERSE · 14 MODULES · LIVE FEED',
  heroTitle: 'Structured preparation for building and winning hackathons.',
  heroDesc: 'A focused engineering workspace combining a 14-module curriculum, real-time event discovery, practical submission tools, and an interactive technical mentor.',
  heroBtnStart: 'Open Academy',
  heroBtnUpdates: 'Browse Live Events',
  heroBtnMentor: 'Launch Mentor',
  statModules: 'Curriculum Modules',
  statLive: 'Active & Upcoming Events',
  statSaved: 'Saved Events',
  statProgress: 'Course Completion',
  academyTitle: 'Hackathon Academy',
  academySubtitle: 'Structured lessons from first principles to architecture, judging strategy, and shipping under deadlines.',
  allLevels: 'All Levels',
  markComplete: 'Mark Complete (+100 XP)',
  completedBadge: 'Completed',
  askAboutLesson: 'Ask Mentor',
  copyTemplate: 'Copy Template',
  prevLesson: 'Previous',
  nextLesson: 'Next',
  updatesTitle: 'Live Hackathons',
  updatesSubtitle: 'Aggregated from Devpost with curated listings across MLH, Unstop, Devfolio, and DoraHacks.',
  refreshFeed: 'Refresh Feed',
  resetFilters: 'Reset Filters',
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
  openOfficial: 'View Event',
  saveEvent: 'Save',
  savedEvent: 'Saved',
  askAgentEvent: 'Prep Plan',
  noEventsMatch: 'No hackathons match these filters. Try resetting or widening your search.',
  mentorTitle: 'Interactive Mentor',
  mentorSubtitle: 'Ask about project scoping, technical architecture, timelines, pitch scripts, or open events.',
  mentorPlaceholder: 'Ask a question about your hackathon project...',
  send: 'Send',
  listen: 'Read Aloud',
  voiceInput: 'Voice',
  clearChat: 'Clear Chat',
  toolkitTitle: 'Builder Toolkit',
  toolkitSubtitle: 'Practical utilities to validate ideas, plan sprints, rehearse pitches, generate READMEs, and verify submissions.',
  permTitle: 'Account & Settings',
  permSubtitle: 'Manage your profile, sign-in providers, workspace appearance, OAuth integration, browser permissions, and local data.',
  grantBtn: 'Grant Access',
  grantedBtn: 'Granted',
  closingSoon: 'Closing Soon',
  featuredPath: 'Recommended Next Step',
  quickActions: 'Quick Prompts',
  continueBtn: 'Continue Module',
  viewAllUpdates: 'View All Events',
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
