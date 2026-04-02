"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "convex/react";
import { useUser, SignInButton } from "@clerk/nextjs";
import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function ApplyToJobPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const jobId = id as Id<"jobs">;
  const job = useQuery(api.jobs.getPublishedJob, { jobId });
  const applyToJob = useMutation(api.applications.applyToJob);
  const generateResumeUploadUrl = useMutation(api.resumes.generateResumeUploadUrl);
  const { user, isLoaded: userLoaded } = useUser();
  const profileComplete = useQuery(
    api.candidateProfiles.isMyProfileComplete,
    userLoaded && user ? {} : "skip",
  );

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [resumeFileId, setResumeFileId] = useState<Id<"_storage"> | null>(null);
  const [resumePending, setResumePending] = useState(false);
  const [resumeError, setResumeError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const signedInBlocked = Boolean(
    userLoaded &&
      user &&
      profileComplete !== undefined &&
      !profileComplete.complete,
  );

  useEffect(() => {
    if (!userLoaded || !user) return;
    const full =
      user.fullName?.trim() ||
      [user.firstName, user.lastName].filter(Boolean).join(" ").trim();
    setName((n) => n || full);
    setEmail((e) => e || user.primaryEmailAddress?.emailAddress || "");
  }, [userLoaded, user]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await applyToJob({
        jobId,
        name: name.trim(),
        email: email.trim(),
        coverLetter: coverLetter.trim() || undefined,
        resumeFileId: resumeFileId ?? undefined,
      });
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  async function handleResumeSelected(file: File | null) {
    setResumeError(null);
    if (!file) return;

    if (file.type !== "application/pdf") {
      setResumeError("Resume must be a PDF.");
      return;
    }
    const maxBytes = 5 * 1024 * 1024;
    if (file.size > maxBytes) {
      setResumeError("Resume must be 5MB or smaller.");
      return;
    }

    setResumePending(true);
    try {
      const uploadUrl = await generateResumeUploadUrl({});
      const res = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": "application/pdf" },
        body: file,
      });
      if (!res.ok) throw new Error("Upload failed");
      const json = (await res.json()) as { storageId?: string };
      if (!json.storageId) throw new Error("Upload did not return a storageId");
      setResumeFileId(json.storageId as Id<"_storage">);
    } catch (err) {
      setResumeError(err instanceof Error ? err.message : "Could not upload resume");
    } finally {
      setResumePending(false);
    }
  }

  if (job === undefined) {
    return (
      <div className="mx-auto max-w-xl px-4 py-8">
        <p className="text-muted-foreground text-sm">Loading…</p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="mx-auto max-w-xl px-4 py-8">
        <p className="text-muted-foreground text-sm">
          This job isn&apos;t accepting applications (unpublished or removed).
        </p>
        <Link
          href="/jobs"
          className="text-brand-fg hover:text-brand-fg-muted mt-4 inline-block text-sm font-medium underline-offset-4 hover:underline"
        >
          ← Back to open roles
        </Link>
      </div>
    );
  }

  if (success) {
    return (
      <div className="mx-auto max-w-xl px-4 py-8">
        <Alert>
          <AlertTitle>Application sent</AlertTitle>
          <AlertDescription>
            Thanks for applying to <span className="font-medium">{job.title}</span>.
            The employer may reach out using the email you provided.
          </AlertDescription>
        </Alert>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={`/jobs/${jobId}`}
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            View job posting
          </Link>
          <Link href="/jobs" className={cn(buttonVariants({ variant: "default" }))}>
            Browse more jobs
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <nav className="text-muted-foreground mb-6 text-sm">
        <Link href="/" className="hover:text-foreground hover:underline">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link href="/jobs" className="hover:text-foreground hover:underline">
          Jobs
        </Link>
        <span className="mx-2">/</span>
        <Link
          href={`/jobs/${jobId}`}
          className="hover:text-foreground hover:underline"
        >
          {job.title}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">Apply</span>
      </nav>

      <Link
        href={`/jobs/${jobId}`}
        className="text-muted-foreground text-sm hover:underline"
      >
        ← Back to job
      </Link>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle>Apply for {job.title}</CardTitle>
          <p className="text-sm text-muted-foreground">
            {job.location}
            {job.salaryDisplay ? (
              <span className="mt-1 block font-medium text-foreground">
                {job.salaryDisplay}
              </span>
            ) : null}
          </p>
        </CardHeader>
        <CardContent>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <Alert variant="destructive" aria-live="polite">
            <AlertTitle>Application failed</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {signedInBlocked && (
          <Alert>
            <AlertTitle>Complete your profile first</AlertTitle>
            <AlertDescription className="space-y-3">
              <p>
                Signed-in applications require a complete candidate profile
                (experience, education, skills, and summary).
              </p>
              <Link
                href="/my-profile"
                className={cn(buttonVariants({ variant: "default", size: "sm" }))}
              >
                Go to My profile
              </Link>
            </AlertDescription>
          </Alert>
        )}

        <div>
          <Label htmlFor="apply-name">Full name</Label>
          <Input
            id="apply-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1"
          />
        </div>

        <div>
          <Label htmlFor="apply-email">Email</Label>
          <Input
            id="apply-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            spellCheck={false}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1"
          />
        </div>

        <div>
          <Label htmlFor="apply-cover">
            Cover letter{" "}
            <span className="text-muted-foreground font-normal">(optional)</span>
          </Label>
          <Textarea
            id="apply-cover"
            rows={6}
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            placeholder="Why are you a great fit?"
            className="mt-1"
          />
        </div>

        <div>
          <Label htmlFor="apply-resume">
            Resume <span className="text-muted-foreground font-normal">(PDF, optional)</span>
          </Label>
          <Input
            id="apply-resume"
            type="file"
            accept="application/pdf"
            disabled={resumePending || saving}
            className="mt-1"
            onChange={(e) => handleResumeSelected(e.target.files?.[0] ?? null)}
          />
          {resumeError ? (
            <p className="mt-1 text-xs text-destructive">{resumeError}</p>
          ) : resumePending ? (
            <p className="mt-1 text-xs text-muted-foreground">Uploading…</p>
          ) : null}
          <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
            <span>{resumeFileId ? "Resume attached to application" : "No resume uploaded"}</span>
            {resumeFileId ? (
              <button
                type="button"
                onClick={() => setResumeFileId(null)}
                className={cn(buttonVariants({ variant: "link" }), "h-auto p-0 text-xs")}
              >
                Remove
              </button>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={Boolean(
              saving ||
                signedInBlocked ||
                (userLoaded && !!user && profileComplete === undefined),
            )}
            className={buttonVariants({ variant: "default" })}
          >
            {saving ? "Submitting…" : "Submit application"}
          </button>
          <Link
            href={`/jobs/${jobId}`}
            className={cn(buttonVariants({ variant: "ghost" }))}
          >
            Cancel
          </Link>
        </div>

        {!userLoaded ? null : !user ? (
          <p className="text-muted-foreground text-xs">
            You can apply without an account.{" "}
            <SignInButton mode="modal">
              <button
                type="button"
                className={cn(buttonVariants({ variant: "link" }), "h-auto p-0")}
              >
                Sign in
              </button>
            </SignInButton>{" "}
            to link this application to your profile.
          </p>
        ) : profileComplete?.complete ? (
          <p className="text-brand-fg text-xs">
            Profile complete — you can submit this application.
          </p>
        ) : (
          <p className="text-muted-foreground text-xs">
            Signed in — complete{" "}
            <Link href="/my-profile" className="font-medium underline">
              My profile
            </Link>{" "}
            before you can submit.
          </p>
        )}
      </form>
      </CardContent>
      </Card>
    </div>
  );
}
