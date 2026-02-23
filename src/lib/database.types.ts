export interface Database {
  public: {
    Tables: {
      favorites: {
        Row: {
          id: string;
          user_id: string;
          movie_id: number;
          movie_data: MovieData;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          movie_id: number;
          movie_data: MovieData;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          movie_id?: number;
          movie_data?: MovieData;
          created_at?: string;
        };
      };
      watchlist: {
        Row: {
          id: string;
          user_id: string;
          movie_id: number;
          movie_data: MovieData;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          movie_id: number;
          movie_data: MovieData;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          movie_id?: number;
          movie_data?: MovieData;
          created_at?: string;
        };
      };
    };
  };
}

export interface MovieData {
  id: number;
  title: string;
  poster_path: string | null;
  vote_average: number;
  release_date: string;
  overview: string;
}
