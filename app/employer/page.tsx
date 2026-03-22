import { auth } from "@clerk/nextjs/server";
import Link from "next/link";

export default async function EmployerDashboardPage() {
  const { orgId, orgSlug } = await auth();

  // Layout handles the no-org case, but TypeScript doesn't know that
  if (!orgId) return null;

  return (
    <div>
      <h1 className="text-2xl font-semibold">
        Welcome, {orgSlug ?? "your organization"}
      </h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        Manage your job postings and applications from here.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Link
          href="/employer/jobs"
          className="rounded-xl border border-slate-200 bg-slate-50 p-6 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:bg-slate-900"
        >
          <h2 className="font-semibold">Jobs</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Create and manage job postings
          </p>
        </Link>
        <Link
          href="/employer/pricing"
          className="rounded-xl border border-slate-200 bg-slate-50 p-6 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:bg-slate-900"
        >
          <h2 className="font-semibold">Pricing</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Subscribe to post jobs and unlock features
          </p>
        </Link>
      </div>
    </div>
  );
}
