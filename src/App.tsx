import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import HomeSections from './components/HomeSections';
import HomeFeed from './components/HomeFeed';
import SearchSection from './components/SearchSection';
import MovieGrid from './components/MovieGrid';
import MovieDetail from './components/MovieDetail';
import FilterSection from './components/FilterSection';
import MovieCard from './components/MovieCard';
import TasteProfileCard from './components/TasteProfileCard';
import EmailCaptureModal from './components/EmailCaptureModal';
import { useAuth } from './contexts/AuthContext';
import { useAppView } from './contexts/AppViewContext';
import { useFavorites } from './hooks/useFavorites';
import { useWatchlist } from './hooks/useWatchlist';
import { trackSession, trackMovieClick, trackWatchlistAdd } from './lib/analytics';
import { TMDBMovie, TMDBMovieDetails, discoverMovies, searchMovies, getMovieDetails, getTrendingMovies, getTopRatedMovies } from './services/tmdb';

type View = 'home' | 'search' | 'favorites' | 'watchlist' | 'recent';

function AppContent() {
  const location = useLocation();
  const navigate = useNavigate();
  const { loading: authLoading } = useAuth();
  const { view } = useAppView() as { view: View; setView: (v: View) => void };
  const { favorites, addFavorite, removeFavorite, isFavorite } = useFavorites();
  const { watchlist, addToWatchlist, removeFromWatchlist, isInWatchlist } = useWatchlist();
  const [mood, setMood] = useState('');
  const [language, setLanguage] = useState('');
  const [genre, setGenre] = useState('');
  const [movies, setMovies] = useState<TMDBMovie[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<TMDBMovieDetails | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [trending, setTrending] = useState<TMDBMovie[]>([]);
  const [topRated, setTopRated] = useState<TMDBMovie[]>([]);

  // Track session on mount
  useEffect(() => {
    trackSession();
  }, []);

  // Load saved filters on first mount
  useEffect(() => {
    try {
      const savedMood = window.localStorage.getItem('cinemood_mood') || '';
      const savedLanguage = window.localStorage.getItem('cinemood_language') || '';
      const savedGenre = window.localStorage.getItem('cinemood_genre') || '';

      if (savedMood) setMood(savedMood);
      if (savedLanguage) setLanguage(savedLanguage);
      if (savedGenre) setGenre(savedGenre);
    } catch {
      // Ignore localStorage errors (e.g. private mode)
    }
  }, []);

  // Load global trending / top-rated once
  useEffect(() => {
    (async () => {
      const [t, top] = await Promise.all([getTrendingMovies(), getTopRatedMovies()]);
      setTrending(t.slice(0, 20));
      setTopRated(top.slice(0, 20));
    })();
  }, []);

  useEffect(() => {
    if (view === 'recent') {
      loadMovies(false, 1);
    }
  }, [mood, language, genre, view]);

  // Persist filters for future visits
  useEffect(() => {
    try {
      window.localStorage.setItem('cinemood_mood', mood);
      window.localStorage.setItem('cinemood_language', language);
      window.localStorage.setItem('cinemood_genre', genre);
    } catch {
      // Ignore localStorage errors
    }
  }, [mood, language, genre]);

  const loadMovies = async (append = false, targetPage = page) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const results = await discoverMovies(mood, language, genre, targetPage);
      setPage(targetPage);
      setMovies((prev) => (append ? [...prev, ...results] : results));
      if (!results || results.length === 0 && !append) {
        setErrorMsg('No movies found. Please try different filters or check your TMDB API key.');
      }
    } catch (error: any) {
      setErrorMsg('Failed to fetch movies. Please check your TMDB API key and network connection.');
      console.error('Error loading movies:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClearFilters = () => {
    setMood('');
    setLanguage('');
    setGenre('');
    setPage(1);
    setErrorMsg(null);

    if (view === 'home') {
      // Home only shows results when there are active filters
      setMovies([]);
    } else if (view === 'recent') {
      loadMovies(false, 1);
    }
  };

  const handleSearch = async (query: string) => {
    setLoading(true);
    try {
      const results = await searchMovies(query);
      setMovies(results);
    } catch (error) {
      console.error('Error searching movies:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMovieClick = async (movieId: number) => {
    try {
      const details = await getMovieDetails(movieId);
      trackMovieClick(details);
      setSelectedMovie(details);
    } catch (error) {
      console.error('Error loading movie details:', error);
    }
  };

  // Open movie from dashboard navigation state
  useEffect(() => {
    const state = location.state as { openMovieId?: number } | null;
    if (state?.openMovieId) {
      handleMovieClick(state.openMovieId);
      navigate(location.pathname || '/', { replace: true, state: {} });
    }
  }, [location.state]);

  const handleToggleFavorite = () => {
    if (!selectedMovie) return;
    if (isFavorite(selectedMovie.id)) {
      removeFavorite(selectedMovie.id);
    } else {
      addFavorite(selectedMovie);
    }
  };

  const handleToggleWatchlist = () => {
    if (!selectedMovie) return;
    if (isInWatchlist(selectedMovie.id)) {
      removeFromWatchlist(selectedMovie.id);
    } else {
      trackWatchlistAdd();
      addToWatchlist(selectedMovie);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-red-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950 text-gray-900 dark:text-gray-100">
      <main className="container mx-auto px-4 pt-24 pb-12">
        {view === 'home' && (
          <>
            <HomeFeed onMovieClick={handleMovieClick} />
            <section className="mt-8 max-w-2xl">
              <TasteProfileCard />
            </section>
          </>
        )}

        {view === 'search' && (
          <>
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-white mb-4">Search Movies</h1>
              <p className="text-gray-400">Find any movie you're looking for</p>
            </div>

            <SearchSection onSearch={handleSearch} />

            <MovieGrid
              movies={movies}
              onMovieClick={handleMovieClick}
              loading={loading}
              emptyMessage="Search for movies to see results"
            />
          </>
        )}

        {view === 'favorites' && (
          <>
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-white mb-4">Your Favorites</h1>
              <p className="text-gray-400">Movies you've marked as favorites</p>
            </div>

            <MovieGrid
              movies={favorites}
              onMovieClick={handleMovieClick}
              emptyMessage="No favorites yet. Start adding some!"
            />
          </>
        )}

        {view === 'watchlist' && (
          <>
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-white mb-4">Your Watchlist</h1>
              <p className="text-gray-400">Movies you want to watch later</p>
            </div>

            <MovieGrid
              movies={watchlist}
              onMovieClick={handleMovieClick}
              emptyMessage="No movies in your watchlist. Start adding some!"
            />
          </>
        )}

        {view === 'recent' && (
          <>
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-white mb-4">Recent Releases</h1>
              <p className="text-gray-400">
                Discover the latest movies with filters, then explore what&apos;s trending by
                language.
              </p>
            </div>

            <section className="grid gap-10 mb-12 lg:grid-cols-[280px,minmax(0,1fr)]">
              {/* Filters panel */}
              <aside className="bg-gray-900/70 border border-gray-800 rounded-2xl px-4 py-5 lg:px-5 lg:py-6 shadow-xl lg:sticky lg:top-28 h-fit">
                <FilterSection
                  mood={mood}
                  language={language}
                  genre={genre}
                  onMoodChange={setMood}
                  onLanguageChange={setLanguage}
                  onGenreChange={setGenre}
                  onClearFilters={handleClearFilters}
                />
              </aside>

              {/* Results */}
              <div>
                <p className="text-sm text-gray-400 mb-2">
                  Showing{' '}
                  <span className="font-medium text-gray-200">
                    {genre || 'All genres'}
                  </span>{' '}
                  •{' '}
                  <span className="font-medium text-gray-200">
                    {language || 'All languages'}
                  </span>{' '}
                  •{' '}
                  <span className="font-medium text-gray-200">
                    {mood || 'Any mood'}
                  </span>{' '}
                  ({movies.length} movies)
                </p>
                {errorMsg && (
                  <div className="mb-4 rounded-lg border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-200">
                    {errorMsg}
                  </div>
                )}

                <MovieGrid
                  movies={movies}
                  onMovieClick={handleMovieClick}
                  loading={loading}
                  emptyMessage={
                    mood || language || genre
                      ? 'Adjust the filters on the left if you are not seeing many results.'
                      : 'Pick a mood, language or genre on the left to start getting recommendations.'
                  }
                />

                {movies.length > 0 && !loading && (
                  <div className="mt-6 flex justify-center">
                    <button
                      type="button"
                      onClick={() => loadMovies(true, page + 1)}
                      className="px-6 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-sm font-medium text-gray-100 transition-colors"
                    >
                      Load more
                    </button>
                  </div>
                )}
              </div>
            </section>

            <section className="mt-4">
              <h2 className="text-2xl font-bold text-gray-100 mb-2">
                Latest releases by language
              </h2>
              <p className="text-gray-400 text-sm mb-6">
                Browse what&apos;s new in popular languages and quickly jump into any title.
              </p>
              <HomeSections onMovieClick={handleMovieClick} />
            </section>

            {trending.length > 0 && (
              <section className="mt-8">
                <h2 className="text-xl font-semibold text-gray-100 mb-3">
                  Trending Now
                </h2>
                <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
                  {trending.slice(0, 15).map((movie) => (
                    <div
                      key={movie.id}
                      className="min-w-[150px] max-w-[150px] bg-white/80 dark:bg-gray-900/80 rounded-xl shadow-lg hover:scale-105 transition-transform cursor-pointer border border-gray-200 dark:border-gray-800"
                    >
                      <MovieCard movie={movie} onClick={() => handleMovieClick(movie.id)} />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {topRated.length > 0 && (
              <section className="mt-6">
                <h2 className="text-xl font-semibold text-gray-100 mb-3">
                  Top Rated by Fans
                </h2>
                <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
                  {topRated.slice(0, 15).map((movie) => (
                    <div
                      key={movie.id}
                      className="min-w-[150px] max-w-[150px] bg-white/80 dark:bg-gray-900/80 rounded-xl shadow-lg hover:scale-105 transition-transform cursor-pointer border border-gray-200 dark:border-gray-800"
                    >
                      <MovieCard movie={movie} onClick={() => handleMovieClick(movie.id)} />
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>

      {selectedMovie && (
        <MovieDetail
          movie={selectedMovie}
          onClose={() => setSelectedMovie(null)}
          onMovieClick={handleMovieClick}
          onAddToFavorites={handleToggleFavorite}
          onAddToWatchlist={handleToggleWatchlist}
          isFavorite={isFavorite(selectedMovie.id)}
          isInWatchlist={isInWatchlist(selectedMovie.id)}
        />
      )}
      <EmailCaptureModal />
    </div>
  );
}

function App() {
  return <AppContent />;
}

export default App;
