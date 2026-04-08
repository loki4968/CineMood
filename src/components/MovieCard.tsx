import { Star } from 'lucide-react';
import { TMDBMovie, getImageUrl, formatVoteAverage } from '../services/tmdb';

interface MovieCardProps {
  movie: TMDBMovie;
  onClick: () => void;
  /** 'default' for grid (tall poster), 'compact' for horizontal feed rows */
  variant?: 'default' | 'compact';
}

export default function MovieCard({ movie, onClick, variant = 'default' }: MovieCardProps) {
  const imgHeight = variant === 'compact' ? 'h-[270px]' : 'h-[400px]';

  return (
    <div
      onClick={onClick}
      className="group relative cursor-pointer transform transition-all duration-300 hover:scale-105 hover:z-10"
    >
      <div className="relative overflow-hidden rounded-lg shadow-lg bg-gray-900">
        <img
          src={getImageUrl(movie.poster_path)}
          alt={movie.title}
          className={`w-full ${imgHeight} object-cover transition-transform duration-300 group-hover:scale-110`}
          loading="lazy"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="absolute inset-x-0 bottom-0 p-4 space-y-2">
            <h3 className="text-white font-semibold text-lg mb-1 line-clamp-2">
              {movie.title}
            </h3>
            <p className="text-xs text-gray-300 line-clamp-2">
              {movie.overview || 'No overview available.'}
            </p>
            <div className="flex items-center justify-between mt-2">
              <div className="flex items-center gap-1 text-yellow-400">
                <Star size={16} fill="currentColor" />
                <span className="text-sm font-medium">
                  {formatVoteAverage(movie.vote_average)}
                </span>
              </div>
              <span className="text-gray-300 text-sm">
                {movie.release_date?.split('-')[0] || 'N/A'}
              </span>
            </div>
          </div>
        </div>

        <div className="absolute top-2 right-2 bg-black bg-opacity-80 px-2 py-1 rounded flex items-center gap-1">
          <Star size={14} fill="#fbbf24" className="text-yellow-400" />
          <span className="text-white text-sm font-semibold">
            {formatVoteAverage(movie.vote_average)}
          </span>
        </div>
      </div>
    </div>
  );
}
