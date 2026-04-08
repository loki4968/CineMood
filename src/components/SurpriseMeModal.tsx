import { useState, useCallback } from 'react';
import { X, Star, Play } from 'lucide-react';
import { getMoviesByGenre, getImageUrl, getMovieDetails, getYouTubeTrailerUrl, formatVoteAverage, type TMDBMovieDetails } from '../services/tmdb';
import { GENRES } from '../services/tmdb';

interface SurpriseMeModalProps {
  open: boolean;
  onClose: () => void;
  onMovieClick: (movieId: number) => void;
}

export default function SurpriseMeModal({ open, onClose, onMovieClick }: SurpriseMeModalProps) {
  const [loading, setLoading] = useState(false);
  const [movie, setMovie] = useState<TMDBMovieDetails | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);

  const handleSurprise = useCallback(async () => {
    setLoading(true);
    setMovie(null);
    setShowConfetti(false);
    try {
      const genre = GENRES[Math.floor(Math.random() * GENRES.length)];
      const results = await getMoviesByGenre(genre.id, 1);
      const filtered = results.filter((m) => m.vote_count > 100);
      const pick = filtered[Math.floor(Math.random() * Math.max(1, filtered.length))] || results[0];
      if (pick) {
        const details = await getMovieDetails(pick.id);
        setMovie(details);
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 2000);
      }
    } catch {
      setMovie(null);
    } finally {
      setLoading(false);
    }
  }, []);

  if (!open) return null;

  const trailerUrl = movie ? getYouTubeTrailerUrl(movie) : null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      {showConfetti && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(30)].map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 rounded-full animate-confetti"
              style={{
                left: `${Math.random() * 100}%`,
                top: '-10px',
                backgroundColor: ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6'][i % 5],
                animationDelay: `${Math.random() * 0.5}s`,
                animationDuration: `${1.5 + Math.random()}s`,
              }}
            />
          ))}
        </div>
      )}
      <div className="relative w-full max-w-md rounded-2xl bg-gray-900 border border-gray-700 shadow-2xl overflow-hidden">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/50 hover:bg-black/70 transition-colors"
        >
          <X size={20} className="text-white" />
        </button>

        {loading ? (
          <div className="py-20 flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-full border-4 border-red-500 border-t-transparent animate-spin" />
            <p className="text-gray-400">Finding your surprise movie...</p>
          </div>
        ) : movie ? (
          <>
            <div className="relative aspect-[16/9] bg-gray-800">
              {movie.backdrop_path ? (
                <img
                  src={getImageUrl(movie.backdrop_path, 'original')}
                  alt={movie.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <img
                  src={getImageUrl(movie.poster_path)}
                  alt={movie.title}
                  className="w-full h-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4">
                <h2 className="text-2xl font-bold text-white drop-shadow-lg">{movie.title}</h2>
                <div className="flex items-center gap-2 mt-1">
                  <Star size={18} className="text-yellow-400 fill-yellow-400" />
                  <span className="text-white font-semibold">{formatVoteAverage(movie.vote_average)}</span>
                </div>
              </div>
            </div>
            <div className="p-6">
              <p className="text-red-400 font-semibold mb-4 flex items-center gap-2">
                <span className="text-2xl">🎬</span> Watch tonight!
              </p>
              <div className="flex gap-3">
                {trailerUrl && (
                  <a
                    href={trailerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-medium transition-colors"
                  >
                    <Play size={20} />
                    Trailer
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => { onMovieClick(movie.id); onClose(); }}
                  className="flex-1 py-3 rounded-xl bg-gray-700 hover:bg-gray-600 text-white font-medium transition-colors"
                >
                  View details
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="py-20 flex flex-col items-center gap-4">
            <button
              type="button"
              onClick={handleSurprise}
              className="px-8 py-4 rounded-2xl bg-red-600 hover:bg-red-700 text-white text-lg font-bold transition-all hover:scale-105 flex items-center gap-2"
            >
              <span className="text-2xl">🎲</span> Surprise Me
            </button>
            <p className="text-gray-500 text-sm">Click to get a random movie pick</p>
          </div>
        )}

        {movie && !loading && (
          <div className="p-4 border-t border-gray-700">
            <button
              type="button"
              onClick={handleSurprise}
              className="w-full py-2 rounded-xl border border-gray-600 text-gray-400 hover:bg-gray-800 hover:text-white transition-colors text-sm"
            >
              🎲 Try another surprise
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
