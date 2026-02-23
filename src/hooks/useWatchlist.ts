import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { TMDBMovie } from '../services/tmdb';
import type { MovieData } from '../lib/database.types';

export function useWatchlist() {
  const { user } = useAuth();
  const [watchlist, setWatchlist] = useState<MovieData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadWatchlist();
    } else {
      setWatchlist([]);
      setLoading(false);
    }
  }, [user]);

  const loadWatchlist = async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    try {
      const { data, error } = await supabase
        .from('watchlist')
        .select('movie_data')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setWatchlist((data as any)?.map((d: any) => d.movie_data) || []);
    } catch (error) {
      console.error('Error loading watchlist:', error);
    } finally {
      setLoading(false);
    }
  };

  const addToWatchlist = async (movie: TMDBMovie) => {
    if (!user || !supabase) return;

    try {
      const movieData: MovieData = {
        id: movie.id,
        title: movie.title,
        poster_path: movie.poster_path,
        vote_average: movie.vote_average,
        release_date: movie.release_date,
        overview: movie.overview
      };

      const { error } = await supabase
        .from('watchlist')
        .insert([{
          user_id: user.id,
          movie_id: movie.id,
          movie_data: movieData
        }] as any);

      if (error) throw error;
      await loadWatchlist();
    } catch (error) {
      console.error('Error adding to watchlist:', error);
    }
  };

  const removeFromWatchlist = async (movieId: number) => {
    if (!user || !supabase) return;

    try {
      const { error } = await supabase
        .from('watchlist')
        .delete()
        .eq('user_id', user.id)
        .eq('movie_id', movieId);

      if (error) throw error;
      await loadWatchlist();
    } catch (error) {
      console.error('Error removing from watchlist:', error);
    }
  };

  const isInWatchlist = (movieId: number) => {
    return watchlist.some(item => item.id === movieId);
  };

  return { watchlist, loading, addToWatchlist, removeFromWatchlist, isInWatchlist };
}
