import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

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
            className={cn(buttonVariants({ variant: "default" }))}
          >
            Create organization
          </Link>
          <Link
            href="/"
            className={cn(buttonVariants({ variant: "outline" }))}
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
      <nav className="mb-8 flex gap-2 border-b pb-4">
        <Link href="/employer" className={cn(buttonVariants({ variant: "ghost" }))}>
          Dashboard
        </Link>
        <Link
          href="/employer/jobs"
          className={cn(buttonVariants({ variant: "ghost" }))}
        >
          Jobs
        </Link>
        <Link
          href="/employer/pricing"
          className={cn(buttonVariants({ variant: "ghost" }))}
        >
          Pricing
        </Link>
      </nav>
      {children}
    </div>
  );
}
