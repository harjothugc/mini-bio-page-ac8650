export default function PublicProfileLoading() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col px-4 py-10 sm:px-6">
      <section
        className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 sm:p-8"
        data-testid="public-page-loading"
      >
        <div className="h-3 w-28 animate-pulse rounded bg-slate-700" />
        <div className="mt-3 h-10 w-52 animate-pulse rounded bg-slate-800" />
        <div className="mt-2 h-4 w-64 animate-pulse rounded bg-slate-800" />
        <div className="mt-6 space-y-3">
          <div className="h-12 animate-pulse rounded-xl bg-slate-800" />
          <div className="h-12 animate-pulse rounded-xl bg-slate-800" />
          <div className="h-12 animate-pulse rounded-xl bg-slate-800" />
        </div>
      </section>
    </main>
  );
}