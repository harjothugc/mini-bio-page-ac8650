"use client";

import Link from "next/link";

export default function PublicProfileError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col items-center justify-center px-4 py-10 sm:px-6">
      <section
        className="w-full rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-center"
        data-testid="public-page-error"
      >
        <h1 className="text-lg font-semibold text-rose-100">Could not load this profile</h1>
        <p className="mt-2 text-sm text-rose-200/90">
          Please try again, or go back and publish a new page.
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <button
            onClick={reset}
            data-testid="retry-public-page-button"
            className="rounded-lg bg-rose-500 px-4 py-2 text-sm font-medium text-white hover:bg-rose-400"
          >
            Try again
          </button>
          <Link
            href="/"
            className="rounded-lg border border-slate-600 bg-slate-900 px-4 py-2 text-sm font-medium text-slate-100 hover:bg-slate-800"
          >
            Go home
          </Link>
        </div>
      </section>
    </main>
  );
}