/**
 * Lightweight analytics and taste tracking for CineMood.
 * Persists in localStorage for dashboard and admin insights.
 */

const STORAGE_KEY = 'cinemood_analytics';
const TASTE_KEY = 'cinemood_taste';
const SESSION_KEY = 'cinemood_session_id';

export interface AnalyticsEvent {
  type: 'session' | 'mood_search' | 'movie_click' | 'personality_complete' | 'ai_chat' | 'watchlist_add';
  payload?: Record<string, unknown>;
  ts: number;
}

export interface TasteEntry {
  movieId: number;
  title: string;
  genreIds: number[];
  language?: string;
  ts: number;
}

export interface StoredAnalytics {
  sessions: number;
  events: AnalyticsEvent[];
  lastSessionAt: number;
}

export interface StoredTaste {
  clicks: TasteEntry[];
  genres: Record<number, number>;
  languages: Record<string, number>;
  watchlistAdds: number;
}

function getSessionId(): string {
  let id = sessionStorage.getItem(SESSION_KEY);
  if (!id) {
    id = `s_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    sessionStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

function loadAnalytics(): StoredAnalytics {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { sessions: 0, events: [], lastSessionAt: 0 };
}

function loadTaste(): StoredTaste {
  try {
    const raw = localStorage.getItem(TASTE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { clicks: [], genres: {}, languages: {}, watchlistAdds: 0 };
}

function saveAnalytics(data: StoredAnalytics) {
  try {
    data.events = data.events.slice(-500);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {}
}

function saveTaste(data: StoredTaste) {
  try {
    data.clicks = data.clicks.slice(-200);
    localStorage.setItem(TASTE_KEY, JSON.stringify(data));
  } catch {}
}

export function trackSession(): void {
  const a = loadAnalytics();
  const now = Date.now();
  const last = a.lastSessionAt || 0;
  if (now - last > 30 * 60 * 1000) a.sessions += 1;
  a.lastSessionAt = now;
  a.events.push({ type: 'session', payload: { id: getSessionId() }, ts: now });
  saveAnalytics(a);
}

export function trackMoodSearch(mood: string): void {
  const a = loadAnalytics();
  a.events.push({ type: 'mood_search', payload: { mood }, ts: Date.now() });
  saveAnalytics(a);
}

export function trackMovieClick(movie: { id: number; title: string; genre_ids?: number[]; original_language?: string }): void {
  const a = loadAnalytics();
  a.events.push({ type: 'movie_click', payload: { movieId: movie.id, title: movie.title }, ts: Date.now() });
  saveAnalytics(a);

  const t = loadTaste();
  t.clicks.push({
    movieId: movie.id,
    title: movie.title,
    genreIds: movie.genre_ids || [],
    language: movie.original_language,
    ts: Date.now(),
  });
  for (const g of movie.genre_ids || []) {
    t.genres[g] = (t.genres[g] || 0) + 1;
  }
  if (movie.original_language) {
    t.languages[movie.original_language] = (t.languages[movie.original_language] || 0) + 1;
  }
  saveTaste(t);
}

export function trackPersonalityComplete(personality: string): void {
  const a = loadAnalytics();
  a.events.push({ type: 'personality_complete', payload: { personality }, ts: Date.now() });
  saveAnalytics(a);
}

export function trackAIChat(): void {
  const a = loadAnalytics();
  a.events.push({ type: 'ai_chat', ts: Date.now() });
  saveAnalytics(a);
}

export function trackWatchlistAdd(): void {
  const t = loadTaste();
  t.watchlistAdds += 1;
  saveTaste(t);
  const a = loadAnalytics();
  a.events.push({ type: 'watchlist_add', ts: Date.now() });
  saveAnalytics(a);
}

export function getAnalytics(): StoredAnalytics {
  return loadAnalytics();
}

export function getTaste(): StoredTaste {
  return loadTaste();
}

const GENRE_NAMES: Record<number, string> = {
  28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy', 80: 'Crime',
  99: 'Documentary', 18: 'Drama', 10751: 'Family', 14: 'Fantasy', 36: 'History',
  27: 'Horror', 10402: 'Music', 9648: 'Mystery', 10749: 'Romance', 878: 'Sci-Fi',
  10770: 'TV Movie', 53: 'Thriller', 10752: 'War', 37: 'Western',
};

const LANG_NAMES: Record<string, string> = {
  en: 'English', hi: 'Hindi', ko: 'Korean', ta: 'Tamil', te: 'Telugu', es: 'Spanish', fr: 'French',
};

/** Generate human-readable taste profile from stored taste */
export function getTasteProfile(): { badges: string[]; summary: string } {
  const t = loadTaste();
  const badges: string[] = [];
  const lines: string[] = [];

  const genreEntries = Object.entries(t.genres).sort((a, b) => b[1] - a[1]);
  if (genreEntries.length > 0) {
    const top = genreEntries.slice(0, 3).map(([id]) => GENRE_NAMES[Number(id)] || `Genre ${id}`);
    badges.push(...top.map((g) => `Likes ${g}`));
    lines.push(`Prefers ${top.join(', ')}`);
  }

  const langEntries = Object.entries(t.languages).sort((a, b) => b[1] - a[1]);
  if (langEntries.length > 0) {
    const top = langEntries[0];
    const name = LANG_NAMES[top[0]] || top[0];
    badges.push(`Enjoys ${name} cinema`);
    lines.push(`Enjoys ${name} cinema`);
  }

  if (t.watchlistAdds > 0) {
    badges.push('Active watchlister');
  }

  const summary = lines.length > 0 ? lines.join('. ') : 'Start exploring movies to build your taste profile.';
  return { badges, summary };
}

const PERSONALITY_KEY = 'cinemood_personality_result';

export function savePersonalityResult(id: string) {
  try {
    localStorage.setItem(PERSONALITY_KEY, id);
  } catch {}
}

export function getPersonalityResult(): string | null {
  try {
    return localStorage.getItem(PERSONALITY_KEY);
  } catch {
    return null;
  }
}

/** Recently viewed = last movie clicks (unique by id, most recent first) */
export function getRecentlyViewedIds(): number[] {
  const t = loadTaste();
  const seen = new Set<number>();
  const ids: number[] = [];
  for (let i = t.clicks.length - 1; i >= 0 && ids.length < 12; i--) {
    const id = t.clicks[i].movieId;
    if (!seen.has(id)) {
      seen.add(id);
      ids.push(id);
    }
  }
  return ids;
}
