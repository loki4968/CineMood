import { useCallback } from 'react';
import { getAnalytics } from '../lib/analytics';
import { getTrendingMovies, getMovieDetails, type TMDBMovie } from '../services/tmdb';
import MovieRow from './MovieRow';

interface TrendingOnCineMoodProps {
  onMovieClick: (movieId: number) => void;
}

/** Movies most clicked by users. Falls back to TMDB trending if no analytics. */
export default function TrendingOnCineMood({ onMovieClick }: TrendingOnCineMoodProps) {
  const fetchTrending = useCallback(async (): Promise<TMDBMovie[]> => {
    const analytics = getAnalytics();
    const clicks = analytics.events
      .filter((e) => e.type === 'movie_click' && e.payload?.movieId)
      .map((e) => e.payload!.movieId as number);
    const countMap = new Map<number, number>();
    for (const id of clicks) {
      countMap.set(id, (countMap.get(id) || 0) + 1);
    }
    const topIds = [...countMap.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([id]) => id);
    if (topIds.length >= 3) {
      const details = await Promise.all(
        topIds.map((id) => getMovieDetails(id).catch(() => null))
      );
      return details.filter((d): d is TMDBMovie => d != null);
    }
    return getTrendingMovies().then((m) => m.slice(0, 20));
  }, []);

  return (
    <MovieRow
      title="🔥 Trending on CineMood"
      subtitle="Most popular among our users"
      fetchMovies={fetchTrending}
      onMovieClick={onMovieClick}
    />
  );
}
