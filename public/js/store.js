const KEY = 'hackverse_state_v1';
const defaults = {
  theme: 'dark', completed: [], quiz: {}, saved: [], checklist: [], drafts: {}, messages: [],
  profile: { interests: [], experience: 'new', region: '' },
  llm: { enabled: false, provider: 'gemini', model: 'gemini-2.5-flash', apiKey: '', endpoint: '' },
};

function load() {
  try {
    // Remove accounts left behind by the old demo sign-in
    ['hackverse_auth_session_v1', 'hackverse_auth_users_v1', 'hackverse_auth_config_v1'].forEach((k) => localStorage.removeItem(k));
    const old = JSON.parse(localStorage.getItem(KEY) || '{}');
    const llm = { ...defaults.llm, ...(old.llm || old.llmConfig) };
    if (llm.provider === 'gemini' && llm.model === 'gemini-3.6-flash') llm.model = 'gemini-2.5-flash';
    return {
      ...structuredClone(defaults),
      theme: old.theme === 'light' ? 'light' : 'dark',
      completed: old.completed || old.completedModules || [],
      quiz: old.quiz || old.quizAnswers || {},
      saved: old.saved || old.savedEvents || [],
      checklist: Array.isArray(old.checklist) ? old.checklist : [],
      drafts: old.drafts || {},
      messages: old.messages || [],
      profile: { ...defaults.profile, ...old.profile },
      llm,
    };
  } catch {
    return structuredClone(defaults);
  }
}

export const state = load();
export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* private mode */ }
}
export function wipe() {
  try { localStorage.removeItem(KEY); } catch { /* private mode */ }
}
