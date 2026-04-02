"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Contextual next steps for employers: billing for posting, then first job.
 */
export function EmployerOnboardingStrip() {
  const pathname = usePathname();
  const { orgId, isLoaded, has } = useAuth();

  const jobs = useQuery(
    api.jobs.listJobsForOrganization,
    isLoaded && orgId ? { organizationId: orgId } : "skip",
  );

  if (!isLoaded || !orgId || !pathname.startsWith("/employer")) {
    return null;
  }

  if (jobs === undefined) return null;

  const onPricing = pathname === "/employer/pricing";
  const onNewJob = pathname === "/employer/jobs/new";

  let canPost = false;
  try {
    canPost = has?.({ feature: "job_posts" }) ?? false;
  } catch {
    canPost = false;
  }

  if (!canPost && !onPricing) {
    return (
      <div className="mb-6 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm dark:bg-amber-950/30">
        <p className="text-foreground">
          <span className="font-semibold">Subscribe</span> to post jobs and
          unlock the <code className="text-xs">job_posts</code> feature for this
          organization.
        </p>
        <Link
          href="/employer/pricing"
          className={cn(
            buttonVariants({ variant: "default", size: "sm" }),
            "mt-3",
          )}
        >
          View pricing
        </Link>
      </div>
    );
  }

  if (canPost && jobs.length === 0 && !onNewJob) {
    return (
      <div className="border-brand/40 bg-brand/10 mb-6 rounded-xl border px-4 py-3 text-sm">
        <p className="text-foreground">
          <span className="font-semibold">You&apos;re ready to hire.</span>{" "}
          Create your first job posting to start receiving applications.
        </p>
        <Link
          href="/employer/jobs/new"
          className={cn(
            buttonVariants({ variant: "default", size: "sm" }),
            "mt-3",
          )}
        >
          Post a job
        </Link>
      </div>
    );
  }

  return null;
}
