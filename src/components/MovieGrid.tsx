import MovieCard from './MovieCard';
import { TMDBMovie } from '../services/tmdb';
import type { MovieData } from '../lib/database.types';

interface MovieGridProps {
  movies: TMDBMovie[] | MovieData[];
  onMovieClick: (movieId: number) => void;
  loading?: boolean;
  emptyMessage?: string;
}

export default function MovieGrid({
  movies,
  onMovieClick,
  loading = false,
  emptyMessage = 'No movies found'
}: MovieGridProps) {

  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
        {Array.from({ length: 10 }).map((_, idx) => (
          <div
            // eslint-disable-next-line react/no-array-index-key
            key={idx}
            className="rounded-xl bg-gray-900/60 border border-gray-800 overflow-hidden animate-pulse"
            style={{ minHeight: 320 }}
          >
            <div className="h-[220px] bg-gray-800" />
            <div className="p-3 space-y-2">
              <div className="h-4 bg-gray-800 rounded w-3/4" />
              <div className="h-3 bg-gray-800 rounded w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (movies.length === 0) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <p className="text-gray-400 dark:text-gray-500 text-xl animate-fadeIn">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
      {movies.map((movie) => (
        <div
          key={movie.id}
          className="rounded-xl shadow-lg bg-white/70 dark:bg-gray-900/70 backdrop-blur-md border border-gray-200 dark:border-gray-800 hover:scale-105 hover:shadow-2xl transition-all duration-200 cursor-pointer animate-fadeIn"
          style={{ minHeight: 320 }}
          onClick={() => onMovieClick(movie.id)}
        >
          <MovieCard movie={movie as TMDBMovie} onClick={() => onMovieClick(movie.id)} />
        </div>
      ))}
    </div>
  );
}
