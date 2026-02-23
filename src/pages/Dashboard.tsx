import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Film, Heart, List, Sparkles } from 'lucide-react';
import { getTasteProfile, getPersonalityResult, getRecentlyViewedIds } from '../lib/analytics';
import { PERSONALITY_TYPES } from '../lib/personality';
import { getMovieDetails, getImageUrl, getMoviesByGenre } from '../services/tmdb';
import type { TMDBMovie } from '../services/tmdb';
import { useAuth } from '../contexts/AuthContext';
import { useFavorites } from '../hooks/useFavorites';
import { useWatchlist } from '../hooks/useWatchlist';
import TasteProfileCard from '../components/TasteProfileCard';

const INSIGHTS: Record<string, string> = {
  'Likes Thriller': 'Prefers thrillers',
  'Likes Comedy': 'Loves feel-good comedies',
  'Likes Drama': 'Loves emotional dramas',
  'Likes Horror': 'Enjoys late-night scares',
  'Likes Romance': 'Romantic at heart',
  'Likes Sci-Fi': 'Mind-bending sci-fi fan',
  'Likes Action': 'Action enthusiast',
  'Enjoys English cinema': 'Hollywood fan',
  'Enjoys Hindi cinema': 'Bollywood fan',
  'Enjoys Telugu cinema': 'Tollywood fan',
  'Enjoys Tamil cinema': 'Kollywood fan',
  'Active watchlister': 'Plans watchlist carefully',
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { favorites } = useFavorites();
  const { watchlist } = useWatchlist();
  const [taste, setTaste] = useState({ badges: [] as string[], summary: '' });
  const [personality, setPersonality] = useState<{ id: string; name: string; description: string } | null>(null);
  const [recent, setRecent] = useState<TMDBMovie[]>([]);
  const [suggestions, setSuggestions] = useState<TMDBMovie[]>([]);

  useEffect(() => {
    setTaste(getTasteProfile());
    const pid = getPersonalityResult();
    if (pid) {
      const p = PERSONALITY_TYPES.find((x) => x.id === pid);
      if (p) setPersonality(p);
    }
  }, []);

  useEffect(() => {
    const ids = getRecentlyViewedIds();
    if (ids.length > 0) {
      Promise.all(ids.map((id) => getMovieDetails(id).catch(() => null)))
        .then((list) => setRecent(list.filter((m): m is TMDBMovie => m != null)));
    }
  }, []);

  useEffect(() => {
    if (personality) {
      const genreMap: Record<string, number> = {
        dark_thinker: 53, feel_good: 35, adrenaline: 28, indie_lover: 18, mind_bender: 878, comfort: 10749,
      };
      const gid = genreMap[personality.id];
      if (gid) {
        getMoviesByGenre(gid, 1).then((m) => setSuggestions(m.slice(0, 6)));
      }
    }
  }, [personality]);

  const insights = taste.badges.map((b) => INSIGHTS[b] || b);

  return (
    <div className="min-h-screen bg-gray-950 pt-24 pb-12 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-2">Your Dashboard</h1>
        <p className="text-gray-400 mb-8">Your movie personality, taste profile, and recommendations.</p>

        {/* Personality */}
        {personality && (
          <section className="mb-10 rounded-2xl bg-gray-900/80 border border-gray-800 p-6">
            <h2 className="text-xl font-semibold text-white mb-3 flex items-center gap-2">
              <Sparkles className="text-red-500" /> Movie Personality
            </h2>
            <h3 className="text-red-500 font-bold text-lg mb-2">{personality.name}</h3>
            <p className="text-gray-300">{personality.description}</p>
            <Link to="/personality" className="inline-block mt-4 text-red-500 hover:text-red-400 text-sm font-medium">
              Retake quiz →
            </Link>
          </section>
        )}

        {/* Taste Profile */}
        <section className="mb-10">
          <TasteProfileCard />
        </section>

        {/* Insights */}
        {insights.length > 0 && (
          <section className="mb-10 rounded-2xl bg-gray-900/80 border border-gray-800 p-6">
            <h2 className="text-xl font-semibold text-white mb-3">Your Insights</h2>
            <div className="flex flex-wrap gap-2">
              {insights.map((insight, i) => (
                <span
                  key={i}
                  className="px-3 py-1 rounded-full bg-red-600/20 text-red-300 text-sm border border-red-500/30"
                >
                  {insight}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Recently Viewed */}
        {recent.length > 0 && (
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-white mb-4">Recently Viewed</h2>
            <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
              {recent.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => navigate('/', { state: { openMovieId: m.id } })}
                  className="min-w-[120px] max-w-[120px] rounded-xl overflow-hidden bg-gray-900 border border-gray-800 hover:border-red-500/30 transition-all hover:scale-105 text-left"
                >
                  <img src={getImageUrl(m.poster_path)} alt={m.title} className="w-full aspect-[2/3] object-cover" />
                  <p className="p-2 text-xs text-gray-200 line-clamp-2">{m.title}</p>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Watchlist & Favorites (when logged in) */}
        {user && (
          <div className="grid md:grid-cols-2 gap-6 mb-10">
            <section className="rounded-2xl bg-gray-900/80 border border-gray-800 p-6">
              <h2 className="text-xl font-semibold text-white mb-3 flex items-center gap-2">
                <Heart size={20} className="text-red-500" /> Favorites
              </h2>
              {favorites.length > 0 ? (
                <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2">
                  {favorites.slice(0, 6).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => navigate('/', { state: { openMovieId: m.id } })}
                      className="min-w-[80px] flex-shrink-0 rounded-lg overflow-hidden"
                    >
                      <img src={getImageUrl(m.poster_path)} alt={m.title} className="w-full aspect-[2/3] object-cover" />
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">No favorites yet. Start adding!</p>
              )}
            </section>
            <section className="rounded-2xl bg-gray-900/80 border border-gray-800 p-6">
              <h2 className="text-xl font-semibold text-white mb-3 flex items-center gap-2">
                <List size={20} className="text-blue-500" /> Watchlist
              </h2>
              {watchlist.length > 0 ? (
                <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-2">
                  {watchlist.slice(0, 6).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => navigate('/', { state: { openMovieId: m.id } })}
                      className="min-w-[80px] flex-shrink-0 rounded-lg overflow-hidden"
                    >
                      <img src={getImageUrl(m.poster_path)} alt={m.title} className="w-full aspect-[2/3] object-cover" />
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">No movies in watchlist yet.</p>
              )}
            </section>
          </div>
        )}

        {/* AI Suggestions for you */}
        {suggestions.length > 0 && (
          <section className="mb-10">
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <Film size={20} className="text-red-500" /> Suggested for you
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
              {suggestions.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => navigate('/', { state: { openMovieId: m.id } })}
                  className="rounded-xl overflow-hidden bg-gray-900 border border-gray-800 hover:border-red-500/30 transition-all hover:scale-105 text-left"
                >
                  <img src={getImageUrl(m.poster_path)} alt={m.title} className="w-full aspect-[2/3] object-cover" />
                  <p className="p-2 text-xs text-gray-200 line-clamp-2">{m.title}</p>
                </button>
              ))}
            </div>
          </section>
        )}

        {!personality && recent.length === 0 && taste.badges.length === 0 && (
          <div className="rounded-2xl bg-gray-900/50 border border-gray-800 p-12 text-center">
            <p className="text-gray-500 mb-4">Start exploring to build your dashboard.</p>
            <Link to="/personality" className="text-red-500 hover:text-red-400 font-medium">
              Take the personality quiz →
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
