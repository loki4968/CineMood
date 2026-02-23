// Call TMDB directly from the browser using the API key in Vite env.
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

const TMDB_API_KEY = import.meta.env.VITE_TMDB_API_KEY as string | undefined;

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
    const response = await fetch(`${TMDB_BASE_URL}/discover/movie?${params}`);
    if (!response.ok) {
      throw new Error(`TMDB API error: ${response.status}`);
    }
    const data = await response.json();
    return data.results || [];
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
    const response = await fetch(`${TMDB_BASE_URL}/search/movie?${params}`);
    if (!response.ok) {
      throw new Error(`TMDB API error: ${response.status}`);
    }
    const data = await response.json();
    return data.results || [];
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
    const response = await fetch(`${TMDB_BASE_URL}/movie/${movieId}?${params}`);
    if (!response.ok) {
      throw new Error(`TMDB API error: ${response.status}`);
    }
    return await response.json();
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
    const response = await fetch(`${TMDB_BASE_URL}/movie/${movieId}/similar?${params}`);
    if (!response.ok) {
      throw new Error(`TMDB API error: ${response.status}`);
    }
    const data = await response.json();
    return data.results || [];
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
    const response = await fetch(
      `${TMDB_BASE_URL}/trending/movie/week?api_key=${TMDB_API_KEY}`
    );
    if (!response.ok) {
      throw new Error(`TMDB API error: ${response.status}`);
    }
    const data = await response.json();
    return data.results || [];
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
    const response = await fetch(`${TMDB_BASE_URL}/discover/movie?${params}`);
    if (!response.ok) {
      throw new Error(`TMDB API error: ${response.status}`);
    }
    const data = await response.json();
    return data.results || [];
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
    const response = await fetch(`${TMDB_BASE_URL}/movie/now_playing?${params}`);
    if (!response.ok) throw new Error(`TMDB API error: ${response.status}`);
    const data = await response.json();
    return data.results || [];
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
    const response = await fetch(`${TMDB_BASE_URL}/movie/upcoming?${params}`);
    if (!response.ok) throw new Error(`TMDB API error: ${response.status}`);
    const data = await response.json();
    return data.results || [];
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
    const response = await fetch(`${TMDB_BASE_URL}/discover/movie?${params}`);
    if (!response.ok) throw new Error(`TMDB API error: ${response.status}`);
    const data = await response.json();
    return data.results || [];
  } catch (error) {
    console.error('Error fetching by genre:', error);
    return [];
  }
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
    const res = await fetch(
      `${TMDB_BASE_URL}/movie/${movieId}/watch/providers?api_key=${TMDB_API_KEY}`
    );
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
