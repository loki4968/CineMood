import { useEffect, useState, useMemo, useRef } from 'react';
import { Flame, Hash, Youtube, Newspaper, ExternalLink, ThumbsUp, Eye, TrendingUp } from 'lucide-react';
import type { TMDBMovieDetails } from '../services/tmdb';
import { analyzeSentiment } from '../services/gemini';

const YOUTUBE_API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY as string | undefined;
const YOUTUBE_SEARCH_URL = 'https://www.googleapis.com/youtube/v3/search';
const YOUTUBE_VIDEOS_URL = 'https://www.googleapis.com/youtube/v3/videos';

// Simple in-memory cache for YouTube results (keyed by movie id)
const youtubeCache = new Map<number, YouTubeVideoItem[]>();

export interface YouTubeVideoItem {
  id: string;
  title: string;
  channelTitle: string;
  thumbnail: string;
  viewCount: string;
  likeCount: string;
  publishedAt?: string;
}

export interface NewsItem {
  title: string;
  source: string;
  time: string;
  link: string;
}

interface MoviePulseProps {
  movie: TMDBMovieDetails;
}

function formatCount(num: number): string {
  if (num >= 1e6) return `${(num / 1e6).toFixed(1)}M`;
  if (num >= 1e3) return `${(num / 1e3).toFixed(1)}K`;
  return String(num);
}

