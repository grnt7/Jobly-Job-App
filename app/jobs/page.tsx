"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

function formatEmploymentType(employmentType: string) {
  return employmentType
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export default function JobListPage() {
  const jobs = useQuery(api.jobs.listPublishedJobs, { limit: 100 });

  if (jobs === undefined) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">
        <p className="text-sm text-slate-500">Loading jobs…</p>
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <nav className="mb-6 text-sm text-slate-600 dark:text-slate-400">
        <Link href="/" className="hover:text-foreground hover:underline">
          Home
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">Jobs</span>
      </nav>
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        Open roles
      </h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        Browse published listings from organizations on Jobly.
      </p>

      {jobs.length === 0 ? (
        <p className="mt-10 text-sm text-slate-600 dark:text-slate-300">
          No open roles yet. Check back soon, or{" "}
          <Link href="/employer" className="font-medium hover:underline">
            post a job as an employer
          </Link>
          .
        </p>
      ) : (
        <ul className="mt-8 space-y-4">
          {jobs.map((job) => (
            <li
              key={job._id}
              className="rounded-xl border border-slate-200 p-5 transition-colors hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700"
            >
              <Link
                href={`/jobs/${job._id}`}
                className="block font-semibold text-foreground hover:underline"
              >
                {job.title}
              </Link>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {job.location} · {formatEmploymentType(job.employmentType)}
                {job.publishedAt != null && (
                  <span className="text-slate-500">
                    {" "}
                    · Posted{" "}
                    {new Date(job.publishedAt).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                )}
              </p>
              <p className="mt-3 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">
                {job.description}
              </p>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
