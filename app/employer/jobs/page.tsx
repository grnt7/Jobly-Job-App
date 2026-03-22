"use client";

import { useAuth } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import Link from "next/link";
import { Protect } from "@clerk/nextjs";

export default function EmployerJobsPage() {
  const { orgId } = useAuth();

  const jobs = useQuery(
    api.jobs.listJobsForOrganization,
    orgId ? { organizationId: orgId } : "skip",
  );

  if (!orgId) {
    return (
      <div className="text-sm text-slate-600 dark:text-slate-300">
        Select an organization to view jobs.
      </div>
    );
  }

  if (jobs === undefined) {
    return <div className="text-sm text-slate-500">Loading jobs…</div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Your jobs</h1>
        <Protect
          condition={(has) => has({ feature: "job_posts" })}
          fallback={
            <Link
              href="/employer/pricing"
              className="rounded-md bg-foreground px-4 py-2 text-sm font-semibold text-background hover:opacity-90"
            >
              Subscribe to post jobs
            </Link>
          }
        >
          <Link
            href="/employer/jobs/new"
            className="rounded-md bg-foreground px-4 py-2 text-sm font-semibold text-background hover:opacity-90"
          >
            Post a job
          </Link>
        </Protect>
      </div>
      {jobs.length === 0 ? (
        <p className="mt-6 text-sm text-slate-600 dark:text-slate-300">
          No jobs yet. Create your first job posting to get started.
        </p>
      ) : (
        <ul className="mt-6 space-y-4">
          {jobs.map((job) => (
            <li
              key={job._id}
              className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
            >
              <Link
                href={`/employer/jobs/${job._id}`}
                className="font-medium hover:underline"
              >
                {job.title}
              </Link>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {job.location} · {job.employmentType} · {job.status}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