function slugForHashtag(title: string): string {
  return title
    .replace(/\s+/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .slice(0, 30) || 'Movie';
}

function slugForInstagram(title: string): string {
  return title
    .replace(/\s+/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toLowerCase()
    .slice(0, 30) || 'movie';
}

export default function MoviePulse({ movie }: MoviePulseProps) {
  const [youtubeVideos, setYoutubeVideos] = useState<YouTubeVideoItem[]>([]);
  const [youtubeLoading, setYoutubeLoading] = useState(true);
  const [youtubeError, setYoutubeError] = useState<string | null>(null);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [newsLoading, setNewsLoading] = useState(true);
  const [newsError, setNewsError] = useState<string | null>(null);
  const [sentiment, setSentiment] = useState<{ sentiment: string; audienceMood: string; trend: string } | null>(null);
  const sentimentRequested = useRef(false);

  const title = movie.title;
  const hypeScore = Math.round((movie.vote_average || 0) * 10);
  const hypePercent = Math.min(100, Math.max(0, hypeScore));

  const hashtags = useMemo(() => {
    const base = slugForHashtag(title);
    return [
      `#${base}`,
      `#${base}Movie`,
      `#${base}Review`,
      `#${base}Trailer`,
      `#${base}Fans`,
    ];
  }, [title]);

  // AI sentiment: call once when we have data (avoids duplicate requests when YouTube/news load at different times)
  useEffect(() => {
    if (youtubeVideos.length === 0 && news.length === 0) return;
    if (sentimentRequested.current) return;
    sentimentRequested.current = true;
    const titles = youtubeVideos.map((v) => v.title);
    const headlines = news.map((n) => n.title);
    analyzeSentiment(titles, headlines).then(setSentiment);
  }, [youtubeVideos, news]);

  // Fetch YouTube review videos (with cache)
  useEffect(() => {
    const cached = youtubeCache.get(movie.id);
    if (cached) {
      setYoutubeVideos(cached);
      setYoutubeLoading(false);
      return;
    }
    if (!YOUTUBE_API_KEY) {
      setYoutubeError('YouTube API key not configured. Add VITE_YOUTUBE_API_KEY to .env');
      setYoutubeLoading(false);
      return;
    }

    let cancelled = false;
    setYoutubeLoading(true);
    setYoutubeError(null);

    const query = `${title} movie review`;
    const searchUrl = `${YOUTUBE_SEARCH_URL}?part=snippet&type=video&maxResults=4&q=${encodeURIComponent(query)}&key=${YOUTUBE_API_KEY}`;

    (async () => {
      try {
        const searchRes = await fetch(searchUrl);
        const searchData = await searchRes.json();
        if (cancelled) return;
        if (searchData.error) {
          setYoutubeError(searchData.error?.message || 'YouTube API error');
          setYoutubeLoading(false);
          return;
        }
        const searchItems = (searchData.items || []).filter((i: { id?: { videoId?: string } }) => i.id?.videoId);
        if (searchItems.length === 0) {
          setYoutubeVideos([]);
          setYoutubeLoading(false);
          return;
        }
        const ids = searchItems.map((i: { id: { videoId: string } }) => i.id.videoId);
        const statsRes = await fetch(
          `${YOUTUBE_VIDEOS_URL}?part=statistics&id=${ids.join(',')}&key=${YOUTUBE_API_KEY}`
        );
        const statsData = await statsRes.json();
        if (cancelled) return;
        const statsMap = new Map<string | number, { viewCount: string; likeCount: string }>();
        for (const it of statsData.items || []) {
          statsMap.set(it.id, it.statistics || {});
        }
        const result: YouTubeVideoItem[] = searchItems.map((i: { id: { videoId: string }; snippet: { title: string; channelTitle: string; thumbnails?: { medium?: { url: string } } } }) => {
          const stat = statsMap.get(i.id.videoId) || { viewCount: '0', likeCount: '0' };
          return {
            id: i.id.videoId,
            title: i.snippet?.title || '',
            channelTitle: i.snippet?.channelTitle || '',
            thumbnail: i.snippet?.thumbnails?.medium?.url || '',
            viewCount: stat.viewCount || '0',
            likeCount: stat.likeCount || '0',
          };
        });
        setYoutubeVideos(result);
        youtubeCache.set(movie.id, result);
      } catch (e) {
        if (!cancelled) {
          setYoutubeError(e instanceof Error ? e.message : 'Failed to load YouTube reviews');
          setYoutubeVideos([]);
        }
      } finally {
        if (!cancelled) setYoutubeLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [movie.id, title]);

  // Fetch Google News RSS (use CORS-friendly proxy for RSS)
  useEffect(() => {
    let cancelled = false;
    setNewsLoading(true);
    setNewsError(null);
    const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(title + ' movie')}&hl=en-US&gl=US&ceid=US:en`;
    const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(rssUrl)}`;

    fetch(proxyUrl)
      .then((res) => res.text())
      .then((xmlText) => {
        if (cancelled) return;
        const items: NewsItem[] = [];
        const parser = new DOMParser();
        const doc = parser.parseFromString(xmlText, 'text/xml');
        const itemNodes = doc.querySelectorAll('channel item');
        for (let i = 0; i < Math.min(5, itemNodes.length); i++) {
          const el = itemNodes[i];
          const titleEl = el.querySelector('title');
          const linkEl = el.querySelector('link');
          const sourceEl = el.querySelector('source');
          const pubEl = el.querySelector('pubDate');
          items.push({
            title: titleEl?.textContent?.replace(/<[^>]+>/g, '').trim() || 'No title',
            source: sourceEl?.getAttribute('url') || sourceEl?.textContent || 'Unknown',
            time: pubEl?.textContent || '',
            link: linkEl?.textContent?.trim() || '#',
          });
        }
        setNews(items);
      })
      .catch(() => {
        if (!cancelled) {
          setNewsError('Could not load news. Try again later.');
          setNews([]);
        }
      })
      .finally(() => {
        if (!cancelled) setNewsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [title]);

  const totalEngagement = useMemo(() => {
    let total = 0;
    for (const v of youtubeVideos) {
      total += parseInt(v.viewCount, 10) || 0;
      total += parseInt(v.likeCount, 10) || 0;
    }
    return total;
  }, [youtubeVideos]);

  const engagementLevel = totalEngagement >= 1e6 ? 'High' : totalEngagement >= 1e5 ? 'Medium' : 'Low';
  const instagramTag = slugForInstagram(title);

  const socialLinks = [
    {
      label: 'View on X',
      url: `https://twitter.com/search?q=${encodeURIComponent(title + ' movie')}`,
      icon: '𝕏',
    },
    {
      label: 'Instagram',
      url: `https://www.instagram.com/explore/tags/${instagramTag}/`,
      icon: '📷',
    },
    {
      label: 'YouTube',
      url: `https://www.youtube.com/results?search_query=${encodeURIComponent(title + ' review')}`,
      icon: '▶',
    },
    {
      label: 'Google reviews',
      url: `https://www.google.com/search?q=${encodeURIComponent(title + ' movie reviews')}`,
      icon: '🔍',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hype Meter */}
      <div className="rounded-2xl bg-gray-800/50 backdrop-blur border border-gray-700/50 p-6 shadow-xl">
        <div className="flex items-center gap-2 mb-3">
          <Flame className="text-orange-500 w-6 h-6" />
          <h3 className="text-lg font-bold text-white">Hype Meter</h3>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex-1 h-4 bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-orange-500 via-red-500 to-rose-500 bg-[length:200%_100%] animate-[shimmer_2s_ease-in-out_infinite]"
              style={{ width: `${hypePercent}%`, transition: 'width 0.8s ease-out' }}
            />
          </div>
          <span className="text-2xl font-bold text-white tabular-nums">{hypePercent}%</span>
        </div>
        <p className="text-gray-400 text-sm mt-2">Based on TMDB rating ({movie.vote_average?.toFixed(1) ?? '—'}/10)</p>
      </div>

      {/* Hashtags */}
      <div className="rounded-2xl bg-gray-800/50 backdrop-blur border border-gray-700/50 p-6 shadow-xl">
        <div className="flex items-center gap-2 mb-3">
          <Hash className="text-red-500 w-6 h-6" />
          <h3 className="text-lg font-bold text-white">Dynamic Hashtags</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {hashtags.map((tag) => (
            <span
              key={tag}
              className="px-4 py-2 rounded-xl bg-gray-700/80 hover:bg-gray-600/80 text-gray-200 text-sm font-medium transition-colors cursor-default border border-gray-600/50"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* YouTube Reviews */}
      <div className="rounded-2xl bg-gray-800/50 backdrop-blur border border-gray-700/50 p-6 shadow-xl">
        <div className="flex items-center gap-2 mb-4">
          <Youtube className="text-red-600 w-6 h-6" />
          <h3 className="text-lg font-bold text-white">YouTube Reviews</h3>
        </div>
        {youtubeLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="rounded-xl bg-gray-700/50 animate-pulse overflow-hidden">
                <div className="aspect-video bg-gray-700" />
                <div className="p-3 space-y-2">
                  <div className="h-4 bg-gray-700 rounded w-3/4" />
                  <div className="h-3 bg-gray-700 rounded w-1/2" />
                  <div className="h-3 bg-gray-700 rounded w-1/3" />
                </div>
              </div>
            ))}
          </div>
        )}
        {!youtubeLoading && youtubeError && (
          <p className="text-red-400 text-sm py-4">{youtubeError}</p>
        )}
        {!youtubeLoading && !youtubeError && youtubeVideos.length > 0 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {youtubeVideos.map((v) => (
                <a
                  key={v.id}
                  href={`https://www.youtube.com/watch?v=${v.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group rounded-xl bg-gray-900/80 border border-gray-700 overflow-hidden hover:border-red-500/50 transition-all"
                >
                  <div className="relative aspect-video bg-gray-800">
                    <img src={v.thumbnail} alt="" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors" />
                  </div>
                  <div className="p-3">
                    <p className="text-gray-100 font-medium line-clamp-2 text-sm mb-1">{v.title}</p>
                    <p className="text-gray-500 text-xs mb-2">{v.channelTitle}</p>
                    <div className="flex items-center gap-3 text-xs text-gray-400">
                      <span className="flex items-center gap-1">
                        <Eye size={14} /> {formatCount(parseInt(v.viewCount, 10))}
                      </span>
                      <span className="flex items-center gap-1">
                        <ThumbsUp size={14} /> {formatCount(parseInt(v.likeCount, 10))}
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1 mt-2 text-red-400 text-xs font-medium">
                      <ExternalLink size={12} /> Open on YouTube
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </>
        )}
        {!youtubeLoading && !youtubeError && youtubeVideos.length === 0 && (
          <p className="text-gray-500 text-sm">No review videos found.</p>
        )}
      </div>

      {/* Sentiment (AI) */}
      {sentiment && (
        <div className="rounded-2xl bg-gray-800/50 backdrop-blur border border-gray-700/50 p-6 shadow-xl">
          <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
            <TrendingUp className="text-amber-500 w-6 h-6" />
            Public buzz (AI)
          </h3>
          <div className="flex flex-wrap gap-4">
            <span className="px-3 py-1.5 rounded-lg bg-gray-700/80 text-gray-200 text-sm">
              Sentiment: <strong>{sentiment.sentiment}</strong>
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-gray-700/80 text-gray-200 text-sm">
              Audience: <strong>{sentiment.audienceMood}</strong>
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-gray-700/80 text-gray-200 text-sm">
              Trend: <strong>{sentiment.trend}</strong>
            </span>
          </div>
        </div>
      )}

      {/* Engagement Score */}
      {youtubeVideos.length > 0 && (
        <div className="rounded-2xl bg-gray-800/50 backdrop-blur border border-gray-700/50 p-6 shadow-xl">
          <h3 className="text-lg font-bold text-white mb-3">Engagement Level</h3>
          <div className="flex items-center gap-4 flex-wrap">
            <span
              className={`inline-flex items-center px-4 py-2 rounded-xl font-semibold text-sm animate-pulse ${
                engagementLevel === 'High'
                  ? 'bg-green-500/20 text-green-400 border border-green-500/40'
                  : engagementLevel === 'Medium'
                  ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/40'
                  : 'bg-gray-500/20 text-gray-400 border border-gray-500/40'
              }`}
            >
              ⭐ {engagementLevel} (total views + likes: {formatCount(totalEngagement)})
            </span>
          </div>
        </div>
      )}

      {/* Google News */}
      <div className="rounded-2xl bg-gray-800/50 backdrop-blur border border-gray-700/50 p-6 shadow-xl">
        <div className="flex items-center gap-2 mb-4">
          <Newspaper className="text-amber-500 w-6 h-6" />
          <h3 className="text-lg font-bold text-white">Google News</h3>
        </div>
        {newsLoading && (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-20 rounded-xl bg-gray-700/50 animate-pulse" />
            ))}
          </div>
        )}
        {!newsLoading && newsError && (
          <p className="text-amber-400/80 text-sm">{newsError}</p>
        )}
        {!newsLoading && !newsError && news.length > 0 && (
          <div className="space-y-3">
            {news.map((item, i) => (
              <a
                key={i}
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-xl bg-gray-900/60 border border-gray-700 p-4 hover:border-amber-500/40 transition-colors"
              >
                <p className="text-gray-100 font-medium line-clamp-2 text-sm">{item.title}</p>
                <p className="text-gray-500 text-xs mt-1">
                  {item.source} {item.time && ` · ${item.time}`}
                </p>
                <span className="inline-flex items-center gap-1 mt-2 text-amber-400/90 text-xs">
                  <ExternalLink size={12} /> Read article
                </span>
              </a>
            ))}
          </div>
        )}
        {!newsLoading && !newsError && news.length === 0 && (
          <p className="text-gray-500 text-sm">No news articles found.</p>
        )}
      </div>

      {/* Social Buzz Buttons */}
      <div className="rounded-2xl bg-gray-800/50 backdrop-blur border border-gray-700/50 p-6 shadow-xl">
        <h3 className="text-lg font-bold text-white mb-4">Social Buzz</h3>
        <div className="flex flex-wrap gap-3">
          {socialLinks.map(({ label, url, icon }) => (
            <a
              key={label}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-700/80 hover:bg-gray-600 text-gray-200 text-sm font-medium transition-colors border border-gray-600/50"
            >
              <span>{icon}</span>
              {label}
              <ExternalLink size={14} />
            </a>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes shimmer {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
      `}</style>
    </div>
  );
}
