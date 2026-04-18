import Link from "next/link";

export default function PublicProfileNotFound() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col items-center justify-center px-4 py-10 sm:px-6">
      <section
        className="w-full rounded-2xl border border-slate-800 bg-slate-900/70 p-6 text-center"
        data-testid="public-page-not-found"
      >
        <h1 className="text-xl font-semibold text-white">Profile not found</h1>
        <p className="mt-2 text-sm text-slate-300">
          This username has not published a bio page yet.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-500"
        >
          Create a new bio page
        </Link>
      </section>
    </main>
  );
}