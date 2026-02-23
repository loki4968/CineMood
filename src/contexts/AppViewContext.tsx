import { createContext, useContext, useState, type ReactNode } from 'react';

type View = 'home' | 'search' | 'favorites' | 'watchlist' | 'recent' | string;

interface AppViewContextValue {
  view: View;
  setView: (v: View) => void;
}

const AppViewContext = createContext<AppViewContextValue | null>(null);

export function AppViewProvider({ children }: { children: ReactNode }) {
  const [view, setView] = useState<View>('home');
  return (
    <AppViewContext.Provider value={{ view, setView }}>
      {children}
    </AppViewContext.Provider>
  );
}

export function useAppView() {
  const ctx = useContext(AppViewContext);
  if (!ctx) return { view: 'home' as View, setView: () => {} };
  return ctx;
}
