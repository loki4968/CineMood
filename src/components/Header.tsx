import { Film, Heart, List, Search, LogOut, LogIn, Sun, Moon, Flame, Sparkles, LayoutDashboard } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { useState } from 'react';

interface HeaderProps {
  onSearchClick: () => void;
  onHomeClick: () => void;
  onRecentReleasesClick: () => void;
  onWatchlistClick: () => void;
  onFavoritesClick: () => void;
  onPersonalityClick?: () => void;
  onDashboardClick?: () => void;
  currentView: string;
  recentCount?: number;
}

export default function Header({
  onSearchClick,
  onHomeClick,
  onRecentReleasesClick,
  onWatchlistClick,
  onFavoritesClick,
  onPersonalityClick,
  onDashboardClick,
  currentView,
  recentCount
}: HeaderProps) {
  const { user, signInWithGoogle, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [isLoading, setIsLoading] = useState(false);

  const handleAuth = async () => {
    setIsLoading(true);
    try {
      if (user) {
        await signOut();
      } else {
        await signInWithGoogle();
      }
    } catch (error) {
      console.error('Auth error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <header className="bg-black dark:bg-black bg-opacity-95 backdrop-blur-sm fixed top-0 left-0 right-0 z-50 border-b border-gray-800 dark:border-gray-800">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <button
            onClick={onHomeClick}
            className="flex items-center gap-2 text-red-600 hover:text-red-500 transition-colors"
          >
            <Film size={32} className="drop-shadow-lg" />
            <h1 className="text-2xl font-bold">CineMood</h1>
          </button>

          <nav className="flex items-center gap-6">
            <button
              onClick={toggleTheme}
              className="flex items-center gap-2 px-2 py-2 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-white/30 bg-gray-800 hover:bg-gray-700 text-yellow-400 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-blue-300"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
              <span className="hidden sm:inline">{theme === 'dark' ? 'Light' : 'Dark'} Mode</span>
            </button>
            <button
              onClick={onSearchClick}
              className={`flex items-center gap-2 hover:text-red-500 transition-colors ${
                currentView === 'search' ? 'text-red-500' : 'text-white'
              }`}
            >
              <Search size={20} />
              <span className="hidden sm:inline">Search</span>
            </button>

            <button
              onClick={onRecentReleasesClick}
              className={`flex items-center gap-2 hover:text-red-500 transition-colors ${
                currentView === 'recent' ? 'text-red-500' : 'text-white'
              }`}
            >
              <Flame size={20} />
              <span className="hidden sm:inline flex items-center gap-1">
                Recent Releases
                {typeof recentCount === 'number' && recentCount > 0 && (
                  <span className="inline-flex items-center justify-center rounded-full bg-red-600 text-[10px] px-1.5 py-0.5 leading-none">
                    {recentCount > 99 ? '99+' : recentCount}
                  </span>
                )}
              </span>
            </button>

            {onPersonalityClick && (
              <button
                onClick={onPersonalityClick}
                className={`flex items-center gap-2 hover:text-red-500 transition-colors ${
                  currentView === 'personality' ? 'text-red-500' : 'text-white'
                }`}
              >
                <Sparkles size={20} />
                <span className="hidden sm:inline">Personality</span>
              </button>
            )}

            {onDashboardClick && (
              <button
                onClick={onDashboardClick}
                className={`flex items-center gap-2 hover:text-red-500 transition-colors ${
                  currentView === 'dashboard' ? 'text-red-500' : 'text-white'
                }`}
              >
                <LayoutDashboard size={20} />
                <span className="hidden sm:inline">Dashboard</span>
              </button>
            )}

            {user && (
              <>
                <button
                  onClick={onFavoritesClick}
                  className={`flex items-center gap-2 hover:text-red-500 transition-colors ${
                    currentView === 'favorites' ? 'text-red-500' : 'text-white'
                  }`}
                >
                  <Heart size={20} />
                  <span className="hidden sm:inline">Favorites</span>
                </button>

                <button
                  onClick={onWatchlistClick}
                  className={`flex items-center gap-2 hover:text-red-500 transition-colors ${
                    currentView === 'watchlist' ? 'text-red-500' : 'text-white'
                  }`}
                >
                  <List size={20} />
                  <span className="hidden sm:inline">Watchlist</span>
                </button>
              </>
            )}

            <button
              onClick={handleAuth}
              disabled={isLoading}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
            >
              {user ? (
                <>
                  <LogOut size={20} />
                  <span className="hidden sm:inline">Sign Out</span>
                </>
              ) : (
                <>
                  <LogIn size={20} />
                  <span className="hidden sm:inline">Sign In</span>
                </>
              )}
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
}
