import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { QUIZ_QUESTIONS, computePersonality, PERSONALITY_TYPES, type PersonalityId } from '../lib/personality';
import { trackPersonalityComplete, savePersonalityResult } from '../lib/analytics';
import { getMoviesByGenre } from '../services/tmdb';
import type { TMDBMovie } from '../services/tmdb';
import { getImageUrl } from '../services/tmdb';

const PERSONALITY_GENRES: Record<PersonalityId, number> = {
  dark_thinker: 53,   // Thriller
  feel_good: 35,     // Comedy
  adrenaline: 28,     // Action
  indie_lover: 18,    // Drama
  mind_bender: 878,   // Sci-Fi
  comfort: 10749,     // Romance
};

export default function PersonalityQuiz() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<PersonalityId | null>(null);
  const [movies, setMovies] = useState<TMDBMovie[]>([]);

  const currentQ = QUIZ_QUESTIONS[step];
  const isLast = step === QUIZ_QUESTIONS.length - 1;

  const handleAnswer = (value: string) => {
    const next = { ...answers, [currentQ.id]: value };
    setAnswers(next);
    if (isLast) {
      const personality = computePersonality(next);
      setResult(personality);
      trackPersonalityComplete(personality);
      savePersonalityResult(personality);
      getMoviesByGenre(PERSONALITY_GENRES[personality], 1)
        .then((m) => setMovies(m.slice(0, 6)))
        .catch(() => setMovies([]));
    } else {
      setStep((s) => s + 1);
    }
  };

  if (result) {
    const personality = PERSONALITY_TYPES.find((p) => p.id === result)!;
    return (
      <div className="min-h-screen bg-gray-950 pt-24 pb-12 px-4">
        <div className="max-w-3xl mx-auto">
          <div className="rounded-2xl bg-gray-900/80 border border-gray-800 p-8 shadow-xl">
            <h1 className="text-3xl font-bold text-white mb-2">You are</h1>
            <h2 className="text-2xl text-red-500 font-bold mb-4">{personality.name}</h2>
            <p className="text-gray-300 mb-8">{personality.description}</p>

            {movies.length > 0 && (
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-white mb-3">Recommended for you</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {movies.map((m) => (
                    <div key={m.id} className="rounded-xl overflow-hidden bg-gray-800 border border-gray-700">
                      <img src={getImageUrl(m.poster_path)} alt={m.title} className="w-full aspect-[2/3] object-cover" />
                      <p className="p-2 text-sm text-gray-200 line-clamp-2">{m.title}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <PersonalityShare personality={personality} movies={movies} />
          </div>
          <div className="mt-6 text-center">
            <Link to="/" className="text-red-500 hover:text-red-400 font-medium">Back to Home</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 pt-24 pb-12 px-4">
      <div className="max-w-xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-2 text-center">Discover Your Movie Personality</h1>
        <p className="text-gray-400 text-center mb-8">Answer 8 quick questions</p>

        <div className="rounded-2xl bg-gray-900/80 border border-gray-800 p-6 shadow-xl">
          <p className="text-sm text-gray-500 mb-2">Question {step + 1} of {QUIZ_QUESTIONS.length}</p>
          <h2 className="text-xl font-semibold text-white mb-6">{currentQ.label}</h2>
          <div className="flex flex-col gap-3">
            {currentQ.options.map((opt) => (
              <button
                key={opt.value}
                onClick={() => handleAnswer(opt.value)}
                className="w-full text-left px-4 py-3 rounded-xl bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-200 transition-colors"
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link to="/" className="text-gray-500 hover:text-gray-400 text-sm">Cancel</Link>
        </div>
      </div>
    </div>
  );
}

function PersonalityShare({
  personality,
  movies,
}: {
  personality: { id: string; name: string; description: string };
  movies: TMDBMovie[];
}) {
  const shareUrl = typeof window !== 'undefined'
    ? `${window.location.origin}${window.location.pathname || '/'}#/personality?r=${personality.id}`
    : '';
  const text = `I got '${personality.name}' on CineMood AI. Discover yours! ${shareUrl}`;
  const cardRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };
  const handleTwitter = () => {
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank');
  };
  const handleCopy = async () => {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  async function handleDownloadImage() {
    if (!cardRef.current) return;
    setDownloading(true);
    try {
      const html2canvas = (await import('html2canvas')).default;
      const canvas = await html2canvas(cardRef.current, { backgroundColor: '#0f172a', scale: 2 });
      const link = document.createElement('a');
      link.download = `cinemood-${personality.id}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="border-t border-gray-700 pt-6">
      <h3 className="text-lg font-semibold text-white mb-3">Share your result</h3>
      <div
        ref={cardRef}
        className="rounded-2xl bg-gradient-to-br from-gray-900 to-gray-800 p-6 mb-4 border border-gray-700 shadow-xl max-w-md"
      >
        <p className="text-xs uppercase tracking-wider text-red-400 mb-1">CineMood AI</p>
        <h3 className="text-2xl font-bold text-white mb-2">{personality.name}</h3>
        <p className="text-gray-300 text-sm mb-4">{personality.description}</p>
        {movies.length > 0 && (
          <div className="flex gap-2 mb-4 overflow-hidden">
            {movies.slice(0, 3).map((m) => (
              <img
                key={m.id}
                src={getImageUrl(m.poster_path)}
                alt={m.title}
                className="w-14 h-20 object-cover rounded-lg flex-shrink-0"
              />
            ))}
          </div>
        )}
        <p className="text-gray-500 text-xs">Discover your movie personality at CineMood</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button onClick={handleWhatsApp} className="px-4 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-medium transition-colors">
          Share to WhatsApp
        </button>
        <button onClick={handleTwitter} className="px-4 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 border border-gray-600 text-white text-sm font-medium transition-colors">
          Share to X
        </button>
        <button onClick={handleCopy} className="px-4 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 border border-gray-600 text-white text-sm font-medium transition-colors">
          {copied ? 'Copied!' : 'Copy link'}
        </button>
        <button onClick={handleDownloadImage} disabled={downloading} className="px-4 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 border border-gray-600 text-white text-sm font-medium disabled:opacity-50 transition-colors">
          {downloading ? 'Downloading...' : 'Download image'}
        </button>
      </div>
    </div>
  );
}
