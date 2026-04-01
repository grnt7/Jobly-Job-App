"use client";

import { use } from "react";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";

function formatEmploymentType(employmentType: string) {
  return employmentType
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export default function PublicJobPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const jobId = id as Id<"jobs">;
  const job = useQuery(api.jobs.getPublishedJob, { jobId });

  if (job === undefined) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <p className="text-sm text-slate-500">Loading…</p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          This job isn&apos;t available or isn&apos;t published.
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

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <nav className="mb-6 text-sm text-slate-600 dark:text-slate-400">
        <Link href="/" className="hover:text-foreground hover:underline">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link href="/jobs" className="hover:text-foreground hover:underline">
          Jobs
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">Details</span>
      </nav>
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        {job.title}
      </h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        {job.location} · {formatEmploymentType(job.employmentType)}
        {job.publishedAt != null && (
          <span className="text-slate-500">
            {" "}
            · Posted{" "}
            {new Date(job.publishedAt).toLocaleDateString(undefined, {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </span>
        )}
      </p>
      <div className="mt-8 whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-200">
        {job.description}
      </div>
      <div className="mt-10 border-t border-slate-200 pt-6 dark:border-slate-800">
        <Link
          href={`/jobs/${jobId}/apply`}
          className="inline-flex rounded-md bg-foreground px-4 py-2 text-sm font-semibold text-background hover:opacity-90"
        >
          Apply for this role
        </Link>
      </div>
    </main>
  );
}
