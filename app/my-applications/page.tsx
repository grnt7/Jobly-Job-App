"use client";

import Link from "next/link";
import { useConvexAuth, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export default function MyApplicationsPage() {
  const { isAuthenticated, isLoading: authLoading } = useConvexAuth();
  const applications = useQuery(
    api.applications.listApplicationsForCurrentUser,
    isAuthenticated && !authLoading ? {} : "skip",
  );

  if (authLoading || applications === undefined) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <Skeleton className="h-8 w-56" />
        <div className="mt-8 space-y-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <nav className="mb-6 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground hover:underline">
          Home
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">My applications</span>
      </nav>
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
        My applications
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Roles you applied to while signed in. Guest applications are not shown
        here.
      </p>

      {applications.length === 0 ? (
        <Card className="mt-10">
          <CardHeader>
            <CardTitle>No applications yet</CardTitle>
            <CardDescription>
              Browse open roles and submit an application to see it listed here.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/jobs" className={cn(buttonVariants())}>
              Browse jobs
            </Link>
          </CardContent>
        </Card>
      ) : (
        <ul className="mt-8 space-y-4">
          {applications.map((app: any) => (
            <li key={app._id}>
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">
                    {app.jobTitle ? (
                      <Link
                        href={`/jobs/${app.jobId}`}
                        className="hover:underline"
                      >
                        {app.jobTitle}
                      </Link>
                    ) : (
                      <span className="text-muted-foreground">
                        Job no longer available
                      </span>
                    )}
                  </CardTitle>
                  <CardDescription>
                    {[
                      app.jobLocation,
                      `Applied ${new Date(app._creationTime).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}`,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-muted-foreground">
                  <p>
                    <span className="font-medium text-foreground">Name:</span>{" "}
                    {app.name}
                  </p>
                  <p>
                    <span className="font-medium text-foreground">Email:</span>{" "}
                    {app.email}
                  </p>
                  {app.coverLetter ? (
                    <p className="line-clamp-4 whitespace-pre-wrap">
                      <span className="font-medium text-foreground">
                        Cover letter:
                      </span>{" "}
                      {app.coverLetter}
                    </p>
                  ) : null}
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
