import { useMemo } from 'react';
import { getTasteProfile } from '../lib/analytics';
import { Sparkles } from 'lucide-react';

export default function TasteProfileCard() {
  const { badges, summary } = useMemo(() => getTasteProfile(), []);

  if (badges.length === 0) {
    return (
      <div className="rounded-2xl bg-gray-800/50 border border-gray-700 p-6">
        <h3 className="text-lg font-semibold text-white mb-2 flex items-center gap-2">
          <Sparkles size={20} className="text-amber-500" />
          Your Taste Profile
        </h3>
        <p className="text-gray-500 text-sm">Explore and click movies to build your profile. We’ll show your preferred genres and languages here.</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-gray-800/50 border border-gray-700 p-6">
      <h3 className="text-lg font-semibold text-white mb-2 flex items-center gap-2">
        <Sparkles size={20} className="text-amber-500" />
        Your Taste Profile
      </h3>
      <p className="text-gray-400 text-sm mb-4">{summary}</p>
      <div className="flex flex-wrap gap-2">
        {badges.map((b) => (
          <span
            key={b}
            className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-400 text-xs font-medium border border-amber-500/30"
          >
            {b}
          </span>
        ))}
      </div>
    </div>
  );
}
