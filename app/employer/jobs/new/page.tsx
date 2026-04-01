"use client";

import { useAuth } from "@clerk/nextjs";
import { useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { Protect } from "@clerk/nextjs";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

export default function NewJobPage() {
  const { orgId } = useAuth();
  const createJob = useMutation(api.jobs.createJob);
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    location: "",
    employmentType: "full-time",
    publish: false,
  });

  if (!orgId) {
    return (
      <div className="text-sm text-slate-600 dark:text-slate-300">
        Select an organization to create a job.
      </div>
    );
  }

  return (
    <Protect
      condition={(has) => has({ feature: "job_posts" })}
      fallback={
        <div>
          <Link
            href="/employer/jobs"
            className="text-sm text-slate-600 hover:underline dark:text-slate-300"
          >
            ← Back to jobs
          </Link>
          <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 p-8 text-center dark:border-slate-800 dark:bg-slate-900/60">
            <h2 className="font-semibold">Subscribe to post jobs</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Your organization needs an active subscription to create job
              postings.
            </p>
            <Link
              href="/employer/pricing"
              className={cn(buttonVariants({ variant: "default" }), "mt-4")}
            >
              View pricing
            </Link>
          </div>
        </div>
      }
    >
      <NewJobForm
        orgId={orgId}
        form={form}
        setForm={setForm}
        createJob={createJob}
        router={router}
        saving={saving}
        setSaving={setSaving}
        error={error}
        setError={setError}
      />
    </Protect>
  );
}

function NewJobForm({
  orgId,
  form,
  setForm,
  createJob,
  router,
  saving,
  setSaving,
  error,
  setError,
}: {
  orgId: string;
  form: { title: string; description: string; location: string; employmentType: string; publish: boolean };
  setForm: React.Dispatch<React.SetStateAction<typeof form>>;
  createJob: (args: {
    organizationId: string;
    title: string;
    description: string;
    location: string;
    employmentType: string;
    publish?: boolean;
  }) => Promise<import("../../../../convex/_generated/dataModel").Id<"jobs">>;
  router: ReturnType<typeof import("next/navigation").useRouter>;
  saving: boolean;
  setSaving: (v: boolean) => void;
  error: string | null;
  setError: (v: string | null) => void;
}) {

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const jobId = await createJob({
        organizationId: orgId,
        title: form.title,
        description: form.description,
        location: form.location,
        employmentType: form.employmentType,
        publish: form.publish,
      });
      router.push(`/employer/jobs/${jobId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create job");
    } finally {
      setSaving(false);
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
      <Card className="mt-4 max-w-xl">
        <CardHeader>
          <CardTitle>Post a new job</CardTitle>
        </CardHeader>
        <CardContent>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <AlertTitle>Could not create job</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <div>
          <Label htmlFor="title">Job title</Label>
          <Input
            id="title"
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            required
            rows={6}
            value={form.description}
            onChange={(e) =>
              setForm((f) => ({ ...f, description: e.target.value }))
            }
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="location">Location</Label>
          <Input
            id="location"
            type="text"
            required
            placeholder="e.g. Remote, New York, Hybrid"
            value={form.location}
            onChange={(e) =>
              setForm((f) => ({ ...f, location: e.target.value }))
            }
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="employmentType">Employment type</Label>
          <Select
            value={form.employmentType}
            onValueChange={(value) =>
              setForm((f) => ({
                ...f,
                employmentType: value ?? f.employmentType,
              }))
            }
          >
            <SelectTrigger id="employmentType" className="mt-1 w-full">
              <SelectValue placeholder="Select employment type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="full-time">Full-time</SelectItem>
              <SelectItem value="part-time">Part-time</SelectItem>
              <SelectItem value="contract">Contract</SelectItem>
              <SelectItem value="internship">Internship</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <Checkbox
            id="publish"
            checked={form.publish}
            onCheckedChange={(checked) =>
              setForm((f) => ({ ...f, publish: Boolean(checked) }))
            }
          />
          <Label htmlFor="publish" className="text-sm">
            Publish immediately
          </Label>
        </div>
        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={saving}
            className={buttonVariants({ variant: "default" })}
          >
            {saving ? "Creating…" : "Create job"}
          </button>
          <Link
            href="/employer/jobs"
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            Cancel
          </Link>
        </div>
      </form>
        </CardContent>
      </Card>
    </div>
  );
}
