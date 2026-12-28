// HackVerse Authentication & Session Layer
// Supports instant Local Session Auth (demo-ready on static GitHub Pages)
// and optional live OAuth via Supabase Auth when configured in Settings.

const AUTH_SESSION_KEY = 'hackverse_auth_session_v1';
const AUTH_USERS_KEY = 'hackverse_auth_users_v1';
const AUTH_CONFIG_KEY = 'hackverse_auth_config_v1';

export const INTRO_QUOTES = [
  {
    text: 'Talk is cheap. Show me the code.',
    author: 'Linus Torvalds',
    role: 'Creator of Linux & Git',
  },
  {
    text: 'Make something people want.',
    author: 'Paul Graham',
    role: 'Co-founder, Y Combinator',
  },
  {
    text: 'The most dangerous phrase in the language is: We have always done it this way.',
    author: 'Grace Hopper',
    role: 'Computer Science Pioneer',
  },
  {
    text: 'First, solve the problem. Then, write the code.',
    author: 'John Johnson',
    role: 'Software Engineer',
  },
  {
    text: 'Simplicity is prerequisite for reliability.',
    author: 'Edsger W. Dijkstra',
    role: 'Turing Award Laureate',
  },
  {
    text: 'Focus on shipping a working product. Everything else is commentary.',
    author: 'John Carmack',
    role: 'Principal Engineer',
  },
];

export const PROVIDERS = {
  google: {
    id: 'google',
    label: 'Google',
    sublabel: 'Gmail / Workspace',
    defaultDomain: 'gmail.com',
  },
  github: {
    id: 'github',
    label: 'GitHub',
    sublabel: 'Developer Account',
    defaultDomain: 'users.noreply.github.com',
  },
  apple: {
    id: 'apple',
    label: 'Apple',
    sublabel: 'Apple ID / iCloud',
    defaultDomain: 'icloud.com',
  },
  email: {
    id: 'email',
    label: 'Email',
    sublabel: 'Email & Password',
    defaultDomain: 'example.com',
  },
};

export function loadAuthConfig() {
  try {
    const raw = localStorage.getItem(AUTH_CONFIG_KEY);
    if (!raw) return { mode: 'local', supabaseUrl: '', supabaseAnonKey: '' };
    return { mode: 'local', supabaseUrl: '', supabaseAnonKey: '', ...JSON.parse(raw) };
  } catch {
    return { mode: 'local', supabaseUrl: '', supabaseAnonKey: '' };
  }
}

export function saveAuthConfig(cfg) {
  const next = {
    mode: cfg.supabaseUrl && cfg.supabaseAnonKey ? 'supabase' : 'local',
    supabaseUrl: String(cfg.supabaseUrl || '').trim().replace(/\/+$/, ''),
    supabaseAnonKey: String(cfg.supabaseAnonKey || '').trim(),
  };
  localStorage.setItem(AUTH_CONFIG_KEY, JSON.stringify(next));
  return next;
}

export function isSupabaseConfigured() {
  const cfg = loadAuthConfig();
  return Boolean(cfg.supabaseUrl && cfg.supabaseAnonKey);
}

