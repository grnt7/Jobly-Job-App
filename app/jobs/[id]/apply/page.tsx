"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "convex/react";
import { useUser, SignInButton } from "@clerk/nextjs";
import { api } from "../../../../convex/_generated/api";
import { Id } from "../../../../convex/_generated/dataModel";

export default function ApplyToJobPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const jobId = id as Id<"jobs">;
  const job = useQuery(api.jobs.getPublishedJob, { jobId });
  const applyToJob = useMutation(api.applications.applyToJob);
  const { user, isLoaded: userLoaded } = useUser();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!userLoaded || !user) return;
    const full =
      user.fullName?.trim() ||
      [user.firstName, user.lastName].filter(Boolean).join(" ").trim();
    setName((n) => n || full);
    setEmail((e) => e || user.primaryEmailAddress?.emailAddress || "");
  }, [userLoaded, user]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await applyToJob({
        jobId,
        name: name.trim(),
        email: email.trim(),
        coverLetter: coverLetter.trim() || undefined,
      });
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  if (job === undefined) {
    return (
      <div className="mx-auto max-w-xl px-4 py-8">
        <p className="text-sm text-slate-500">Loading…</p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="mx-auto max-w-xl px-4 py-8">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          This job isn&apos;t accepting applications (unpublished or removed).
        </p>
        <Link
          href="/jobs"
          className="mt-4 inline-block text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
        >
          ← Back to open roles
        </Link>
      </div>
    );
  }

  if (success) {
    return (
      <div className="mx-auto max-w-xl px-4 py-8">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 dark:border-emerald-900/50 dark:bg-emerald-950/30">
          <h1 className="text-lg font-semibold text-emerald-900 dark:text-emerald-100">
            Application sent
          </h1>
          <p className="mt-2 text-sm text-emerald-800 dark:text-emerald-200">
            Thanks for applying to <span className="font-medium">{job.title}</span>.
            The employer may reach out using the email you provided.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={`/jobs/${jobId}`}
              className="inline-flex rounded-md border border-emerald-700 px-4 py-2 text-sm font-medium text-emerald-900 hover:bg-emerald-100 dark:border-emerald-600 dark:text-emerald-100 dark:hover:bg-emerald-900/40"
            >
              View job posting
            </Link>
            <Link
              href="/jobs"
              className="inline-flex rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500"
            >
              Browse more jobs
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <nav className="mb-6 text-sm text-slate-600 dark:text-slate-400">
        <Link href="/" className="hover:text-foreground hover:underline">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link href="/jobs" className="hover:text-foreground hover:underline">
          Jobs
        </Link>
        <span className="mx-2">/</span>
        <Link
          href={`/jobs/${jobId}`}
          className="hover:text-foreground hover:underline"
        >
          {job.title}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">Apply</span>
      </nav>

      <Link
        href={`/jobs/${jobId}`}
        className="text-sm text-slate-600 hover:underline dark:text-slate-300"
      >
        ← Back to job
      </Link>

      <h1 className="mt-4 text-2xl font-semibold tracking-tight">
        Apply for {job.title}
      </h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
        {job.location}
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        {error && (
          <p className="rounded-md bg-red-50 p-3 text-sm text-red-800 dark:bg-red-900/30 dark:text-red-200">
            {error}
          </p>
        )}

        <div>
          <label htmlFor="apply-name" className="block text-sm font-medium">
            Full name
          </label>
          <input
            id="apply-name"
            type="text"
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
          />
        </div>

        <div>
          <label htmlFor="apply-email" className="block text-sm font-medium">
            Email
          </label>
          <input
            id="apply-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
          />
        </div>

        <div>
          <label htmlFor="apply-cover" className="block text-sm font-medium">
            Cover letter{" "}
            <span className="font-normal text-slate-500">(optional)</span>
          </label>
          <textarea
            id="apply-cover"
            rows={6}
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            placeholder="Why are you a great fit?"
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-foreground px-4 py-2 text-sm font-semibold text-background hover:opacity-90 disabled:opacity-60"
          >
            {saving ? "Submitting…" : "Submit application"}
          </button>
          <Link
            href={`/jobs/${jobId}`}
            className="text-sm text-slate-600 hover:underline dark:text-slate-400"
          >
            Cancel
          </Link>
        </div>

        {!userLoaded ? null : !user ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            You can apply without an account.{" "}
            <SignInButton mode="modal">
              <button
                type="button"
                className="font-medium text-foreground underline hover:opacity-80"
              >
                Sign in
              </button>
            </SignInButton>{" "}
            to link this application to your profile.
          </p>
        ) : (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Signed in — your application will be associated with your account.
          </p>
        )}
      </form>
    </div>
  );
}
