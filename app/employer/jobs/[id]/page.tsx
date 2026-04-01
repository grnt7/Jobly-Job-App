"use client";

import { use } from "react";
import { useAuth } from "@clerk/nextjs";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Id } from "../../../../convex/_generated/dataModel";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function EmployerJobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const jobId = id as Id<"jobs">;
  const { orgId } = useAuth();
  const router = useRouter();
  const job = useQuery(api.jobs.getJob, { jobId });
  const applications = useQuery(
    api.applications.listApplicationsForJob,
    job !== undefined && job && orgId && job.organizationId === orgId
      ? { jobId, organizationId: orgId }
      : "skip",
  );
  const updateJob = useMutation(api.jobs.updateJob);
  const deleteJob = useMutation(api.jobs.deleteJob);

  if (job === undefined) {
    return <div className="text-sm text-slate-500">Loading…</div>;
  }

  if (!job || !orgId || job.organizationId !== orgId) {
    return (
      <div className="text-sm text-slate-600 dark:text-slate-300">
        Job not found or you don&apos;t have access.
      </div>
    );
  }

  const organizationId = orgId;

  async function handlePublish() {
    await updateJob({
      jobId,
      organizationId,
      status: "published",
    });
  }

  async function handleUnpublish() {
    await updateJob({
      jobId,
      organizationId,
      status: "draft",
    });
  }

  async function handleDelete() {
    if (!confirm("Delete this job?")) return;
    await deleteJob({ jobId, organizationId });
    router.push("/employer/jobs");
  }

  return (
    <div>
      <Link
        href="/employer/jobs"
        className="text-sm text-slate-600 hover:underline dark:text-slate-300"
      >
        ← Back to jobs
      </Link>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{job.title}</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {job.location} · {job.employmentType} ·{" "}
            <span
              className={
                job.status === "published"
                  ? "text-emerald-600 dark:text-emerald-400"
                  : ""
              }
            >
              {job.status}
            </span>
          </p>
        </div>
        <div className="flex gap-2">
          {job.status === "draft" ? (
            <button
              onClick={handlePublish}
              className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Publish
            </button>
          ) : (
            <button
              onClick={handleUnpublish}
              className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-900/60"
            >
              Unpublish
            </button>
          )}
          <button
            onClick={handleDelete}
            className="rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 dark:border-red-800 dark:text-red-300 dark:hover:bg-red-900/30"
          >
            Delete
          </button>
        </div>
      </div>
      <div className="mt-6 max-w-2xl">
        <h2 className="text-sm font-medium text-slate-500 dark:text-slate-400">
          Description
        </h2>
        <p className="mt-2 whitespace-pre-wrap text-sm">{job.description}</p>
        {job.status === "published" && (
          <p className="mt-4 text-sm">
            <Link
              href={`/jobs/${jobId}`}
              className="font-medium text-emerald-700 hover:underline dark:text-emerald-400"
            >
              View public listing
            </Link>
          </p>
        )}
      </div>

      <div className="mt-10 max-w-2xl border-t border-slate-200 pt-8 dark:border-slate-800">
        <h2 className="text-lg font-semibold">Applications</h2>
        {applications === undefined ? (
          <p className="mt-4 text-sm text-slate-500">Loading applications…</p>
        ) : applications.length === 0 ? (
          <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
            No applications yet. Candidates can apply from the public job page
            when this role is published.
          </p>
        ) : (
          <ul className="mt-4 space-y-4">
            {applications.map((app) => (
              <li
                key={app._id}
                className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-medium">{app.name}</p>
                  <p className="text-xs text-slate-500">
                    {new Date(app._creationTime).toLocaleString()}
                  </p>
                </div>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  <a href={`mailto:${app.email}`} className="hover:underline">
                    {app.email}
                  </a>
                </p>
                {app.coverLetter ? (
                  <p className="mt-3 whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-200">
                    {app.coverLetter}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
