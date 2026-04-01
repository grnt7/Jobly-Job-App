import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { EmployerOnboardingStrip } from "@/components/EmployerOnboardingStrip";

export default async function EmployerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { orgId } = await auth();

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
            className="inline-flex h-8 items-center justify-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Create organization
          </Link>
          <Link
            href="/"
            className="inline-flex h-8 items-center justify-center rounded-md border border-input bg-background px-3 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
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
      <EmployerOnboardingStrip />
      <nav className="mb-8 flex gap-2 border-b pb-4">
        <Link
          href="/employer"
          className="inline-flex h-8 items-center justify-center rounded-md px-3 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
        >
          Dashboard
        </Link>
        <Link
          href="/employer/jobs"
          className="inline-flex h-8 items-center justify-center rounded-md px-3 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
        >
          Jobs
        </Link>
        <Link
          href="/employer/pricing"
          className="inline-flex h-8 items-center justify-center rounded-md px-3 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
        >
          Pricing
        </Link>
      </nav>
      {children}
    </div>
  );
}
