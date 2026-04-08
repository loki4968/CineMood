// Use Vercel serverless proxy when VITE_USE_TMDB_PROXY=true (recommended for production).
// Proxy avoids ERR_CONNECTION_TIMED_OUT and keeps the API key server-side.
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

const TMDB_API_KEY = import.meta.env.VITE_TMDB_API_KEY as string | undefined;
// Only use proxy in production (Vercel). In dev, call TMDB directly to avoid proxy timeouts.
const USE_TMDB_PROXY = import.meta.env.PROD && import.meta.env.VITE_USE_TMDB_PROXY === 'true';

const FETCH_TIMEOUT_MS = 12000;

/** Fetch with timeout so we don't hang forever when TMDB is unreachable. */
async function fetchWithTimeout(url: string): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(id);
    return res;
  } catch (e) {
    clearTimeout(id);
    throw e;
  }
}

/** Build TMDB request URL: proxy (path as query) or direct. Proxy does not include api_key. */
function tmdbUrl(path: string, params: URLSearchParams): string {
  if (USE_TMDB_PROXY) {
    const p = new URLSearchParams(params);
    p.delete('api_key');
    return `/api/tmdb?path=${encodeURIComponent(path)}&${p.toString()}`;
  }
  return `${TMDB_BASE_URL}/${path}?${params.toString()}`;
}

export interface TMDBMovie {
  id: number;
  title: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  release_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
  original_language: string;
}

export interface TMDBMovieDetails extends TMDBMovie {
  runtime: number;
  genres: { id: number; name: string }[];
  credits: {
    cast: Array<{
      id: number;
      name: string;
      character: string;
      profile_path: string | null;
    }>;
  };
  videos: {
    results: Array<{
      key: string;
      site: string;
      type: string;
      name: string;
    }>;
  };
}

const languageMap: Record<string, string> = {
  English: 'en',
  Hindi: 'hi',
  Telugu: 'te',
  Tamil: 'ta',
  Korean: 'ko',
};

const genreMap: Record<string, number> = {
  'action': 28,
  'comedy': 35,
  'horror': 27,
  'romance': 10749,
  'sci-fi': 878,
  'thriller': 53
};

/** Genre id → name for feed section labels (TMDB free; no extra API call). */
export const GENRES = [
  { id: 28, name: 'Action' },
  { id: 35, name: 'Comedy' },
  { id: 27, name: 'Horror' },
  { id: 10749, name: 'Romance' },
  { id: 878, name: 'Sci-Fi' },
  { id: 53, name: 'Thriller' },
] as const;

export async function discoverMovies(
  mood?: string,
  language?: string,
  genre?: string,
  page: number = 1
): Promise<TMDBMovie[]> {
  if (!TMDB_API_KEY) {
    console.error('Missing TMDB API key. Set VITE_TMDB_API_KEY in your environment.');
    return [];
  }

  const params = new URLSearchParams({
    sort_by: 'popularity.desc',
    'vote_count.gte': '100',
    page: String(page),
    api_key: TMDB_API_KEY,
  });

  if (language) {
    // Support both full language names ("English") and ISO codes ("en")
    const normalized = language.toLowerCase();
    const code =
      normalized.length <= 3
        ? normalized
        : languageMap[language] || languageMap[language as keyof typeof languageMap];

    if (code) {
      params.append('with_original_language', code);
    }
  }

  if (genre && genreMap[genre]) {
    params.append('with_genres', genreMap[genre].toString());
  }

  if (mood) {
    const moodGenreId = genreMap[mood.toLowerCase()];
    if (moodGenreId) {
      const currentGenres = params.get('with_genres');
      if (currentGenres) {
        params.set('with_genres', `${currentGenres},${moodGenreId}`);
      } else {
        params.append('with_genres', moodGenreId.toString());
      }
    }
  }

  try {
    const response = await fetchWithTimeout(tmdbUrl('discover/movie', params));
    if (!response.ok) {
      throw new Error(`TMDB API error: ${response.status}`);
    }
    const data = await response.json();
    return (data.results || []).map(normalizeTMDBMovie);
  } catch (error) {
    console.error('Error fetching movies:', error);
    return [];
  }
}

export async function searchMovies(query: string): Promise<TMDBMovie[]> {
  if (!TMDB_API_KEY) {
    console.error('Missing TMDB API key. Set VITE_TMDB_API_KEY in your environment.');
    return [];
  }

  const params = new URLSearchParams({
    query: query,
    include_adult: 'false',
    api_key: TMDB_API_KEY,
  });

  try {
    const response = await fetchWithTimeout(tmdbUrl('search/movie', params));
    if (!response.ok) {
      throw new Error(`TMDB API error: ${response.status}`);
    }
    const data = await response.json();
    return (data.results || []).map(normalizeTMDBMovie);
  } catch (error) {
    console.error('Error searching movies:', error);
    return [];
  }
}

