import { Link, useLocation } from 'react-router-dom';
import { ROUTES } from '../lib/routes';
import type { ThemeMode } from '../lib/theme';

interface HeaderProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export function Header({ theme, onToggleTheme }: HeaderProps) {
  const { pathname } = useLocation();
  const isSongsActive =
    pathname === '/' || pathname === '/songs' || pathname.startsWith('/songs/');
  const isAboutActive = pathname === '/about' || pathname === '/about/';
  const isDark = theme === 'dark';

  return (
    <header className="sticky top-0 z-20 h-14 border-b border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur-sm">
      <div className="max-w-2xl mx-auto h-full px-4 flex items-center justify-between gap-3">
        <Link
          to={ROUTES.songbook}
          className="font-serif-notebook text-xl font-bold tracking-tight text-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded"
        >
          yaga.xyz
        </Link>

        <nav className="flex items-center gap-1" aria-label="Primary">
          <Link
            to={ROUTES.songbook}
            aria-current={isSongsActive ? 'page' : undefined}
            className={`min-h-[44px] px-3 inline-flex items-center text-sm font-medium rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
              isSongsActive
                ? 'text-[var(--accent)] underline decoration-2 underline-offset-4'
                : 'text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            Songs
          </Link>

          <Link
            to={ROUTES.about}
            aria-current={isAboutActive ? 'page' : undefined}
            className={`min-h-[44px] px-3 inline-flex items-center text-sm font-medium rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
              isAboutActive
                ? 'text-[var(--accent)] underline decoration-2 underline-offset-4'
                : 'text-[var(--muted)] hover:text-[var(--text)]'
            }`}
          >
            About
          </Link>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={isDark}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--surface-alt)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            {isDark ? (
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            ) : (
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>
        </nav>
      </div>
    </header>
  );
}
