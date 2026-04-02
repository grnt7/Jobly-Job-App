"use client";

import { use, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Id } from "../../../../convex/_generated/dataModel";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

export default function EmployerJobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const jobId = id as Id<"jobs">;
  const { orgId } = useAuth();
  const router = useRouter();
  const job = useQuery(api.jobs.getJob, { jobId });
  const applications = useQuery(
    api.applications.listApplicationsForJob,
    job !== undefined && job && orgId && job.organizationId === orgId
      ? { jobId, organizationId: orgId }
      : "skip",
  );
  const updateJob = useMutation(api.jobs.updateJob);
  const deleteJob = useMutation(api.jobs.deleteJob);
  const seedApplicationsForJob = useMutation(api.applications.seedApplicationsForJob);
  const [seedingApps, setSeedingApps] = useState(false);

  if (job === undefined) {
    return (
      <div className="text-muted-foreground text-sm">Loading…</div>
    );
  }

  if (!job || !orgId || job.organizationId !== orgId) {
    return (
      <div className="text-muted-foreground text-sm">
        Job not found or you don&apos;t have access.
      </div>
    );
  }

  const organizationId = orgId;

  async function handlePublish() {
    await updateJob({
      jobId,
      organizationId,
      status: "published",
    });
  }

  async function handleUnpublish() {
    await updateJob({
      jobId,
      organizationId,
      status: "draft",
    });
  }

  async function handleDelete() {
    if (
      !confirm(
        "Delete this job and its applications? This cannot be undone.",
      )
    )
      return;
    await deleteJob({ jobId, organizationId });
    router.push("/employer/jobs");
  }

  async function handleSeedApplications() {
    try {
      setSeedingApps(true);
      await seedApplicationsForJob({
        jobId,
        organizationId,
        count: 10,
      });
    } finally {
      setSeedingApps(false);
    }
  }

  return (
    <div>
      <Link
        href="/employer/jobs"
        className={cn(buttonVariants({ variant: "ghost" }), "px-0")}
      >
        ← Back to jobs
      </Link>
      <Card className="mt-4">
        <CardHeader className="flex items-start justify-between gap-4 sm:flex-row">
        <div>
          <CardTitle>{job.title}</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            {job.location} · {job.employmentType} ·{" "}
            <span
              className={
                job.status === "published" ? "text-brand-fg font-medium" : ""
              }
            >
              {job.status}
            </span>
            {job.salaryDisplay ? (
              <span className="mt-1 block font-medium text-foreground">
                {job.salaryDisplay}
              </span>
            ) : null}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleSeedApplications}
            disabled={seedingApps}
            className={cn(buttonVariants({ variant: "secondary" }))}
          >
            {seedingApps ? "Seeding…" : "Seed 10 applications"}
          </button>
          {job.status === "draft" ? (
            <button
              onClick={handlePublish}
              className={cn(buttonVariants({ variant: "default" }))}
            >
              Publish
            </button>
          ) : (
            <button
              onClick={handleUnpublish}
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              Unpublish
            </button>
          )}
          <button
            onClick={handleDelete}
            className={cn(buttonVariants({ variant: "destructive" }))}
          >
            Delete
          </button>
        </div>
        </CardHeader>
      <CardContent className="space-y-6">
      <div className="max-w-2xl">
        <h2 className="text-muted-foreground text-sm font-medium">
          Description
        </h2>
        <p className="mt-2 whitespace-pre-wrap text-sm">{job.description}</p>
        {job.status === "published" && (
          <p className="mt-4 text-sm">
            <Link
              href={`/jobs/${jobId}`}
              className="text-brand-fg font-medium underline-offset-4 hover:underline"
            >
              View public listing
            </Link>
          </p>
        )}
      </div>
      </CardContent>
      </Card>

      <Card className="mt-10 max-w-4xl">
        <CardHeader>
        <h2 className="text-lg font-semibold">Applications</h2>
        </CardHeader>
        <CardContent>
        {applications === undefined ? (
          <p className="text-muted-foreground mt-4 text-sm">
            Loading applications…
          </p>
        ) : applications.length === 0 ? (
          <p className="text-muted-foreground mt-4 text-sm">
            No applications yet. Candidates can apply from the public job page
            when this role is published.
          </p>
        ) : (
          <ul className="mt-4 space-y-6">
            {applications.map((app: any) => (
              <li
                key={app._id}
                className="border-border rounded-xl border p-4"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-medium">{app.name}</p>
                  <p className="text-muted-foreground text-xs tabular-nums">
                    {new Date(app._creationTime).toLocaleString()}
                  </p>
                </div>
                <p className="text-muted-foreground mt-1 text-sm">
                  <a href={`mailto:${app.email}`} className="hover:underline">
                    {app.email}
                  </a>
                </p>
                {app.resumeUrl ? (
                  <p className="mt-2 text-sm">
                    <a
                      href={app.resumeUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-brand-fg font-medium underline-offset-4 hover:underline"
                    >
                      View resume (PDF)
                    </a>
                  </p>
                ) : null}
                {app.coverLetter ? (
                  <>
                    <p className="text-muted-foreground mt-2 text-xs font-semibold tracking-wide uppercase">
                      Cover letter
                    </p>
                    <p className="mt-1 text-sm whitespace-pre-wrap text-foreground">
                      {app.coverLetter}
                    </p>
                  </>
                ) : null}

                {app.profile ? (
                  <div className="mt-4 space-y-4 rounded-lg border border-border bg-muted/30 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Candidate profile
                    </p>
                    <div>
                      <p className="font-semibold leading-snug">
                        {app.profile.headline}
                      </p>
                      {app.profile.location ? (
                        <p className="text-xs text-muted-foreground">
                          {app.profile.location}
                        </p>
                      ) : null}
                    </div>
                    <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                      {app.profile.summary}
                    </p>

                    {(app.profile.skills.length > 0 ||
                      app.profile.keywords.length > 0) && (
                      <>
                        <Separator />
                        <div className="space-y-2">
                          {app.profile.skills.length > 0 ? (
                            <div>
                              <p className="text-xs font-medium text-foreground">
                                Skills
                              </p>
                              <div className="mt-1 flex flex-wrap gap-1.5">
                                {app.profile.skills.map((s: any) => (
                                  <span
                                    key={s}
                                    className="rounded-full border border-border bg-background px-2 py-0.5 text-xs"
                                  >
                                    {s}
                                  </span>
                                ))}
                              </div>
                            </div>
                          ) : null}
                          {app.profile.keywords.length > 0 ? (
                            <div>
                              <p className="text-xs font-medium text-foreground">
                                Keywords
                              </p>
                              <div className="mt-1 flex flex-wrap gap-1.5">
                                {app.profile.keywords.map((k: any) => (
                                  <span
                                    key={k}
                                    className="rounded-full border border-dashed border-border px-2 py-0.5 text-xs text-muted-foreground"
                                  >
                                    {k}
                                  </span>
                                ))}
                              </div>
                            </div>
                          ) : null}
                        </div>
                      </>
                    )}

                    {app.profile.experience.length > 0 && (
                      <>
                        <Separator />
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            Experience
                          </p>
                          <ul className="mt-2 space-y-3">
                            {app.profile.experience.map((ex: any, i: any) => (
                              <li
                                key={i}
                                className="border-l-2 border-primary pl-3"
                              >
                                <p className="text-sm font-medium">
                                  {ex.title} · {ex.company}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {ex.startDate}
                                  {" · "}
                                  {ex.current
                                    ? "Present"
                                    : ex.endDate ?? "—"}
                                </p>
                                {ex.description ? (
                                  <p className="mt-1 text-sm text-muted-foreground whitespace-pre-wrap">
                                    {ex.description}
                                  </p>
                                ) : null}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </>
                    )}

                    {app.profile.education.length > 0 && (
                      <>
                        <Separator />
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                            Education
                          </p>
                          <ul className="mt-2 space-y-3">
                            {app.profile.education.map((ed: any, i: any) => (
                              <li key={i} className="border-l-2 border-primary/60 pl-3">
                                <p className="text-sm font-medium">
                                  {ed.school}
                                  {ed.degree ? ` · ${ed.degree}` : ""}
                                </p>
                                {ed.fieldOfStudy ? (
                                  <p className="text-xs text-muted-foreground">
                                    {ed.fieldOfStudy}
                                  </p>
                                ) : null}
                                {(ed.startDate || ed.endDate) && (
                                  <p className="text-xs text-muted-foreground">
                                    {[ed.startDate, ed.endDate]
                                      .filter(Boolean)
                                      .join(" – ")}
                                  </p>
                                )}
                                {ed.description ? (
                                  <p className="mt-1 text-sm text-muted-foreground whitespace-pre-wrap">
                                    {ed.description}
                                  </p>
                                ) : null}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </>
                    )}
                  </div>
                ) : app.applicantId ? (
                  <p className="mt-3 text-xs text-muted-foreground">
                    No candidate profile on file (applicant may not have
                    completed their profile yet).
                  </p>
                ) : (
                  <p className="mt-3 text-xs text-muted-foreground">
                    Guest application — no linked candidate profile.
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
        </CardContent>
      </Card>
    </div>
  );
}
