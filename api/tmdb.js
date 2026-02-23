/**
 * Vercel serverless proxy for TMDB API.
 * Keeps the API key server-side and avoids CORS / connection timeouts from the browser.
 * Set TMDB_API_KEY in Vercel project Environment Variables.
 */
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.TMDB_API_KEY || process.env.VITE_TMDB_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'TMDB API key not configured' });
  }

  const path = req.query.path;
  if (!path || typeof path !== 'string') {
    return res.status(400).json({ error: 'Missing or invalid path (e.g. path=discover/movie)' });
  }

  const { path: _p, ...rest } = req.query;
  const params = new URLSearchParams({ ...rest, api_key: apiKey });
  const url = `https://api.themoviedb.org/3/${path}?${params.toString()}`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    return res.status(200).json(data);
  } catch (err) {
    console.error('TMDB proxy error:', err.message);
    return res.status(502).json({
      error: 'Failed to fetch from TMDB',
      details: err.message,
    });
  }
}
