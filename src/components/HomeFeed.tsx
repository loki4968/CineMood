import { useCallback, useState } from 'react';
import {
  getTrendingMovies,
  getNowPlayingMovies,
  getUpcomingMovies,
  getTopRatedMovies,
  getMoviesByGenre,
  discoverMovies,
  GENRES,
} from '../services/tmdb';
import MovieRow from './MovieRow';
import { Link } from 'react-router-dom';
import MoodInputHero from './MoodInputHero';
import SurpriseMeModal from './SurpriseMeModal';
import TrendingOnCineMood from './TrendingOnCineMood';

const LANGUAGES = [
  { label: 'English', code: 'English' },
  { label: 'Hindi', code: 'Hindi' },
  { label: 'Telugu', code: 'Telugu' },
  { label: 'Tamil', code: 'Tamil' },
];

interface HomeFeedProps {
  onMovieClick: (movieId: number) => void;
}

function GenreMovieRow({ genre, onMovieClick }: { genre: { id: number; name: string }; onMovieClick: (id: number) => void }) {
  const fetch = useCallback(() => getMoviesByGenre(genre.id, 1).then((m) => m.slice(0, 20)), [genre.id]);
  return (
    <MovieRow
      title={genre.name}
      subtitle={`Popular ${genre.name.toLowerCase()} movies`}
      fetchMovies={fetch}
      onMovieClick={onMovieClick}
      cardWidth="narrow"
    />
  );
}

function LanguageMovieRow({ lang, onMovieClick }: { lang: { label: string; code: string }; onMovieClick: (id: number) => void }) {
  const fetch = useCallback(() => discoverMovies(undefined, lang.code, undefined, 1).then((m) => m.slice(0, 16)), [lang.code]);
  return (
    <MovieRow
      title={`Popular in ${lang.label}`}
      subtitle={`Latest ${lang.label} movies`}
      fetchMovies={fetch}
      onMovieClick={onMovieClick}
      cardWidth="narrow"
    />
  );
}

/** Social-style feed: multiple horizontal sections (all free TMDB APIs). */
export default function HomeFeed({ onMovieClick }: HomeFeedProps) {
  const [surpriseOpen, setSurpriseOpen] = useState(false);
  const fetchTrending = useCallback(() => getTrendingMovies().then((m) => m.slice(0, 20)), []);
  const fetchNowPlaying = useCallback(() => getNowPlayingMovies(1).then((m) => m.slice(0, 20)), []);
  const fetchUpcoming = useCallback(() => getUpcomingMovies(1).then((m) => m.slice(0, 20)), []);
  const fetchTopRated = useCallback(() => getTopRatedMovies().then((m) => m.slice(0, 20)), []);
  return (
    <div className="space-y-2">
      {/* Instant AI Mood Input Hero */}
      <MoodInputHero onMovieClick={onMovieClick} />

      {/* Surprise Me + Personality CTA */}
      <div className="flex flex-wrap gap-4 mb-10">
        <button
          type="button"
          onClick={() => setSurpriseOpen(true)}
          className="flex items-center gap-3 px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold text-lg shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 btn-glow"
        >
          <span className="text-3xl">🎲</span>
          Surprise Me
        </button>
        <Link
          to="/personality"
          className="flex items-center gap-2 px-6 py-4 rounded-2xl bg-gray-800 hover:bg-gray-700 border border-gray-700 text-white font-medium transition-colors"
        >
          Discover your movie personality →
        </Link>
      </div>

      <SurpriseMeModal open={surpriseOpen} onClose={() => setSurpriseOpen(false)} onMovieClick={onMovieClick} />

      {/* Trending on CineMood - most clicked */}
      <TrendingOnCineMood onMovieClick={onMovieClick} />

      {/* For You — Trending */}
      <MovieRow
        title="For You"
        subtitle="What’s hot this week"
        fetchMovies={fetchTrending}
        onMovieClick={onMovieClick}
      />

      {/* Now in Theaters */}
      <MovieRow
        title="Now in Theaters"
        subtitle="Currently playing"
        fetchMovies={fetchNowPlaying}
        onMovieClick={onMovieClick}
      />

      {/* Coming Soon */}
      <MovieRow
        title="Coming Soon"
        subtitle="Upcoming releases"
        fetchMovies={fetchUpcoming}
        onMovieClick={onMovieClick}
      />

      {/* Top Rated */}
      <MovieRow
        title="Top Rated"
        subtitle="Fan favorites"
        fetchMovies={fetchTopRated}
        onMovieClick={onMovieClick}
      />

      {/* By Genre */}
      {GENRES.map((g) => (
        <GenreMovieRow key={g.id} genre={g} onMovieClick={onMovieClick} />
      ))}

      {/* Popular by language */}
      {LANGUAGES.map((lang) => (
        <LanguageMovieRow key={lang.code} lang={lang} onMovieClick={onMovieClick} />
      ))}
    </div>
  );
}
