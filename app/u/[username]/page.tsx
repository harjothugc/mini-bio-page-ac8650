import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";

type PublicPageResponse = {
  username: string;
  links: Array<{
    label: string;
    url: string;
  }>;
};

function toAbsoluteUrl(url: string): string {
  if (/^https?:\/\//i.test(url)) return url;
  return `https://${url}`;
}

async function getPublicPage(username: string): Promise<PublicPageResponse | null> {
  const reqHeaders = headers();
  const host =
    reqHeaders.get("x-forwarded-host") ??
    reqHeaders.get("host") ??
    "localhost:3000";
  const protocol =
    reqHeaders.get("x-forwarded-proto") ?? (host.includes("localhost") ? "http" : "https");
  const baseUrl = `${protocol}://${host}`;

  const response = await fetch(`${baseUrl}/api/pages/${encodeURIComponent(username)}`, {
    method: "GET",
    cache: "no-store",
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error("Unable to load this profile right now.");
  }

  return (await response.json()) as PublicPageResponse;
}

export default async function PublicProfilePage({
  params,
}: {
  params: { username: string };
}) {
  let username = params.username;
  try {
    username = decodeURIComponent(params.username);
  } catch {
    username = params.username;
  }

  if (!username?.trim()) {
    notFound();
  }

  const page = await getPublicPage(username.trim());
  if (!page) {
    notFound();
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col px-4 py-10 sm:px-6">
      <Link
        href="/"
        className="mb-6 inline-flex w-fit items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/60 px-3 py-2 text-xs text-slate-300 hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Create your own page
      </Link>

      <section
        className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 sm:p-8"
        data-testid="public-page-container"
      >
        <p className="text-xs uppercase tracking-wider text-violet-300">Mini Bio Page</p>
        <h1
          className="mt-2 text-3xl font-semibold tracking-tight text-white"
          data-testid="public-page-username"
        >
          @{page.username}
        </h1>
        <p className="mt-2 text-sm text-slate-300">
          All important links in one place.
        </p>

        <div className="mt-6 space-y-3" data-testid="public-links-list">
          {page.links.length > 0 ? (
            page.links.map((item, index) => (
              <a
                key={`${item.label}-${index}`}
                href={toAbsoluteUrl(item.url)}
                target="_blank"
                rel="noreferrer noopener"
                data-testid={`public-link-${index}`}
                className="group flex items-center justify-between rounded-xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-sm text-slate-100 transition hover:border-violet-500/50 hover:bg-slate-900"
              >
                <span className="font-medium">{item.label}</span>
                <ExternalLink className="h-4 w-4 text-slate-400 transition group-hover:text-violet-300" />
              </a>
            ))
          ) : (
            <div className="rounded-xl border border-slate-700 bg-slate-950/60 px-4 py-3 text-sm text-slate-400">
              This profile has no links yet.
            </div>
          )}
        </div>
      </section>
    </main>
  );
}