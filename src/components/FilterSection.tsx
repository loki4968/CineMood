import { Smile, Languages, Film } from 'lucide-react';

interface FilterSectionProps {
  mood: string;
  language: string;
  genre: string;
  onMoodChange: (mood: string) => void;
  onLanguageChange: (language: string) => void;
  onGenreChange: (genre: string) => void;
  onClearFilters?: () => void;
}

const moods = ['Happy', 'Sad', 'Thriller', 'Romantic', 'Action', 'Comedy'];
const languages = ['English', 'Hindi', 'Telugu', 'Tamil', 'Korean'];
const genres = ['Action', 'Comedy', 'Horror', 'Romance', 'Sci-Fi', 'Thriller'];

export default function FilterSection({
  mood,
  language,
  genre,
  onMoodChange,
  onLanguageChange,
  onGenreChange,
  onClearFilters
}: FilterSectionProps) {
  return (
    <div className="space-y-6 mb-8">
      <div>
        <div className="flex items-center gap-2 mb-3">
          <Smile size={24} className="text-red-500" />
          <h2 className="text-xl font-semibold text-white">Select Your Mood</h2>
        </div>
        <div className="flex flex-wrap gap-3">
          {moods.map((m) => (
            <button
              key={m}
              onClick={() => onMoodChange(m)}
              className={`px-6 py-3 rounded-lg font-medium transition-all transform hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-red-500 ${
                mood === m
                  ? 'bg-red-600 text-white shadow-lg shadow-red-500/50'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-3">
          <Languages size={24} className="text-red-500" />
          <h2 className="text-xl font-semibold text-white">Select Language</h2>
        </div>
        <div className="flex flex-wrap gap-3">
          {languages.map((lang) => (
            <button
              key={lang}
              onClick={() => onLanguageChange(lang)}
              className={`px-6 py-3 rounded-lg font-medium transition-all transform hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-red-500 ${
                language === lang
                  ? 'bg-red-600 text-white shadow-lg shadow-red-500/50'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 mb-3">
          <Film size={24} className="text-red-500" />
          <h2 className="text-xl font-semibold text-white">Select Genre</h2>
        </div>
        <div className="flex flex-wrap gap-3">
          {genres.map((g) => (
            <button
              key={g}
              onClick={() => onGenreChange(g)}
              className={`px-6 py-3 rounded-lg font-medium transition-all transform hover:scale-105 active:scale-95 focus:outline-none focus:ring-2 focus:ring-red-500 ${
                genre === g
                  ? 'bg-red-600 text-white shadow-lg shadow-red-500/50'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {onClearFilters && (
        <div className="pt-2">
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-700 text-sm text-gray-200 hover:bg-gray-800/80 transition-colors"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
