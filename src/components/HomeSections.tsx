import { useEffect, useState } from 'react';
import { discoverMovies, TMDBMovie } from '../services/tmdb';
import MovieCard from './MovieCard';

const LANGUAGES = [
  { label: 'English', code: 'English' },
  { label: 'Hindi', code: 'Hindi' },
  { label: 'Telugu', code: 'Telugu' },
  { label: 'Tamil', code: 'Tamil' },
];


function Section({ label, language, onMovieClick }: { label: string; language: string; onMovieClick: (id: number) => void }) {
  const [movies, setMovies] = useState<TMDBMovie[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchMovies() {
      setLoading(true);
      const results = await discoverMovies(undefined, language, undefined);
      setMovies(results.slice(0, 12));
      setLoading(false);
    }
    fetchMovies();
  }, [label, language]);

  return (
    <div className="mb-10">
      <h2 className="text-2xl font-bold mb-4 text-red-500 dark:text-red-400">Latest {label} Movies</h2>
      {loading ? (
        <div className="flex justify-center items-center h-40">
          <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-b-4 border-red-600"></div>
        </div>
      ) : movies.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-gray-500 italic px-1">
          We couldn&apos;t load the latest {label.toLowerCase()} titles right now. Try again in a
          moment.
        </p>
      ) : (
        <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
          {movies.map((movie) => (
            <div
              key={movie.id}
              className="min-w-[180px] max-w-[180px] bg-white/80 dark:bg-gray-900/80 rounded-xl shadow-lg hover:scale-105 transition-transform cursor-pointer border border-gray-200 dark:border-gray-800"
            >
              <MovieCard movie={movie} onClick={() => onMovieClick(movie.id)} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface HomeSectionsProps {
  onMovieClick: (id: number) => void;
}

export default function HomeSections({ onMovieClick }: HomeSectionsProps) {
  return (
    <div className="mt-10">
      {LANGUAGES.map((lang) => (
        <Section key={lang.code} label={lang.label} language={lang.code} onMovieClick={onMovieClick} />
      ))}
    </div>
  );
}
