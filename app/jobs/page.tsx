"use client";

import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function formatEmploymentType(employmentType: string) {
  return employmentType
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export default function JobListPage() {
  const jobs = useQuery(api.jobs.listPublishedJobs, { limit: 100 });

  if (jobs === undefined) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="space-y-3">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <nav className="mb-6 text-sm text-slate-600 dark:text-slate-400">
        <Link href="/" className="hover:text-foreground hover:underline">
          Home
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">Jobs</span>
      </nav>
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        Open roles
      </h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        Browse published listings from organizations on Jobly.
      </p>

      {jobs.length === 0 ? (
        <Card className="mt-10 max-w-xl">
          <CardHeader>
            <CardTitle>No open roles yet</CardTitle>
            <CardDescription>
              Check back soon, or post the first role for your team.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/employer" className="font-medium underline">
              Go to employer portal
            </Link>
          </CardContent>
        </Card>
      ) : (
        <ul className="mt-8 space-y-4">
          {jobs.map((job) => (
            <li key={job._id}>
              <Card className="transition-colors hover:ring-foreground/20">
                <CardHeader>
                  <CardTitle>
                    <Link href={`/jobs/${job._id}`} className="hover:underline">
                      {job.title}
                    </Link>
                  </CardTitle>
                  <CardDescription>
                    {job.location} · {formatEmploymentType(job.employmentType)}
                    {job.publishedAt != null && (
                      <span>
                        {" "}
                        · Posted{" "}
                        {new Date(job.publishedAt).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                    )}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {job.description}
                  </p>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
