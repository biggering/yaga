import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../lib/routes';

export function NotFoundPage() {
  useEffect(() => {
    document.title = 'Page Not Found — yaga.xyz';
  }, []);

  return (
    <main className="max-w-2xl mx-auto px-4 py-12 text-center space-y-4">
      <h1 className="font-serif-notebook text-3xl font-bold text-[var(--text)]">
        Page Not Found
      </h1>
      <p className="text-sm sm:text-base text-[var(--muted)]">
        That notebook page doesn&apos;t exist yet.
      </p>
      <div>
        <Link
          to={ROUTES.songbook}
          className="min-h-[44px] px-5 inline-flex items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--accent-bg)] text-[var(--accent-text)] text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
        >
          ← Back to Songbook
        </Link>
      </div>
    </main>
  );
}
