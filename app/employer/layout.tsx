import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function EmployerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { orgId, orgSlug } = await auth();

  if (!orgId) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-xl font-semibold">Create or join an organization</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          To post jobs and manage hiring, you need to create an organization or
          accept an invitation to join one.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/create-organization"
            className="inline-flex items-center justify-center rounded-md bg-foreground px-4 py-2 text-sm font-semibold text-background hover:opacity-90"
          >
            Create organization
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-900/60"
          >
            Back to home
          </Link>
        </div>
        <p className="mt-6 text-xs text-slate-500">
          Use the Organization switcher in the header to create or switch
          organizations.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <nav className="mb-8 flex gap-6 border-b border-slate-200 pb-4 text-sm font-medium dark:border-slate-800">
        <Link href="/employer" className="hover:text-slate-500">
          Dashboard
        </Link>
        <Link href="/employer/jobs" className="hover:text-slate-500">
          Jobs
        </Link>
        <Link href="/employer/pricing" className="hover:text-slate-500">
          Pricing
        </Link>
      </nav>
      {children}
    </div>
  );
}
