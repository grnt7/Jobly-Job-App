"use client";

import { useAuth } from "@clerk/nextjs";
import { useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { Protect } from "@clerk/nextjs";

export default function NewJobPage() {
  const { orgId } = useAuth();
  const createJob = useMutation(api.jobs.createJob);
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    location: "",
    employmentType: "full-time",
    publish: false,
  });

  if (!orgId) {
    return (
      <div className="text-sm text-slate-600 dark:text-slate-300">
        Select an organization to create a job.
      </div>
    );
  }

  return (
    <Protect
      condition={(has) => has({ feature: "job_posts" })}
      fallback={
        <div>
          <Link
            href="/employer/jobs"
            className="text-sm text-slate-600 hover:underline dark:text-slate-300"
          >
            ← Back to jobs
          </Link>
          <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-8 text-center dark:border-slate-800 dark:bg-slate-900/60">
            <h2 className="font-semibold">Subscribe to post jobs</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Your organization needs an active subscription to create job
              postings.
            </p>
            <Link
              href="/employer/pricing"
              className="mt-4 inline-flex rounded-md bg-foreground px-4 py-2 text-sm font-semibold text-background hover:opacity-90"
            >
              View pricing
            </Link>
          </div>
        </div>
      }
    >
      <NewJobForm
        orgId={orgId}
        form={form}
        setForm={setForm}
        createJob={createJob}
        router={router}
        saving={saving}
        setSaving={setSaving}
        error={error}
        setError={setError}
      />
    </Protect>
  );
}

function NewJobForm({
  orgId,
  form,
  setForm,
  createJob,
  router,
  saving,
  setSaving,
  error,
  setError,
}: {
  orgId: string;
  form: { title: string; description: string; location: string; employmentType: string; publish: boolean };
  setForm: React.Dispatch<React.SetStateAction<typeof form>>;
  createJob: (args: {
    organizationId: string;
    title: string;
    description: string;
    location: string;
    employmentType: string;
    publish?: boolean;
  }) => Promise<import("../../../../convex/_generated/dataModel").Id<"jobs">>;
  router: ReturnType<typeof import("next/navigation").useRouter>;
  saving: boolean;
  setSaving: (v: boolean) => void;
  error: string | null;
  setError: (v: string | null) => void;
}) {

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const jobId = await createJob({
        organizationId: orgId,
        title: form.title,
        description: form.description,
        location: form.location,
        employmentType: form.employmentType,
        publish: form.publish,
      });
      router.push(`/employer/jobs/${jobId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create job");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <Link
        href="/employer/jobs"
        className="text-sm text-slate-600 hover:underline dark:text-slate-300"
      >
        ← Back to jobs
      </Link>
      <h1 className="mt-4 text-2xl font-semibold">Post a new job</h1>
      <form onSubmit={handleSubmit} className="mt-6 max-w-xl space-y-4">
        {error && (
          <p className="rounded-md bg-red-50 p-3 text-sm text-red-800 dark:bg-red-900/30 dark:text-red-200">
            {error}
          </p>
        )}
        <div>
          <label htmlFor="title" className="block text-sm font-medium">
            Job title
          </label>
          <input
            id="title"
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
        <div>
          <label htmlFor="description" className="block text-sm font-medium">
            Description
          </label>
          <textarea
            id="description"
            required
            rows={6}
            value={form.description}
            onChange={(e) =>
              setForm((f) => ({ ...f, description: e.target.value }))
            }
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
        <div>
          <label htmlFor="location" className="block text-sm font-medium">
            Location
          </label>
          <input
            id="location"
            type="text"
            required
            placeholder="e.g. Remote, New York, Hybrid"
            value={form.location}
            onChange={(e) =>
              setForm((f) => ({ ...f, location: e.target.value }))
            }
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
          />
        </div>
        <div>
          <label htmlFor="employmentType" className="block text-sm font-medium">
            Employment type
          </label>
          <select
            id="employmentType"
            value={form.employmentType}
            onChange={(e) =>
              setForm((f) => ({ ...f, employmentType: e.target.value }))
            }
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="full-time">Full-time</option>
            <option value="part-time">Part-time</option>
            <option value="contract">Contract</option>
            <option value="internship">Internship</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <input
            id="publish"
            type="checkbox"
            checked={form.publish}
            onChange={(e) =>
              setForm((f) => ({ ...f, publish: e.target.checked }))
            }
            className="rounded border-slate-300"
          />
          <label htmlFor="publish" className="text-sm">
            Publish immediately
          </label>
        </div>
        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-foreground px-4 py-2 text-sm font-semibold text-background hover:opacity-90 disabled:opacity-50"
          >
            {saving ? "Creating…" : "Create job"}
          </button>
          <Link
            href="/employer/jobs"
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-900/60"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
