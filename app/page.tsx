"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState, useTransition } from "react";
import { Check, Copy, Plus, Sparkles, Trash2 } from "lucide-react";

type LinkDraft = {
  id: string;
  label: string;
  url: string;
};

type PublishResponse = {
  id: string;
  username: string;
  shareUrl: string;
};

const usernamePattern = /^(?=.{3,30}$)[a-z0-9](?:[a-z0-9_-]*[a-z0-9])?$/;

function createLinkDraft(): LinkDraft {
  return {
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random()}`,
    label: "",
    url: "",
  };
}

function normalizeUrl(url: string): string {
  const trimmed = url.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

function isValidUrl(url: string): boolean {
  try {
    const parsed = new URL(normalizeUrl(url));
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function resolveShareUrl(shareUrl: string, username: string): string {
  if (!shareUrl) {
    if (typeof window === "undefined") return `/u/${username}`;
    return `${window.location.origin}/u/${username}`;
  }

  if (/^https?:\/\//i.test(shareUrl)) return shareUrl;

  if (shareUrl.startsWith("/")) {
    if (typeof window === "undefined") return shareUrl;
    return `${window.location.origin}${shareUrl}`;
  }

  if (typeof window === "undefined") return `/${shareUrl}`;
  return `${window.location.origin}/${shareUrl}`;
}

export default function HomePage() {
  const [username, setUsername] = useState("");
  const [links, setLinks] = useState<LinkDraft[]>([createLinkDraft()]);
  const [formError, setFormError] = useState<string | null>(null);
  const [result, setResult] = useState<PublishResponse | null>(null);
  const [copied, setCopied] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPending, startTransition] = useTransition();

  const submitting = isSubmitting || isPending;
  const completedRows = useMemo(
    () => links.filter((l) => l.label.trim() && l.url.trim()).length,
    [links]
  );

  const shareUrl = result ? resolveShareUrl(result.shareUrl, result.username) : "";

  function handleAddLink() {
    setLinks((prev) => [...prev, createLinkDraft()]);
  }

  function handleRemoveLink(id: string) {
    setLinks((prev) => (prev.length === 1 ? prev : prev.filter((row) => row.id !== id)));
  }

  function handleLinkChange(id: string, field: "label" | "url", value: string) {
    setLinks((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );
  }

  async function publishPage(
    preparedUsername: string,
    preparedLinks: Array<{ label: string; url: string }>
  ) {
    try {
      const response = await fetch("/api/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: preparedUsername, links: preparedLinks }),
      });

      if (!response.ok) {
        let message = "We couldn't publish your page right now. Please try again.";
        try {
          const payload = (await response.json()) as { error?: string; message?: string };
          if (payload?.error || payload?.message) {
            message = payload.error ?? payload.message ?? message;
          }
        } catch {
          // Ignore JSON parse errors and use fallback message.
        }
        throw new Error(message);
      }

      const data = (await response.json()) as PublishResponse;
      setResult(data);
      setFormError(null);
    } catch (error) {
      setResult(null);
      setFormError(
        error instanceof Error
          ? error.message
          : "Something went wrong while publishing your page."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setResult(null);
    setCopied(false);

    const cleanUsername = username.trim().toLowerCase();
    if (!usernamePattern.test(cleanUsername)) {
      setFormError(
        "Username must be 3–30 characters, lowercase letters/numbers, and may include - or _."
      );
      return;
    }

    const enteredRows = links
      .map((row) => ({ label: row.label.trim(), url: row.url.trim() }))
      .filter((row) => row.label.length > 0 || row.url.length > 0);

    if (enteredRows.length === 0) {
      setFormError("Add at least one link to publish your bio page.");
      return;
    }

    for (let i = 0; i < enteredRows.length; i += 1) {
      const row = enteredRows[i];
      if (!row.label || !row.url) {
        setFormError(`Link #${i + 1} needs both a label and a URL.`);
        return;
      }
      if (!isValidUrl(row.url)) {
        setFormError(`Link #${i + 1} has an invalid URL.`);
        return;
      }
    }

    const preparedLinks = enteredRows.map((row) => ({
      label: row.label,
      url: normalizeUrl(row.url),
    }));

    startTransition(() => {
      setIsSubmitting(true);
      void publishPage(cleanUsername, preparedLinks);
    });
  }

  async function handleCopyShareUrl() {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setFormError("Could not copy link. You can still copy it manually from the field.");
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col px-4 py-10 sm:px-6 lg:py-14">
      <section className="mb-8 rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-2xl shadow-slate-950/40 sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-300">
          <Sparkles className="h-3.5 w-3.5" />
          Mini Bio Page
        </div>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
          Publish your link-in-bio in under a minute
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-slate-300 sm:text-base">
          Choose a username, add your most important links, and get a shareable public page at{" "}
          <span className="font-medium text-violet-300">/u/yourname</span>.
        </p>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6"
          data-testid="publish-form"
        >
          <div className="space-y-2">
            <label htmlFor="username" className="text-sm font-medium text-slate-100">
              Username
            </label>
            <div className="flex items-center rounded-xl border border-slate-700 bg-slate-950/70 px-3">
              <span className="pr-2 text-sm text-slate-400">mini.bio/u/</span>
              <input
                id="username"
                data-testid="username-input"
                className="h-11 w-full bg-transparent text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="yourname"
                autoComplete="off"
                spellCheck={false}
                disabled={submitting}
              />
            </div>
            <p className="text-xs text-slate-400">
              Lowercase letters and numbers, with optional - or _.
            </p>
          </div>

          <div className="mt-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-medium text-slate-100">Links</h2>
              <button
                type="button"
                data-testid="add-link-button"
                onClick={handleAddLink}
                disabled={submitting}
                className="inline-flex items-center gap-1 rounded-lg border border-violet-500/40 bg-violet-500/15 px-3 py-1.5 text-xs font-medium text-violet-300 transition hover:bg-violet-500/25 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Plus className="h-3.5 w-3.5" />
                Add link
              </button>
            </div>

            <div className="space-y-3">
              {links.map((row, index) => (
                <div
                  key={row.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/60 p-3"
                  data-testid={`link-row-${index}`}
                >
                  <div className="grid gap-2 sm:grid-cols-[1fr_1.2fr_auto] sm:items-end">
                    <div>
                      <label
                        htmlFor={`label-${row.id}`}
                        className="mb-1 block text-xs font-medium text-slate-300"
                      >
                        Label
                      </label>
                      <input
                        id={`label-${row.id}`}
                        data-testid={`link-label-input-${index}`}
                        className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900/60 px-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
                        value={row.label}
                        onChange={(e) => handleLinkChange(row.id, "label", e.target.value)}
                        placeholder="YouTube"
                        disabled={submitting}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`url-${row.id}`}
                        className="mb-1 block text-xs font-medium text-slate-300"
                      >
                        URL
                      </label>
                      <input
                        id={`url-${row.id}`}
                        data-testid={`link-url-input-${index}`}
                        className="h-10 w-full rounded-lg border border-slate-700 bg-slate-900/60 px-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
                        value={row.url}
                        onChange={(e) => handleLinkChange(row.id, "url", e.target.value)}
                        placeholder="https://example.com"
                        disabled={submitting}
                      />
                    </div>
                    <button
                      type="button"
                      data-testid={`remove-link-button-${index}`}
                      onClick={() => handleRemoveLink(row.id)}
                      disabled={submitting || links.length === 1}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 bg-slate-900/60 text-slate-400 transition hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-50"
                      aria-label={`Remove link ${index + 1}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {formError && (
            <div
              className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
              data-testid="publish-error"
            >
              {formError}
            </div>
          )}

          <button
            type="submit"
            data-testid="publish-button"
            disabled={submitting}
            className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-xl bg-violet-600 px-4 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Publishing..." : "Publish page"}
          </button>
        </form>

        <aside className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 sm:p-6">
          <h3 className="text-sm font-medium text-slate-100">Quick status</h3>
          <div className="mt-4 space-y-3 text-sm text-slate-300">
            <p>
              Username:{" "}
              <span className="font-medium text-slate-100">
                {username.trim() ? username.trim() : "not set"}
              </span>
            </p>
            <p>
              Complete links:{" "}
              <span className="font-medium text-slate-100">{completedRows}</span>
            </p>
          </div>

          {result ? (
            <div
              className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4"
              data-testid="publish-result"
            >
              <div className="mb-3 flex items-center gap-2 text-sm font-medium text-emerald-200">
                <Check className="h-4 w-4" />
                Page published successfully
              </div>

              <label className="mb-1 block text-xs text-emerald-100/80" htmlFor="share-url">
                Share URL
              </label>
              <input
                id="share-url"
                readOnly
                value={shareUrl}
                data-testid="share-url-field"
                className="h-10 w-full rounded-lg border border-emerald-500/30 bg-slate-950/60 px-3 text-sm text-emerald-100"
              />

              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  data-testid="copy-share-url-button"
                  onClick={handleCopyShareUrl}
                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/40 bg-emerald-400/10 px-3 py-2 text-xs font-medium text-emerald-200 hover:bg-emerald-400/20"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? "Copied" : "Copy"}
                </button>
                <Link
                  href={`/u/${result.username}`}
                  data-testid="view-public-page-link"
                  className="inline-flex items-center rounded-lg bg-violet-600 px-3 py-2 text-xs font-medium text-white hover:bg-violet-500"
                >
                  View public page
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-xs text-slate-400">
              Publish to receive your shareable page URL.
            </div>
          )}
        </aside>
      </section>
    </main>
  );
}