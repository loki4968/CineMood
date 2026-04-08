import { useEffect, useState, lazy, Suspense } from 'react';
import { X, Star, Heart, List, ExternalLink, FileText, Users, MessageCircle, Flame } from 'lucide-react';
import { TMDBMovieDetails, TMDBMovie, getImageUrl, getYouTubeTrailerUrl, getSimilarMovies, formatVoteAverage } from '../services/tmdb';
import { OMDBRatings, getOMDBRatings } from '../services/omdb';
import { useAuth } from '../contexts/AuthContext';
import WhereToWatch from './WhereToWatch';

const MoviePulse = lazy(() => import('./MoviePulse'));

interface MovieDetailProps {
  movie: TMDBMovieDetails;
  onClose: () => void;
  onMovieClick?: (movieId: number) => void;
  onAddToFavorites: () => void;
  onAddToWatchlist: () => void;
  isFavorite: boolean;
  isInWatchlist: boolean;
}

export default function MovieDetail({
  movie,
  onClose,
  onMovieClick,
  onAddToFavorites,
  onAddToWatchlist,
  isFavorite,
  isInWatchlist
}: MovieDetailProps) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'cast' | 'reviews' | 'pulse'>('overview');
  const [omdbRatings, setOmdbRatings] = useState<OMDBRatings | null>(null);
  const [similar, setSimilar] = useState<TMDBMovie[]>([]);
  const trailerUrl = getYouTubeTrailerUrl(movie);

  const tabs = [
    { id: 'overview' as const, label: 'Overview', icon: FileText },
    { id: 'cast' as const, label: 'Cast', icon: Users },
    { id: 'reviews' as const, label: 'Reviews', icon: MessageCircle },
    { id: 'pulse' as const, label: 'Movie Pulse', icon: Flame },
  ];

  useEffect(() => {
    getOMDBRatings(movie.title, movie.release_date).then(setOmdbRatings);
    getSimilarMovies(movie.id).then(setSimilar);
  }, [movie.id, movie.title, movie.release_date]);

  const handleGoogleSearch = () => {
    const searchQuery = `${movie.title} ${movie.release_date?.split('-')[0]} movie reviews`;
    window.open(`https://www.google.com/search?q=${encodeURIComponent(searchQuery)}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-90 backdrop-blur-sm">
      <div className="min-h-screen px-4 py-8">
        <div className="relative max-w-6xl mx-auto bg-gray-900 rounded-lg shadow-2xl overflow-hidden">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 bg-black bg-opacity-50 hover:bg-opacity-70 p-2 rounded-full transition-all"
          >
            <X size={24} className="text-white" />
          </button>

          {movie.backdrop_path && (
            <div
              className="relative h-[320px] bg-cover bg-center"
              style={{
                backgroundImage: `url(${getImageUrl(movie.backdrop_path, 'original')})`
              }}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/70 to-transparent" />
            </div>
          )}

          <div className="relative -mt-32 px-4 md:px-8 pb-10 text-white">
            <div className="space-y-10">
              {/* Hero text: title, ratings, actions, genres, overview */}
              <section>
                <h1 className="text-4xl font-bold mb-4">{movie.title}</h1>

                <div className="flex flex-wrap items-center gap-4 mb-6">
                  <div className="flex items-center gap-2 bg-yellow-600 px-3 py-1 rounded">
                    <Star size={20} fill="currentColor" />
                    <span className="font-semibold">{formatVoteAverage(movie.vote_average)}</span>
                  </div>

                  {omdbRatings && omdbRatings.imdbRating !== 'N/A' && (
                    <div className="bg-gray-800 px-3 py-1 rounded">
                      <span className="text-yellow-400 font-semibold">IMDb:</span>{' '}
                      {omdbRatings.imdbRating}
                    </div>
                  )}

                  {omdbRatings && omdbRatings.rottenTomatoes !== 'N/A' && (
                    <div className="bg-gray-800 px-3 py-1 rounded">
                      <span className="text-red-400 font-semibold">RT:</span>{' '}
                      {omdbRatings.rottenTomatoes}
                    </div>
                  )}

                  <div className="bg-gray-800 px-3 py-1 rounded">
                    {movie.release_date?.split('-')[0] || 'N/A'}
                  </div>

                  {movie.runtime && (
                    <div className="bg-gray-800 px-3 py-1 rounded">
                      {Math.floor(movie.runtime / 60)}h {movie.runtime % 60}m
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-3 mb-6">
                  {user && (
                    <>
                      <button
                        onClick={onAddToFavorites}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                          isFavorite
                            ? 'bg-red-600 hover:bg-red-700'
                            : 'bg-gray-800 hover:bg-gray-700'
                        }`}
                      >
                        <Heart size={20} fill={isFavorite ? 'currentColor' : 'none'} />
                        {isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
                      </button>

                      <button
                        onClick={onAddToWatchlist}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                          isInWatchlist
                            ? 'bg-blue-600 hover:bg-blue-700'
                            : 'bg-gray-800 hover:bg-gray-700'
                        }`}
                      >
                        <List size={20} />
                        {isInWatchlist ? 'Remove from Watchlist' : 'Add to Watchlist'}
                      </button>
                    </>
                  )}

                  <button
                    onClick={handleGoogleSearch}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
                  >
                    <ExternalLink size={20} />
                    Reviews
                  </button>
                </div>

                <div className="mb-6">
                  <h2 className="text-xl font-semibold mb-2">Genres</h2>
                  <div className="flex flex-wrap gap-2">
                    {movie.genres?.map((genre) => (
                      <span
                        key={genre.id}
                        className="bg-red-600 px-3 py-1 rounded-full text-sm"
                      >
                        {genre.name}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Tabs */}
                <div className="border-b border-gray-700 mb-6">
                  <div className="flex gap-1 overflow-x-auto scrollbar-hide">
                    {tabs.map(({ id, label, icon: Icon }) => (
                      <button
                        key={id}
                        onClick={() => setActiveTab(id)}
                        className={`flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors border-b-2 -mb-px ${
                          activeTab === id
                            ? 'border-red-500 text-red-500'
                            : 'border-transparent text-gray-400 hover:text-gray-200'
                        }`}
                      >
                        <Icon size={18} />
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tab content */}
                {activeTab === 'overview' && (
                  <>
                    <div className="mb-6">
                      <h2 className="text-xl font-semibold mb-2">Overview</h2>
                      <p className="text-gray-300 leading-relaxed">{movie.overview}</p>
                    </div>
                    <WhereToWatch movieId={movie.id} title={movie.title} year={movie.release_date?.split('-')[0]} />
                    <section className="flex flex-col items-center">
                      {trailerUrl && (
                        <div className="w-full max-w-5xl mx-auto rounded-2xl overflow-hidden shadow-2xl border border-gray-800 bg-black mb-6">
                          <div className="relative w-full" style={{ paddingTop: '56.25%' }}>
                            <iframe
                              src={trailerUrl}
                              title="Movie Trailer"
                              className="absolute inset-0 w-full h-full"
                              allowFullScreen
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            />
                          </div>
                        </div>
                      )}
                      {similar.length > 0 && (
                        <div className="w-full">
                          <h2 className="text-xl font-semibold mb-3">Similar Movies</h2>
                          <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
                            {similar.slice(0, 12).map((sm) => (
                              <button
                                key={sm.id}
                                type="button"
                                onClick={() => onMovieClick?.(sm.id)}
                                className="min-w-[140px] max-w-[140px] bg-gray-900 rounded-lg shadow hover:scale-105 transition-transform text-left cursor-pointer border border-transparent hover:border-red-500/30"
                              >
                                <img
                                  src={getImageUrl(sm.poster_path)}
                                  alt={sm.title}
                                  className="w-full h-44 object-cover rounded-t-lg"
                                />
                                <div className="p-2">
                                  <p className="text-xs text-gray-200 line-clamp-2">{sm.title}</p>
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </section>
                  </>
                )}

                {activeTab === 'cast' && (
                  <section className="flex flex-col md:flex-row gap-8 items-start">
                    <div className="w-full md:w-1/3">
                      <div className="rounded-2xl bg-gray-900 shadow-2xl border border-gray-800 p-3">
                        <img
                          src={getImageUrl(movie.poster_path)}
                          alt={movie.title}
                          className="w-full h-[420px] object-cover rounded-xl"
                        />
                      </div>
                    </div>
                    {movie.credits?.cast && movie.credits.cast.length > 0 ? (
                      <div className="flex-1">
                        <h2 className="text-xl font-semibold mb-3">Cast</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                          {movie.credits.cast.slice(0, 12).map((actor) => (
                            <div
                              key={actor.id}
                              className="flex items-center gap-3 rounded-xl bg-gray-900 border border-gray-800 px-3 py-2"
                            >
                              <div className="w-14 h-14 rounded-full overflow-hidden bg-gray-800 flex-shrink-0">
                                {actor.profile_path ? (
                                  <img
                                    src={getImageUrl(actor.profile_path, 'w500')}
                                    alt={actor.name}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center">
                                    <span className="text-gray-500 text-[10px]">No Image</span>
                                  </div>
                                )}
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-gray-100 truncate">
                                  {actor.name}
                                </p>
                                <p className="text-xs text-gray-400 truncate">
                                  {actor.character || 'Cast'}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <p className="text-gray-500">No cast information available.</p>
                    )}
                  </section>
                )}

                {activeTab === 'reviews' && (
                  <section className="rounded-2xl bg-gray-800/50 border border-gray-700 p-6 max-w-2xl">
                    <h2 className="text-xl font-semibold mb-2">Reviews</h2>
                    <p className="text-gray-400 mb-4">
                      See what critics and audiences are saying. Open the Movie Pulse tab for
                      YouTube reviews and social buzz, or search the web.
                    </p>
                    <button
                      onClick={handleGoogleSearch}
                      className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
                    >
                      <ExternalLink size={20} />
                      Search reviews on Google
                    </button>
                  </section>
                )}

                {activeTab === 'pulse' && (
                  <Suspense
                    fallback={
                      <div className="flex items-center justify-center py-16">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500" />
                      </div>
                    }
                  >
                    <MoviePulse movie={movie} />
                  </Suspense>
                )}
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