export async function getMovieDetails(movieId: number): Promise<TMDBMovieDetails> {
  if (!TMDB_API_KEY) {
    throw new Error('Missing TMDB API key. Set VITE_TMDB_API_KEY in your environment.');
  }

  const params = new URLSearchParams({
    append_to_response: 'credits,videos',
    api_key: TMDB_API_KEY,
  });

  try {
    const response = await fetchWithTimeout(tmdbUrl(`movie/${movieId}`, params));
    if (!response.ok) {
      throw new Error(`TMDB API error: ${response.status}`);
    }
    const json = await response.json();
    return normalizeTMDBMovieDetails(json);
  } catch (error) {
    console.error('Error fetching movie details:', error);
    throw error;
  }
}

export async function getSimilarMovies(movieId: number): Promise<TMDBMovie[]> {
  if (!TMDB_API_KEY) {
    console.error('Missing TMDB API key. Set VITE_TMDB_API_KEY in your environment.');
    return [];
  }

  const params = new URLSearchParams({
    api_key: TMDB_API_KEY,
  });

  try {
    const response = await fetchWithTimeout(tmdbUrl(`movie/${movieId}/similar`, params));
    if (!response.ok) {
      throw new Error(`TMDB API error: ${response.status}`);
    }
    const data = await response.json();
    return (data.results || []).map(normalizeTMDBMovie);
  } catch (error) {
    console.error('Error fetching similar movies:', error);
    return [];
  }
}

export async function getTrendingMovies(): Promise<TMDBMovie[]> {
  if (!TMDB_API_KEY) {
    console.error('Missing TMDB API key. Set VITE_TMDB_API_KEY in your environment.');
    return [];
  }

  try {
    const params = new URLSearchParams({ api_key: TMDB_API_KEY! });
    const response = await fetchWithTimeout(tmdbUrl('trending/movie/week', params));
    if (!response.ok) {
      throw new Error(`TMDB API error: ${response.status}`);
    }
    const data = await response.json();
    return (data.results || []).map(normalizeTMDBMovie);
  } catch (error) {
    console.error('Error fetching trending movies:', error);
    return [];
  }
}

export async function getTopRatedMovies(): Promise<TMDBMovie[]> {
  if (!TMDB_API_KEY) {
    console.error('Missing TMDB API key. Set VITE_TMDB_API_KEY in your environment.');
    return [];
  }

  const params = new URLSearchParams({
    sort_by: 'vote_average.desc',
    'vote_count.gte': '500',
    api_key: TMDB_API_KEY,
  });

  try {
    const response = await fetchWithTimeout(tmdbUrl('discover/movie', params));
    if (!response.ok) {
      throw new Error(`TMDB API error: ${response.status}`);
    }
    const data = await response.json();
    return (data.results || []).map(normalizeTMDBMovie);
  } catch (error) {
    console.error('Error fetching top rated movies:', error);
    return [];
  }
}

/** Now playing in theaters (free TMDB endpoint). */
export async function getNowPlayingMovies(page: number = 1): Promise<TMDBMovie[]> {
  if (!TMDB_API_KEY) {
    console.error('Missing TMDB API key. Set VITE_TMDB_API_KEY in your environment.');
    return [];
  }
  const params = new URLSearchParams({ page: String(page), api_key: TMDB_API_KEY });
  try {
    const response = await fetchWithTimeout(tmdbUrl('movie/now_playing', params));
    if (!response.ok) throw new Error(`TMDB API error: ${response.status}`);
    const data = await response.json();
    return (data.results || []).map(normalizeTMDBMovie);
  } catch (error) {
    console.error('Error fetching now playing:', error);
    return [];
  }
}

/** Upcoming releases (free TMDB endpoint). */
export async function getUpcomingMovies(page: number = 1): Promise<TMDBMovie[]> {
  if (!TMDB_API_KEY) {
    console.error('Missing TMDB API key. Set VITE_TMDB_API_KEY in your environment.');
    return [];
  }
  const params = new URLSearchParams({ page: String(page), api_key: TMDB_API_KEY });
  try {
    const response = await fetchWithTimeout(tmdbUrl('movie/upcoming', params));
    if (!response.ok) throw new Error(`TMDB API error: ${response.status}`);
    const data = await response.json();
    return (data.results || []).map(normalizeTMDBMovie);
  } catch (error) {
    console.error('Error fetching upcoming:', error);
    return [];
  }
}

/** Discover movies by genre only (free; for feed sections). */
export async function getMoviesByGenre(genreId: number, page: number = 1): Promise<TMDBMovie[]> {
  if (!TMDB_API_KEY) return [];
  const params = new URLSearchParams({
    with_genres: String(genreId),
    sort_by: 'popularity.desc',
    page: String(page),
    api_key: TMDB_API_KEY,
  });
  try {
    const response = await fetchWithTimeout(tmdbUrl('discover/movie', params));
    if (!response.ok) throw new Error(`TMDB API error: ${response.status}`);
    const data = await response.json();
    return (data.results || []).map(normalizeTMDBMovie);
  } catch (error) {
    console.error('Error fetching by genre:', error);
    return [];
  }
}

