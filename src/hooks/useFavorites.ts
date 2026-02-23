import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { TMDBMovie } from '../services/tmdb';
import type { MovieData } from '../lib/database.types';

export function useFavorites() {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<MovieData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadFavorites();
    } else {
      setFavorites([]);
      setLoading(false);
    }
  }, [user]);

  const loadFavorites = async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }
    try {
      const { data, error } = await supabase
        .from('favorites')
        .select('movie_data')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setFavorites((data as any)?.map((d: any) => d.movie_data) || []);
    } catch (error) {
      console.error('Error loading favorites:', error);
    } finally {
      setLoading(false);
    }
  };

  const addFavorite = async (movie: TMDBMovie) => {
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
        .from('favorites')
        .insert([{
          user_id: user.id,
          movie_id: movie.id,
          movie_data: movieData
        }] as any);

      if (error) throw error;
      await loadFavorites();
    } catch (error) {
      console.error('Error adding favorite:', error);
    }
  };

  const removeFavorite = async (movieId: number) => {
    if (!user || !supabase) return;

    try {
      const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('user_id', user.id)
        .eq('movie_id', movieId);

      if (error) throw error;
      await loadFavorites();
    } catch (error) {
      console.error('Error removing favorite:', error);
    }
  };

  const isFavorite = (movieId: number) => {
    return favorites.some(fav => fav.id === movieId);
  };

  return { favorites, loading, addFavorite, removeFavorite, isFavorite };
}
