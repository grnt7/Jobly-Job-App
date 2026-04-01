"use client";

import { use } from "react";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

function formatEmploymentType(employmentType: string) {
  return employmentType
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export default function PublicJobPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const jobId = id as Id<"jobs">;
  const job = useQuery(api.jobs.getPublishedJob, { jobId });

  if (job === undefined) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <p className="text-muted-foreground text-sm">Loading…</p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <p className="text-muted-foreground text-sm">
          This job isn&apos;t available or isn&apos;t published.
        </p>
        <Link
          href="/jobs"
          className="mt-4 inline-block text-sm font-medium underline"
        >
          ← Back to open roles
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <nav className="text-muted-foreground mb-6 text-sm">
        <Link href="/" className="hover:text-foreground hover:underline">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link href="/jobs" className="hover:text-foreground hover:underline">
          Jobs
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">Details</span>
      </nav>
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl sm:text-3xl">{job.title}</CardTitle>
          <p className="text-sm text-muted-foreground">
            {job.location} · {formatEmploymentType(job.employmentType)}
            {job.salaryDisplay ? (
              <span className="mt-1 block font-medium text-foreground">
                {job.salaryDisplay}
              </span>
            ) : null}
            {job.publishedAt != null && (
              <span>
                {" "}
                · Posted{" "}
                {new Date(job.publishedAt).toLocaleDateString(undefined, {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            )}
          </p>
        </CardHeader>
        <CardContent className="space-y-8">
          <div className="whitespace-pre-wrap text-sm leading-relaxed">
            {job.description}
          </div>
          <div className="border-t pt-6">
            <Link
              href={`/jobs/${jobId}/apply`}
              className={cn(buttonVariants({ variant: "default" }))}
            >
              Apply for this role
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
