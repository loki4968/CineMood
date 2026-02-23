# Quick Setup Guide for CineMood

Follow these steps to get your CineMood app running:

## Step 1: Get TMDB API Key (2 minutes)
1. Visit https://www.themoviedb.org/signup
2. Create a free account
3. Go to Settings > API section
4. Click "Create" and select "Developer"
5. Fill in the required information
6. Copy your API Key (v3 auth)

## Step 2: Get OMDb API Key (1 minute)
1. Visit https://www.omdbapi.com/apikey.aspx
2. Select "FREE" (1,000 daily requests)
3. Enter your email address
4. Check your email for the API key
5. Click the activation link in the email

## Step 3: Configure Supabase Google OAuth (3 minutes)
1. Go to your Supabase project dashboard
2. Click on "Authentication" in the sidebar
3. Click on "Providers" tab
4. Find "Google" and toggle it ON
5. You'll need to create Google OAuth credentials:
   - Go to https://console.cloud.google.com/
   - Create a new project (or select existing)
   - Enable Google+ API
   - Go to "Credentials" tab
   - Create OAuth 2.0 Client ID
   - Add authorized redirect URI: `https://[YOUR-PROJECT-REF].supabase.co/auth/v1/callback`
6. Copy Client ID and Client Secret to Supabase
7. Save the configuration

## Step 4: Update Environment Variables
Open the `.env` file and update with your actual values:

```bash
# Your Supabase URL (from Supabase Dashboard > Settings > API)
VITE_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co

# Your Supabase Anon Key (from Supabase Dashboard > Settings > API)
VITE_SUPABASE_ANON_KEY=your_anon_key_here

# Your TMDB API Key (from themoviedb.org)
VITE_TMDB_API_KEY=your_tmdb_key_here

# Your OMDb API Key (from omdbapi.com)
VITE_OMDB_API_KEY=your_omdb_key_here
```

## Step 5: Run the App
The development server should already be running. If not:

```bash
npm install
npm run dev
```

Open your browser to the URL shown in the terminal (usually http://localhost:5173)

## Quick Test Checklist
- [ ] Can you see the CineMood homepage with mood/language/genre selectors?
- [ ] Do movies appear when you select preferences?
- [ ] Can you click on a movie to see details?
- [ ] Can you search for movies?
- [ ] Can you sign in with Google?
- [ ] After signing in, can you add movies to favorites/watchlist?

## Common Issues

**Issue**: "Movies not loading"
- **Solution**: Check your TMDB API key is correct in .env file
- Make sure you're using the API Key (v3 auth), not the API Read Access Token

**Issue**: "IMDb/Rotten Tomatoes ratings show N/A"
- **Solution**: Check your OMDb API key is activated (check your email)
- Free tier has 1,000 requests per day limit

**Issue**: "Sign In button doesn't work"
- **Solution**: Verify Google OAuth is configured in Supabase
- Check that redirect URLs are properly set

**Issue**: "Environment variables not working"
- **Solution**: Restart the dev server after changing .env file
- Make sure variable names start with `VITE_`

## Need Help?
If you encounter any issues:
1. Check the browser console for error messages
2. Verify all API keys are correctly set in .env
3. Ensure you've saved the .env file after making changes
4. Try restarting the development server

Enjoy using CineMood!
