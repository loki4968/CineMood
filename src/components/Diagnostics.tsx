import { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle, Loader } from 'lucide-react';

type Status = 'checking' | 'success' | 'error';

export default function Diagnostics() {
  const [tmdbStatus, setTmdbStatus] = useState<Status>('checking');
  const [tmdbMessage, setTmdbMessage] = useState('');
  const [envVars, setEnvVars] = useState<Record<string, string>>({});

  useEffect(() => {
    // Check environment variables
    const vars = {
      VITE_SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL ? '✓ Set' : '✗ Missing',
      'Supabase Key': (import.meta.env.VITE_SUPABASE_ANON_KEY || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY) ? '✓ Set' : '✗ Missing',
      VITE_TMDB_API_KEY: import.meta.env.VITE_TMDB_API_KEY ? '✓ Set' : '✗ Missing',
      VITE_OMDB_API_KEY: import.meta.env.VITE_OMDB_API_KEY ? '✓ Set' : '✗ Missing',
    };
    setEnvVars(vars);

    // Test TMDB API (direct from browser, same as the app now uses)
    testTmdbApi();
  }, []);

  const testTmdbApi = async () => {
    try {
      const apiKey = import.meta.env.VITE_TMDB_API_KEY;
      if (!apiKey) {
        setTmdbStatus('error');
        setTmdbMessage('TMDB API key is missing');
        return;
      }

      const response = await fetch(
        `https://api.themoviedb.org/3/discover/movie?api_key=${apiKey}&sort_by=popularity.desc&page=1`
      );

      if (response.ok) {
        const data = await response.json();
        setTmdbStatus('success');
        setTmdbMessage(`TMDB API working. Found ${data.results?.length || 0} movies.`);
      } else {
        setTmdbStatus('error');
        setTmdbMessage(`TMDB API error: ${response.status} ${response.statusText}`);
      }
    } catch (error) {
      setTmdbStatus('error');
      setTmdbMessage(
        `TMDB connection error: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  };

  const handleRetry = () => {
    setTmdbStatus('checking');
    setTmdbMessage('');
    testTmdbApi();
  };

  return (
    <div className="fixed bottom-4 right-4 bg-gray-900 border border-gray-700 rounded-lg p-4 max-w-sm shadow-lg">
      <h3 className="text-lg font-bold text-white mb-4">Diagnostics</h3>

      <div className="space-y-3">
        <div>
          <h4 className="text-sm font-semibold text-gray-300 mb-2">Environment Variables:</h4>
          <div className="space-y-1 text-sm">
            {Object.entries(envVars).map(([key, value]) => (
              <div key={key} className={value.includes('✓') ? 'text-green-400' : 'text-red-400'}>
                {key}: {value}
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-gray-700 pt-3">
          <h4 className="text-sm font-semibold text-gray-300 mb-1 flex items-center gap-2">
            TMDB API Status:
            {tmdbStatus === 'checking' && <Loader className="animate-spin" size={16} />}
            {tmdbStatus === 'success' && <CheckCircle size={16} className="text-green-400" />}
            {tmdbStatus === 'error' && <AlertCircle size={16} className="text-red-400" />}
          </h4>
          <p
            className={`text-sm ${
              tmdbStatus === 'success'
                ? 'text-green-400'
                : tmdbStatus === 'error'
                ? 'text-red-400'
                : 'text-yellow-400'
            }`}
          >
            {tmdbMessage || 'Checking TMDB API from the browser...'}
          </p>
        </div>

        <p className="text-[11px] text-gray-500 leading-snug">
          Movie data is now loaded directly from TMDB using your{' '}
          <span className="font-mono text-gray-300">VITE_TMDB_API_KEY</span>. You only need to run{' '}
          <span className="font-mono text-gray-300">npm run dev</span> to use the app.
        </p>

        <button
          onClick={handleRetry}
          className="w-full mt-4 bg-red-600 hover:bg-red-700 text-white text-sm py-2 rounded transition-colors"
        >
          Retry Test
        </button>
      </div>
    </div>
  );
}
