import { useMemo } from 'react';
import { getAnalytics } from '../lib/analytics';
import { BarChart2, Film, MessageCircle, Heart, Search, Users } from 'lucide-react';

export default function AdminInsights() {
  const data = useMemo(() => {
    const a = getAnalytics();
    const moodCounts: Record<string, number> = {};
    let movieClicks = 0;
    let personalityCount = 0;
    let aiChatCount = 0;

    for (const e of a.events) {
      if (e.type === 'mood_search' && e.payload?.mood) {
        moodCounts[String(e.payload.mood)] = (moodCounts[String(e.payload.mood)] || 0) + 1;
      }
      if (e.type === 'movie_click') movieClicks += 1;
      if (e.type === 'personality_complete') personalityCount += 1;
      if (e.type === 'ai_chat') aiChatCount += 1;
    }

    const topMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0];
    return {
      sessions: a.sessions,
      movieClicks,
      personalityCount,
      aiChatCount,
      topMood: topMood ? `${topMood[0]} (${topMood[1]})` : '—',
      moodBreakdown: Object.entries(moodCounts).sort((a, b) => b[1] - a[1]).slice(0, 8),
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-950 pt-24 pb-12 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-2">Admin Insights</h1>
        <p className="text-gray-500 mb-8">Analytics from this device (localStorage). Hidden route for internal use.</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="rounded-2xl bg-gray-900 border border-gray-800 p-6">
            <div className="flex items-center gap-2 text-gray-400 mb-1">
              <Users size={20} />
              <span className="text-sm">Total sessions</span>
            </div>
            <p className="text-3xl font-bold text-white">{data.sessions}</p>
          </div>
          <div className="rounded-2xl bg-gray-900 border border-gray-800 p-6">
            <div className="flex items-center gap-2 text-gray-400 mb-1">
              <Film size={20} />
              <span className="text-sm">Movie clicks</span>
            </div>
            <p className="text-3xl font-bold text-white">{data.movieClicks}</p>
          </div>
          <div className="rounded-2xl bg-gray-900 border border-gray-800 p-6">
            <div className="flex items-center gap-2 text-gray-400 mb-1">
              <BarChart2 size={20} />
              <span className="text-sm">Personality tests</span>
            </div>
            <p className="text-3xl font-bold text-white">{data.personalityCount}</p>
          </div>
          <div className="rounded-2xl bg-gray-900 border border-gray-800 p-6">
            <div className="flex items-center gap-2 text-gray-400 mb-1">
              <MessageCircle size={20} />
              <span className="text-sm">AI chat uses</span>
            </div>
            <p className="text-3xl font-bold text-white">{data.aiChatCount}</p>
          </div>
        </div>

        <div className="rounded-2xl bg-gray-900 border border-gray-800 p-6 mb-6">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Search size={20} />
            Most searched mood
          </h2>
          <p className="text-2xl font-bold text-red-500">{data.topMood}</p>
        </div>

        <div className="rounded-2xl bg-gray-900 border border-gray-800 p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Mood search breakdown</h2>
          <div className="space-y-2">
            {data.moodBreakdown.length === 0 ? (
              <p className="text-gray-500">No mood searches yet.</p>
            ) : (
              data.moodBreakdown.map(([mood, count]) => (
                <div key={mood} className="flex items-center gap-4">
                  <span className="text-gray-300 w-24 capitalize">{mood}</span>
                  <div className="flex-1 h-6 bg-gray-800 rounded overflow-hidden">
                    <div
                      className="h-full bg-red-600 rounded"
                      style={{ width: `${Math.min(100, (count / Math.max(...data.moodBreakdown.map(([, c]) => c))) * 100)}%` }}
                    />
                  </div>
                  <span className="text-gray-400 tabular-nums">{count}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
