import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import CineMoodAI from '../components/CineMoodAI';
import FeedbackButton from '../components/FeedbackButton';
import { AppViewProvider, useAppView } from '../contexts/AppViewContext';

function LayoutInner() {
  const location = useLocation();
  const navigate = useNavigate();
  const { view, setView } = useAppView();
  const path = location.pathname.replace(/^\//, '') || 'home';
  const currentView = path === '' || path === 'home' ? view : path === 'personality' ? 'personality' : path === 'admin-insights' ? 'admin' : path === 'dashboard' ? 'dashboard' : view;

  return (
    <>
      <Header
        currentView={currentView}
        onHomeClick={() => { navigate('/'); setView('home'); }}
        onSearchClick={() => { navigate('/'); setView('search'); }}
        onRecentReleasesClick={() => { navigate('/'); setView('recent'); }}
        onWatchlistClick={() => { navigate('/'); setView('watchlist'); }}
        onFavoritesClick={() => { navigate('/'); setView('favorites'); }}
        onPersonalityClick={() => navigate('/personality')}
        onDashboardClick={() => navigate('/dashboard')}
        recentCount={undefined}
      />
      <Outlet />
      <CineMoodAI />
      <FeedbackButton />
    </>
  );
}

export default function Layout() {
  return (
    <AppViewProvider>
      <LayoutInner />
    </AppViewProvider>
  );
}
