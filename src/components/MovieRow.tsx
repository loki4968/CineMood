import { useEffect, useState } from 'react';
import MovieCard from './MovieCard';
import { TMDBMovie } from '../services/tmdb';

interface MovieRowProps {
  title: string;
  subtitle?: string;
  /** Either pass movies directly or a fetch function that returns movies. */
  movies?: TMDBMovie[];
  fetchMovies?: () => Promise<TMDBMovie[]>;
  onMovieClick: (movieId: number) => void;
  cardWidth?: 'default' | 'narrow';
}

const CARD_WIDTH = { default: 180, narrow: 150 };

export default function MovieRow({
  title,
  subtitle,
  movies: propsMovies,
  fetchMovies,
  onMovieClick,
  cardWidth = 'default',
}: MovieRowProps) {
  const [movies, setMovies] = useState<TMDBMovie[]>(propsMovies ?? []);
  const [loading, setLoading] = useState(!!fetchMovies);

  useEffect(() => {
    if (propsMovies !== undefined) {
      setMovies(propsMovies);
      return;
    }
    if (!fetchMovies) return;
    let cancelled = false;
    setLoading(true);
    fetchMovies()
      .then((list) => {
        if (!cancelled) setMovies(list);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [fetchMovies, propsMovies]);

  const w = CARD_WIDTH[cardWidth];

  if (loading) {
    return (
      <section className="mb-10">
        <h2 className="text-xl font-bold text-gray-100 mb-1">{title}</h2>
        {subtitle && <p className="text-gray-400 text-sm mb-4">{subtitle}</p>}
        <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="flex-shrink-0 rounded-xl bg-gray-800/60 animate-pulse"
              style={{ width: w, height: 320 }}
            />
          ))}
        </div>
      </section>
    );
  }

  if (movies.length === 0) return null;

  return (
    <section className="mb-10">
      <h2 className="text-xl font-bold text-gray-100 mb-1">{title}</h2>
      {subtitle && <p className="text-gray-400 text-sm mb-4">{subtitle}</p>}
      <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
        {movies.map((movie) => (
          <div
            key={movie.id}
            className="flex-shrink-0 bg-white/80 dark:bg-gray-900/80 rounded-xl shadow-lg hover:scale-105 transition-transform cursor-pointer border border-gray-200 dark:border-gray-800"
            style={{ minWidth: w, maxWidth: w }}
          >
            <MovieCard movie={movie} onClick={() => onMovieClick(movie.id)} variant="compact" />
          </div>
        ))}
      </div>
    </section>
  );
}
