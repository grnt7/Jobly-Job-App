import type { Metadata } from "next";
import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { EmployerOnboardingStrip } from "@/components/EmployerOnboardingStrip";
import { EmployerAppShell } from "@/components/EmployerAppShell";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Employer",
  robots: { index: false, follow: false },
};

export default async function EmployerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { orgId } = await auth();

  if (!orgId) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-xl font-semibold tracking-tight">
          Create or join an organization
        </h1>
        <p className="text-muted-foreground mt-2 text-sm">
          To post jobs and manage hiring, you need to create an organization or
          accept an invitation to join one.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/create-organization"
            className={cn(buttonVariants(), "h-11 sm:h-9")}
          >
            Create organization
          </Link>
          <Link
            href="/"
            className={cn(buttonVariants({ variant: "outline" }), "h-11 sm:h-9")}
          >
            Back to home
          </Link>
        </div>
        <p className="text-muted-foreground mt-6 text-xs">
          Use the Organization switcher in the header to create or switch
          organizations.
        </p>
      </div>
    );
  }

  return (
    <EmployerAppShell>
      <EmployerOnboardingStrip />
      {children}
    </EmployerAppShell>
  );
}
