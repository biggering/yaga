import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../lib/routes';

export function AboutPage() {
  useEffect(() => {
    document.title = 'About — yaga.xyz';
  }, []);

  return (
    <main className="max-w-2xl mx-auto px-4 py-6 space-y-5">
      <Link
        to={ROUTES.songbook}
        className="min-h-[44px] inline-flex items-center text-sm font-semibold text-[var(--muted)] hover:text-[var(--text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded"
      >
        ← Back to Songbook
      </Link>

      <h1 className="font-serif-notebook text-2xl sm:text-3xl font-bold text-[var(--text)]">
        About yaga.xyz
      </h1>

      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-2">
        <h2 className="font-serif-notebook text-lg font-bold text-[var(--text)]">
          What is Yaga?
        </h2>
        <p className="text-sm sm:text-base text-[var(--text)] leading-relaxed">
          &ldquo;Yaga&rdquo; is a playful term of affection coined by my grandfather—jokingly
          meaning a young fool who loves golf, fishing, poker, and all the hobbies my family enjoys.
        </p>
      </section>

      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-2">
        <h2 className="font-serif-notebook text-lg font-bold text-[var(--text)]">
          How This Site Works
        </h2>
        <p className="text-sm sm:text-base text-[var(--text)] leading-relaxed">
          This is Caden&apos;s personal playground for learning agentic development. Right now
          it opens straight into a mobile-first Guitar Songbook with chords, practice notes, and
          favorite YouTube tutorials—maintained cleanly as Markdown files in Git.
        </p>
      </section>

      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-2">
        <h2 className="font-serif-notebook text-lg font-bold text-[var(--text)]">
          Future Mini-Apps
        </h2>
        <p className="text-sm sm:text-base text-[var(--text)] leading-relaxed">
          Coming soon: small custom tools and experiments built just for fun, right alongside the
          Songbook.
        </p>
      </section>
    </main>
  );
}
