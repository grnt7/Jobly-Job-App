"use client";

import { useAuth } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import Link from "next/link";
import { Protect } from "@clerk/nextjs";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function EmployerJobsPage() {
  const { orgId } = useAuth();

  const jobs = useQuery(
    api.jobs.listJobsForOrganization,
    orgId ? { organizationId: orgId } : "skip",
  );

  if (!orgId) {
    return (
      <div className="text-muted-foreground text-sm">
        Select an organization to view jobs.
      </div>
    );
  }

  if (jobs === undefined) {
    return (
      <div className="text-muted-foreground text-sm">Loading jobs…</div>
    );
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
              className={cn(buttonVariants({ variant: "default" }))}
            >
              Subscribe to post jobs
            </Link>
          }
        >
          <Link
            href="/employer/jobs/new"
            className={cn(buttonVariants({ variant: "default" }))}
          >
            Post a job
          </Link>
        </Protect>
      </div>
      {jobs.length === 0 ? (
        <Card className="mt-6 max-w-xl">
          <CardHeader>
            <CardTitle>No jobs yet</CardTitle>
            <CardDescription>
              Create your first posting to start receiving applications.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <ul className="mt-6 space-y-4">
          {jobs.map((job) => (
            <li key={job._id}>
              <Card>
                <CardHeader>
                  <CardTitle>
                    <Link href={`/employer/jobs/${job._id}`} className="hover:underline">
                      {job.title}
                    </Link>
                  </CardTitle>
                  <CardDescription>
                    {job.location} · {job.employmentType} · {job.status}
                    {job.salaryDisplay ? (
                      <span className="mt-1 block text-foreground">
                        {job.salaryDisplay}
                      </span>
                    ) : null}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Link
                    href={`/employer/jobs/${job._id}`}
                    className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                  >
                    Manage role
                  </Link>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