function loadUsers() {
  try {
    return JSON.parse(localStorage.getItem(AUTH_USERS_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveUsers(users) {
  localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(users));
}

// Lightweight client-side hash for local demo accounts (NOT a replacement for backend bcrypt/Argon2)
async function hashPassword(password) {
  if (window.crypto?.subtle) {
    const data = new TextEncoder().encode(`hackverse_local_v1:${password}`);
    const digest = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return `plain_${btoa(unescape(encodeURIComponent(password)))}`;
}

export function loadSession() {
  try {
    const raw = localStorage.getItem(AUTH_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function persistSession(session) {
  if (!session) {
    localStorage.removeItem(AUTH_SESSION_KEY);
  } else {
    localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
  }
  return session;
}

export function getInitials(name, email) {
  const src = String(name || email || 'U').trim();
  const parts = src.split(/[\s@._-]+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return src.slice(0, 2).toUpperCase();
}

export async function signUpWithEmail({ name, email, password }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanName = String(name || '').trim();
  if (!cleanName || cleanName.length < 2) {
    throw new Error('Please enter your full name (at least 2 characters).');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Please enter a valid email address.');
  }
  if (!password || password.length < 8) {
    throw new Error('Password must be at least 8 characters long.');
  }

  const users = loadUsers();
  if (users[cleanEmail]) {
    throw new Error('An account with this email already exists. Please sign in.');
  }

  const pwHash = await hashPassword(password);
  const now = new Date().toISOString();
  const user = {
    id: `usr_${Date.now().toString(36)}`,
    name: cleanName,
    email: cleanEmail,
    provider: 'email',
    connectedProviders: ['email'],
    role: 'Builder',
    track: 'Full-Stack',
    bio: '',
    githubUrl: '',
    linkedinUrl: '',
    avatarUrl: '',
    passwordHash: pwHash,
    createdAt: now,
    lastLoginAt: now,
    authMode: 'local',
  };
  users[cleanEmail] = user;
  saveUsers(users);

  const { passwordHash: _, ...publicUser } = user;
  return persistSession(publicUser);
}

export async function signInWithEmail({ email, password }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail || !password) {
    throw new Error('Please enter both your email and password.');
  }

  const users = loadUsers();
  const user = users[cleanEmail];
  if (!user) {
    throw new Error('No account found for this email. Try creating an account.');
  }

  const pwHash = await hashPassword(password);
  if (user.passwordHash && user.passwordHash !== pwHash) {
    throw new Error('Incorrect password. Please try again.');
  }

  user.lastLoginAt = new Date().toISOString();
  users[cleanEmail] = user;
  saveUsers(users);

  const { passwordHash: _, ...publicUser } = user;
  return persistSession(publicUser);
}

export function startLiveSupabaseOAuth(provider) {
  const cfg = loadAuthConfig();
  if (!cfg.supabaseUrl || !cfg.supabaseAnonKey) return false;
  const redirectTo = window.location.origin + window.location.pathname;
  const url = `${cfg.supabaseUrl}/auth/v1/authorize?provider=${encodeURIComponent(provider)}&redirect_to=${encodeURIComponent(redirectTo)}`;
  window.location.href = url;
  return true;
}

export function checkOAuthRedirectCallback() {
  const hash = window.location.hash || '';
  if (!hash.includes('access_token=')) return null;
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const token = params.get('access_token');
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    const email = payload.email || 'builder@hackverse.app';
    const meta = payload.user_metadata || {};
    const provider = payload.app_metadata?.provider || 'google';
    const now = new Date().toISOString();
    const session = {
      id: payload.sub || `sup_${Date.now().toString(36)}`,
      name: meta.full_name || meta.name || email.split('@')[0],
      email,
      provider,
      connectedProviders: [provider],
      role: 'Verified Builder',
      track: 'Full-Stack',
      bio: '',
      githubUrl: meta.user_name ? `https://github.com/${meta.user_name}` : '',
      linkedinUrl: '',
      avatarUrl: meta.avatar_url || meta.picture || '',
      createdAt: now,
      lastLoginAt: now,
      authMode: 'supabase',
    };
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
    return persistSession(session);
  } catch {
    return null;
  }
}

export function signInWithOAuthLocal({ provider, name, email }) {
  const info = PROVIDERS[provider] || PROVIDERS.google;
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanName = String(name || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error(`Please enter a valid ${info.label} email address.`);
  }

  const users = loadUsers();
  const now = new Date().toISOString();
  const existing = users[cleanEmail];
  const connected = new Set(existing?.connectedProviders || []);
  connected.add(provider);

  const user = {
    ...(existing || {}),
    id: existing?.id || `${provider}_${Date.now().toString(36)}`,
    name: cleanName || existing?.name || cleanEmail.split('@')[0],
    email: cleanEmail,
    provider,
    connectedProviders: Array.from(connected),
    role: existing?.role || 'Builder',
    track: existing?.track || 'Full-Stack',
    bio: existing?.bio || '',
    githubUrl: existing?.githubUrl || (provider === 'github' ? `https://github.com/${cleanEmail.split('@')[0]}` : ''),
    linkedinUrl: existing?.linkedinUrl || '',
    avatarUrl: existing?.avatarUrl || '',
    createdAt: existing?.createdAt || now,
    lastLoginAt: now,
    authMode: 'local',
  };
  users[cleanEmail] = user;
  saveUsers(users);

  const { passwordHash: _, ...publicUser } = user;
  return persistSession(publicUser);
}

export function updateProfile(patch) {
  const session = loadSession();
  if (!session) return null;
  const next = {
    ...session,
    name: patch.name !== undefined ? String(patch.name).trim() || session.name : session.name,
    role: patch.role !== undefined ? String(patch.role).trim() : session.role,
    track: patch.track !== undefined ? String(patch.track).trim() : session.track,
    bio: patch.bio !== undefined ? String(patch.bio).trim() : session.bio,
    githubUrl: patch.githubUrl !== undefined ? String(patch.githubUrl).trim() : session.githubUrl,
    linkedinUrl: patch.linkedinUrl !== undefined ? String(patch.linkedinUrl).trim() : session.linkedinUrl,
    avatarUrl: patch.avatarUrl !== undefined ? String(patch.avatarUrl).trim() : session.avatarUrl,
  };
  const users = loadUsers();
  if (users[session.email]) {
    users[session.email] = { ...users[session.email], ...next };
    saveUsers(users);
  }
  return persistSession(next);
}

export function toggleProviderConnection(providerId) {
  const session = loadSession();
  if (!session) return null;
  const set = new Set(session.connectedProviders || [session.provider]);
  if (set.has(providerId)) {
    if (set.size === 1) {
      throw new Error('At least one sign-in method must stay connected.');
    }
    set.delete(providerId);
  } else {
    set.add(providerId);
  }
  const next = { ...session, connectedProviders: Array.from(set) };
  const users = loadUsers();
  if (users[session.email]) {
    users[session.email] = { ...users[session.email], connectedProviders: next.connectedProviders };
    saveUsers(users);
  }
  return persistSession(next);
}

export function signOut() {
  persistSession(null);
}

export function evaluatePasswordStrength(pw) {
  let score = 0;
  if (!pw) return { score: 0, label: '' };
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw) || pw.length >= 12) score++;
  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  return { score, label: labels[score] };
}
