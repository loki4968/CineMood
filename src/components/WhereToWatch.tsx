import { useState, useEffect } from 'react';
import { Play } from 'lucide-react';
import { getWatchProviders, getProviderLogoUrl, type WatchProvider } from '../services/tmdb';

const DEFAULT_REGION = 'IN';

interface WhereToWatchProps {
  movieId: number;
  title: string;
  year?: string;
}

function ProviderCard({
  provider,
  typeLabel,
  typeBadgeClass,
  watchUrl,
}: {
  provider: WatchProvider;
  typeLabel: string;
  typeBadgeClass: string;
  watchUrl: string;
}) {
  return (
    <a
      href={watchUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-center gap-3 rounded-xl bg-gray-800/80 dark:bg-gray-800/80 border border-gray-700 dark:border-gray-700 p-3 hover:border-red-500/40 hover:bg-gray-800 dark:hover:bg-gray-700/80 transition-all duration-300"
    >
      <div className="w-12 h-12 rounded-xl overflow-hidden bg-gray-900 dark:bg-gray-900 flex-shrink-0 ring-2 ring-gray-700 dark:ring-gray-600 group-hover:ring-red-500/30 transition-all">
        <img
          src={getProviderLogoUrl(provider.logo_path)}
          alt={provider.provider_name}
          className="w-full h-full object-contain"
        />
      </div>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-gray-100 dark:text-gray-100 truncate">
          {provider.provider_name}
        </p>
        <span className={`inline-block mt-0.5 px-2 py-0.5 rounded text-xs font-medium ${typeBadgeClass}`}>
          {typeLabel}
        </span>
      </div>
      <span className="flex items-center gap-1 text-sm text-red-500 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
        <Play size={16} />
        Watch
      </span>
    </a>
  );
}

function Section({
  title,
  providers,
  typeLabel,
  typeBadgeClass,
  movieTitle,
  year,
  tmdbLink,
}: {
  title: string;
  providers: WatchProvider[];
  typeLabel: string;
  typeBadgeClass: string;
  movieTitle: string;
  year?: string;
  tmdbLink: string | null;
}) {
  if (providers.length === 0) return null;
  const query = year ? `${movieTitle} ${year} watch online` : `${movieTitle} watch online`;
  return (
    <div className="mb-6">
      <h3 className="text-sm font-semibold text-gray-400 dark:text-gray-400 uppercase tracking-wider mb-3">
        {title}
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {providers.map((p) => {
          const watchUrl = tmdbLink || `https://www.google.com/search?q=${encodeURIComponent(query + ' ' + p.provider_name)}`;
          return (
            <ProviderCard
              key={p.provider_id}
              provider={p}
              typeLabel={typeLabel}
              typeBadgeClass={typeBadgeClass}
              watchUrl={watchUrl}
            />
          );
        })}
      </div>
    </div>
  );
}

export default function WhereToWatch({ movieId, title, year }: WhereToWatchProps) {
  const [data, setData] = useState<Awaited<ReturnType<typeof getWatchProviders>>>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getWatchProviders(movieId, DEFAULT_REGION)
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [movieId]);

  if (loading) {
    return (
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-3 text-gray-100 dark:text-gray-100">Where to Watch</h2>
        <div className="flex items-center gap-2 text-gray-500">
          <div className="w-5 h-5 rounded-full border-2 border-red-500 border-t-transparent animate-spin" />
          <span className="text-sm">Checking availability...</span>
        </div>
      </div>
    );
  }

  const hasAny = data && (data.flatrate.length > 0 || data.rent.length > 0 || data.buy.length > 0);

  if (!hasAny) {
    return (
      <div className="mb-6">
        <h2 className="text-xl font-semibold mb-3 text-gray-100 dark:text-gray-100">Where to Watch</h2>
        <p className="rounded-xl bg-gray-800/50 dark:bg-gray-800/50 border border-gray-700 dark:border-gray-700 px-4 py-4 text-gray-400 dark:text-gray-400 text-sm">
          Not currently available for streaming in your region.
        </p>
      </div>
    );
  }

  return (
    <div className="mb-6">
      <h2 className="text-xl font-semibold mb-4 text-gray-100 dark:text-gray-100">Where to Watch</h2>
      <Section
        title="Streaming Now"
        providers={data!.flatrate}
        typeLabel="Streaming"
        typeBadgeClass="bg-emerald-600/20 text-emerald-400 border border-emerald-500/30"
        movieTitle={title}
        year={year}
        tmdbLink={data!.link}
      />
      <Section
        title="Rent"
        providers={data!.rent}
        typeLabel="Rent"
        typeBadgeClass="bg-amber-600/20 text-amber-400 border border-amber-500/30"
        movieTitle={title}
        year={year}
        tmdbLink={data!.link}
      />
      <Section
        title="Buy"
        providers={data!.buy}
        typeLabel="Buy"
        typeBadgeClass="bg-blue-600/20 text-blue-400 border border-blue-500/30"
        movieTitle={title}
        year={year}
        tmdbLink={data!.link}
      />
    </div>
  );
}
