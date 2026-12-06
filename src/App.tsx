import { useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Header } from './components/Header';
import { ROUTES } from './lib/routes';
import { getStoredTheme, toggleTheme, type ThemeMode } from './lib/theme';
import { AboutPage } from './pages/AboutPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { SongbookPage } from './pages/SongbookPage';
import { SongDetailPage } from './pages/SongDetailPage';

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => getStoredTheme());
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const handleToggleTheme = () => {
    setTheme((prev) => toggleTheme(prev));
  };

  return (
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--text)]">
      <Header theme={theme} onToggleTheme={handleToggleTheme} />
      <Routes>
        <Route path={ROUTES.songbook} element={<SongbookPage />} />
        <Route path="/songs/:slug" element={<SongDetailPage />} />
        <Route path={ROUTES.about} element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  );
}
