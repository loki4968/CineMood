const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 4000;

app.use(cors());

// NOTE: This key is only used on the server-side proxy, never exposed to the browser.
// For production, read this from an environment variable instead.
const TMDB_API_KEY = '66ca87e9be69c1a6cf8329098f5e5bc6';

// Use the built-in fetch if available, otherwise use node-fetch
const fetch =
  global.fetch ||
  ((...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args)));

app.use('/tmdb', async (req, res) => {
  // When mounted at /tmdb, req.path will be like "/discover/movie"
  const tmdbPath = req.path.replace(/^\//, ''); // "discover/movie"

  // Build query string from the original request and inject our API key
  const query = new URLSearchParams({
    ...req.query,
    api_key: TMDB_API_KEY,
  }).toString();

  const url = `https://api.themoviedb.org/3/${tmdbPath}?${query}`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      const text = await response.text();
      console.error('TMDB proxy error:', response.status, text);
      return res
        .status(response.status)
        .json({ error: 'TMDB API error', status: response.status, body: text });
    }

    const data = await response.json();
    res.json(data);
  } catch (err) {
    console.error('TMDB proxy request failed:', err);
    res.status(500).json({ error: 'Failed to fetch from TMDB', details: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`TMDB Proxy running at http://localhost:${PORT}`);
});