import { useState, useCallback } from 'react';
import { getMoodMovieSuggestions } from '../services/gemini';
import { searchMovies, getImageUrl, formatVoteAverage, type TMDBMovie } from '../services/tmdb';
import { Loader2, Sparkles } from 'lucide-react';

interface MoodSuggestion {
  title: string;
  year?: string;
  reason: string;
}

interface MoodMovieResult {
  movie: TMDBMovie | null;
  suggestion: MoodSuggestion;
}

interface MoodInputHeroProps {
  onMovieClick: (movieId: number) => void;
}

async function findMovie(suggestion: MoodSuggestion): Promise<TMDBMovie | null> {
  const query = suggestion.year ? `${suggestion.title} ${suggestion.year}` : suggestion.title;
  const results = await searchMovies(query);
  if (results.length === 0) return null;
  return results[0];
}

export default function MoodInputHero({ onMovieClick }: MoodInputHeroProps) {
  const [moodInput, setMoodInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<MoodMovieResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(async () => {
    const text = moodInput.trim();
    if (!text || loading) return;
    setLoading(true);
    setResults([]);
    setError(null);
    try {
      const suggestions = await getMoodMovieSuggestions(text);
      if (suggestions.length === 0) {
        setError('Could not get suggestions. Try again or check your API key.');
        return;
      }
      const resolved: MoodMovieResult[] = await Promise.all(
        suggestions.map(async (s) => ({ movie: await findMovie(s), suggestion: s }))
      );
      setResults(resolved);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }, [moodInput, loading]);

  return (
    <section className="mb-10">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-red-600 via-rose-500 to-fuchsia-600 px-6 py-8 md:px-10 md:py-10 shadow-2xl">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top,_#ffffff40,transparent_60%),radial-gradient(circle_at_bottom,_#00000080,transparent_55%)]" />
        <div className="relative max-w-3xl">
          <p className="text-sm uppercase tracking-[0.2em] text-red-100/80 mb-2 flex items-center gap-2">
            <Sparkles size={14} /> CineMood
          </p>
          <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-2 leading-tight">
            Find the perfect movie for your mood instantly
          </h1>
          <div className="flex gap-2 mt-4">
            <input
              type="text"
              value={moodInput}
              onChange={(e) => setMoodInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              placeholder="How are you feeling today? (bored, lonely, excited, want thriller...)"
              className="flex-1 rounded-xl bg-white/20 border border-white/30 px-4 py-3 text-white placeholder-red-100/60 focus:outline-none focus:ring-2 focus:ring-white/50"
              disabled={loading}
            />
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading || !moodInput.trim()}
              className="rounded-xl bg-white text-red-600 px-6 py-3 font-semibold hover:bg-red-50 disabled:opacity-50 transition-all flex items-center gap-2"
            >
              {loading ? <Loader2 size={20} className="animate-spin" /> : 'Find'}
            </button>
          </div>
        </div>
      </div>

      {loading && (
        <div className="mt-6 flex justify-center">
          <div className="flex items-center gap-2 text-gray-400">
            <Loader2 size={24} className="animate-spin" />
            <span>Finding movies for your mood...</span>
          </div>
        </div>
      )}

      {error && (
        <div className="mt-6 rounded-xl bg-red-950/50 border border-red-500/30 px-4 py-3 text-red-200 text-sm">
          {error}
        </div>
      )}

      {results.length > 0 && !loading && (
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {results.map(({ movie, suggestion }, i) => (
            <div
              key={i}
              className="rounded-2xl bg-gray-900/90 border border-gray-800 overflow-hidden shadow-xl hover:border-red-500/30 transition-all duration-300 hover:scale-[1.02]"
            >
              <div className="aspect-[2/3] bg-gray-800 relative">
                {movie ? (
                  <img
                    src={getImageUrl(movie.poster_path)}
                    alt={suggestion.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-500 text-sm">
                    No poster
                  </div>
                )}
                {movie && (
                  <div className="absolute top-2 right-2 bg-yellow-600 px-2 py-0.5 rounded text-xs font-bold text-white">
                    {formatVoteAverage(movie.vote_average)}
                  </div>
                )}
              </div>
              <div className="p-3">
                <h3 className="font-semibold text-white line-clamp-2">{suggestion.title}</h3>
                <p className="text-gray-400 text-xs mt-1 line-clamp-2">{suggestion.reason}</p>
                {movie && (
                  <button
                    type="button"
                    onClick={() => onMovieClick(movie.id)}
                    className="mt-2 w-full py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition-colors"
                  >
                    Open details
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