function normalizeVoteAverage(v: unknown): number {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function normalizeTMDBMovie(m: any): TMDBMovie {
  return {
    id: Number(m?.id ?? 0),
    title: String(m?.title ?? ''),
    poster_path: m?.poster_path ?? null,
    backdrop_path: m?.backdrop_path ?? null,
    overview: String(m?.overview ?? ''),
    release_date: String(m?.release_date ?? ''),
    vote_average: normalizeVoteAverage(m?.vote_average),
    vote_count: Number.isFinite(Number(m?.vote_count)) ? Number(m.vote_count) : 0,
    genre_ids: Array.isArray(m?.genre_ids)
      ? m.genre_ids.map((x: any) => Number(x)).filter((n: number) => Number.isFinite(n))
      : [],
    original_language: String(m?.original_language ?? ''),
  };
}

function normalizeTMDBMovieDetails(d: any): TMDBMovieDetails {
  const base = normalizeTMDBMovie(d);
  return {
    ...base,
    runtime: Number.isFinite(Number(d?.runtime)) ? Number(d.runtime) : 0,
    genres: Array.isArray(d?.genres)
      ? d.genres
          .map((g: any) => ({
            id: Number(g?.id ?? 0),
            name: String(g?.name ?? ''),
          }))
          .filter((g: any) => Number.isFinite(g.id))
      : [],
    credits: {
      cast: Array.isArray(d?.credits?.cast)
        ? d.credits.cast.map((c: any) => ({
            id: Number(c?.id ?? 0),
            name: String(c?.name ?? ''),
            character: String(c?.character ?? ''),
            profile_path: c?.profile_path ?? null,
          }))
        : [],
    },
    videos: {
      results: Array.isArray(d?.videos?.results)
        ? d.videos.results.map((v: any) => ({
            key: String(v?.key ?? ''),
            site: String(v?.site ?? ''),
            type: String(v?.type ?? ''),
            name: String(v?.name ?? ''),
          }))
        : [],
    },
  };
}

/** Safe display for TMDB vote_average (may be missing on partial/bad responses). */
export function formatVoteAverage(vote: number | undefined | null): string {
  if (vote == null || Number.isNaN(Number(vote))) return '—';
  return Number(vote).toFixed(1);
}

export function getImageUrl(path: string | null, size: 'w500' | 'original' = 'w500'): string {
  if (!path) return 'https://via.placeholder.com/500x750?text=No+Image';
  return `${TMDB_IMAGE_BASE_URL}/${size}${path}`;
}

export function getYouTubeTrailerUrl(movie: TMDBMovieDetails): string | null {
  const trailer = movie.videos?.results.find(
    video => video.site === 'YouTube' && video.type === 'Trailer'
  );
  return trailer ? `https://www.youtube.com/embed/${trailer.key}` : null;
}

/** Watch provider from TMDB */
export interface WatchProvider {
  provider_id: number;
  provider_name: string;
  logo_path: string | null;
}

export interface WatchProvidersResult {
  link: string | null;
  flatrate: WatchProvider[];
  rent: WatchProvider[];
  buy: WatchProvider[];
}

const watchProvidersCache = new Map<string, WatchProvidersResult | null>();

/** Fetch watch providers for a movie. Region defaults to IN (India). Cached per movie. */
export async function getWatchProviders(
  movieId: number,
  region: string = 'IN'
): Promise<WatchProvidersResult | null> {
  const cacheKey = `${movieId}-${region}`;
  const cached = watchProvidersCache.get(cacheKey);
  if (cached !== undefined) return cached;

  if (!TMDB_API_KEY) return null;
  try {
    const params = new URLSearchParams({ api_key: TMDB_API_KEY });
    const res = await fetchWithTimeout(tmdbUrl(`movie/${movieId}/watch/providers`, params));
    if (!res.ok) return null;
    const data = await res.json();
    const country = data.results?.[region] || data.results?.['IN'];
    if (!country) {
      watchProvidersCache.set(cacheKey, null);
      return null;
    }
    const result: WatchProvidersResult = {
      link: country.link || null,
      flatrate: (country.flatrate || []).map((p: { provider_id: number; provider_name: string; logo_path: string | null }) => ({
        provider_id: p.provider_id,
        provider_name: p.provider_name,
        logo_path: p.logo_path,
      })),
      rent: (country.rent || []).map((p: { provider_id: number; provider_name: string; logo_path: string | null }) => ({
        provider_id: p.provider_id,
        provider_name: p.provider_name,
        logo_path: p.logo_path,
      })),
      buy: (country.buy || []).map((p: { provider_id: number; provider_name: string; logo_path: string | null }) => ({
        provider_id: p.provider_id,
        provider_name: p.provider_name,
        logo_path: p.logo_path,
      })),
    };
    watchProvidersCache.set(cacheKey, result);
    return result;
  } catch {
    watchProvidersCache.set(cacheKey, null);
    return null;
  }
}

export function getProviderLogoUrl(logoPath: string | null): string {
  if (!logoPath) return 'https://via.placeholder.com/48?text=OTT';
  return `${TMDB_IMAGE_BASE_URL}/original${logoPath}`;
}
