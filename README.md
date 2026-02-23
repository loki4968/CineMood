# CineMood - Movie Recommendation Web App

A modern, Netflix-style movie recommendation web app that helps you discover movies based on your mood, preferred language, and favorite genres.

## Features

- **Mood-Based Recommendations**: Select from Happy, Sad, Thriller, Romantic, Action, or Comedy moods
- **Multi-Language Support**: Browse movies in English, Hindi, Telugu, Tamil, or Korean
- **Genre Filtering**: Filter by Action, Comedy, Horror, Romance, Sci-Fi, or Thriller
- **Movie Search**: Search for any movie by title
- **Detailed Movie Information**: View comprehensive details including:
  - Movie poster and backdrop
  - Overview and synopsis
  - TMDB rating
  - IMDb rating
  - Rotten Tomatoes rating
  - Release date and runtime
  - Cast information
  - YouTube trailer embed
  - Link to Google reviews
- **User Features** (requires login):
  - Add movies to Favorites
  - Create a Watchlist
  - View and manage your saved movies
- **Google Authentication**: Secure sign-in with Google OAuth
- **Responsive Design**: Works beautifully on mobile and desktop
- **Dark Netflix-Style Theme**: Modern, attractive UI with smooth animations

## Setup Instructions

### 1. Get Your API Keys

#### TMDB API Key
1. Go to [TMDB](https://www.themoviedb.org/)
2. Create a free account
3. Navigate to Settings > API
4. Request an API key (choose "Developer" option)
5. Copy your API key

#### OMDb API Key
1. Go to [OMDb API](https://www.omdbapi.com/apikey.aspx)
2. Select the free tier
3. Enter your email and verify
4. Copy your API key from the confirmation email

### 2. Configure Supabase

The database is already set up with the necessary tables. You need to:

1. Configure Google OAuth in Supabase:
   - Go to your Supabase project dashboard
   - Navigate to Authentication > Providers
   - Enable Google provider
   - Add your Google OAuth credentials (Client ID and Secret)
   - Add your site URL to the allowed redirect URLs

2. Get your Supabase credentials:
   - Project URL: Found in Settings > API
   - Anon Key: Found in Settings > API

### 3. Set Up Environment Variables

Edit the `.env` file in the project root with your actual values:

```
VITE_SUPABASE_URL=your_actual_supabase_url
VITE_SUPABASE_ANON_KEY=your_actual_supabase_anon_key
VITE_TMDB_API_KEY=your_actual_tmdb_api_key
VITE_OMDB_API_KEY=your_actual_omdb_api_key
```

### 4. Install Dependencies

```bash
npm install
```

### 5. Run the Application

The development server starts automatically. If you need to start it manually:

```bash
npm run dev
```

## Usage Guide

### Discovering Movies
1. Select your current mood from the available options
2. Choose your preferred language
3. Select a genre
4. Browse the recommended movies that appear

### Searching for Movies
1. Click the "Search" button in the header
2. Type the movie name in the search bar
3. Press Enter or click the Search button

### Viewing Movie Details
- Click on any movie card to see detailed information
- Watch the trailer directly in the modal
- View ratings from TMDB, IMDb, and Rotten Tomatoes
- See the cast and crew information

### Managing Your Collection (Login Required)
1. Click "Sign In" and authenticate with Google
2. Click the heart icon to add movies to Favorites
3. Click the list icon to add movies to your Watchlist
4. Access your collections from the header menu

## Technologies Used

- React 18 with TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- Supabase for backend and authentication
- TMDB API for movie data
- OMDb API for additional ratings
- Lucide React for icons

## Project Structure

```
src/
├── components/          # React components
│   ├── Header.tsx
│   ├── FilterSection.tsx
│   ├── SearchSection.tsx
│   ├── MovieCard.tsx
│   ├── MovieDetail.tsx
│   └── MovieGrid.tsx
├── contexts/           # React contexts
│   └── AuthContext.tsx
├── hooks/              # Custom hooks
│   ├── useFavorites.ts
│   └── useWatchlist.ts
├── lib/                # Configuration and types
│   ├── supabase.ts
│   └── database.types.ts
├── services/           # API services
│   ├── tmdb.ts
│   └── omdb.ts
└── App.tsx             # Main app component
```

## Database Schema

The app uses two main tables:
- `favorites`: Stores user's favorite movies
- `watchlist`: Stores movies user wants to watch later

Both tables have Row Level Security enabled to ensure users can only access their own data.

## Troubleshooting

**Movies not loading**: Check that your TMDB API key is valid and properly set in the .env file

**Ratings not showing**: Verify your OMDb API key is active (free tier has limited requests)

**Can't sign in**: Ensure Google OAuth is properly configured in Supabase dashboard

**Build errors**: Run `npm install` to ensure all dependencies are installed

## License

This project is open source and available for personal and educational use.
