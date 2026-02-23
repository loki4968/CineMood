const OMDB_API_KEY = import.meta.env.VITE_OMDB_API_KEY;
const OMDB_BASE_URL = 'https://www.omdbapi.com';

export interface OMDBRatings {
  imdbRating: string;
  rottenTomatoes: string;
}

export async function getOMDBRatings(movieTitle: string, year?: string): Promise<OMDBRatings> {
  try {
    const params = new URLSearchParams({
      apikey: OMDB_API_KEY,
      t: movieTitle
    });

    if (year) {
      params.append('y', year.split('-')[0]);
    }

    const response = await fetch(`${OMDB_BASE_URL}?${params}`);
    const data = await response.json();

    if (data.Response === 'False') {
      return { imdbRating: 'N/A', rottenTomatoes: 'N/A' };
    }

    const rtRating = data.Ratings?.find((r: { Source: string }) =>
      r.Source === 'Rotten Tomatoes'
    );

    return {
      imdbRating: data.imdbRating || 'N/A',
      rottenTomatoes: rtRating?.Value || 'N/A'
    };
  } catch (error) {
    console.error('Error fetching OMDb ratings:', error);
    return { imdbRating: 'N/A', rottenTomatoes: 'N/A' };
  }
}
