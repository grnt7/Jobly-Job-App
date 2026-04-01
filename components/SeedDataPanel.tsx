"use client";

import { useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { useMutation, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

type ProfileSeedResult = {
  userId: string;
  wasCreated: boolean;
};

type OrgSeedResult = {
  jobsCreated: number;
  applicationsCreated: number;
  salariesBackfilled: number;
};

export default function SeedDataPanel({
  initialOrgId,
  initialUserId,
}: {
  initialOrgId: string;
  initialUserId: string;
}) {
  const { orgId, userId } = useAuth();
  const seedUserProfile = useMutation(api.myFunctions.seedUserProfileByClerkId);
  const seedOrgData = useMutation(api.myFunctions.seedOrgJobsAndApplications);
  const backfillSalaries = useMutation(api.myFunctions.backfillOrgJobSalaries);

  const [clerkUserId, setClerkUserId] = useState(initialUserId || userId || "");
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  const [organizationId, setOrganizationId] = useState(initialOrgId || orgId || "");
  const [createdByClerkUserId, setCreatedByClerkUserId] = useState(
    initialUserId || userId || "",
  );
  const [jobsCount, setJobsCount] = useState("15");
  const [applicationsPerJob, setApplicationsPerJob] = useState("5");
  const [includeExistingOrgJobs, setIncludeExistingOrgJobs] = useState(true);
  const diagnostics = useQuery(
    api.myFunctions.getOrgSeedDiagnostics,
    organizationId.trim() ? { organizationId: organizationId.trim() } : "skip",
  );

  const [profileLoading, setProfileLoading] = useState(false);
  const [orgLoading, setOrgLoading] = useState(false);
  const [salaryBackfillLoading, setSalaryBackfillLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [profileResult, setProfileResult] = useState<ProfileSeedResult | null>(null);
  const [orgResult, setOrgResult] = useState<OrgSeedResult | null>(null);

  async function onSeedProfile() {
    setError(null);
    setProfileResult(null);
    setProfileLoading(true);
    try {
      const result = await seedUserProfile({
        clerkUserId: clerkUserId.trim(),
        email: email.trim() || undefined,
        firstName: firstName.trim() || undefined,
        lastName: lastName.trim() || undefined,
      });
      setProfileResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to seed profile");
    } finally {
      setProfileLoading(false);
    }
  }

  async function onSeedOrgData() {
    setError(null);
    setOrgResult(null);
    setOrgLoading(true);
    try {
      const result = await seedOrgData({
        organizationId: organizationId.trim(),
        createdByClerkUserId: createdByClerkUserId.trim(),
        jobsCount: Number(jobsCount),
        applicationsPerJob: Number(applicationsPerJob),
        includeExistingOrgJobs,
      });
      setOrgResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to seed organization");
    } finally {
      setOrgLoading(false);
    }
  }

  async function onBackfillSalariesOnly() {
    setError(null);
    setOrgResult(null);
    setSalaryBackfillLoading(true);
    try {
      const result = await backfillSalaries({
        organizationId: organizationId.trim(),
      });
      setOrgResult({
        jobsCreated: 0,
        applicationsCreated: 0,
        salariesBackfilled: result.salariesBackfilled,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to backfill salaries");
    } finally {
      setSalaryBackfillLoading(false);
    }
  }

  return (
    <Card className="mt-8">
      <CardHeader>
        <CardTitle>Development Seed Data</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {error ? (
          <Alert variant="destructive">
            <AlertTitle>Seeding failed</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        <div className="space-y-3 rounded-md border p-4">
          <h3 className="font-medium">Seed my user profile</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label htmlFor="seed-clerk-user-id">Clerk user id</Label>
              <Input
                id="seed-clerk-user-id"
                value={clerkUserId}
                onChange={(e) => setClerkUserId(e.target.value)}
                placeholder="user_..."
              />
            </div>
            <div>
              <Label htmlFor="seed-email">Email (optional)</Label>
              <Input
                id="seed-email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
            <div>
              <Label htmlFor="seed-first-name">First name (optional)</Label>
              <Input
                id="seed-first-name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="seed-last-name">Last name (optional)</Label>
              <Input
                id="seed-last-name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
              />
            </div>
          </div>
          <Button type="button" onClick={onSeedProfile} disabled={profileLoading}>
            {profileLoading ? "Seeding profile..." : "Seed my profile"}
          </Button>
          {profileResult ? (
            <p className="text-sm text-muted-foreground">
              {profileResult.wasCreated ? "Created" : "Updated"} user record{" "}
              <code>{profileResult.userId}</code>.
            </p>
          ) : null}
        </div>

        <div className="space-y-3 rounded-md border p-4">
          <h3 className="font-medium">Seed organization jobs and applications</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label htmlFor="seed-org-id">Organization id</Label>
              <Input
                id="seed-org-id"
                value={organizationId}
                onChange={(e) => setOrganizationId(e.target.value)}
                placeholder="org_..."
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="seed-created-by">Created by Clerk user id</Label>
              <Input
                id="seed-created-by"
                value={createdByClerkUserId}
                onChange={(e) => setCreatedByClerkUserId(e.target.value)}
                placeholder="user_..."
              />
            </div>
            <div>
              <Label htmlFor="seed-jobs-count">Jobs count</Label>
              <Input
                id="seed-jobs-count"
                type="number"
                min={1}
                max={40}
                value={jobsCount}
                onChange={(e) => setJobsCount(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="seed-applications-per-job">Applications per job</Label>
              <Input
                id="seed-applications-per-job"
                type="number"
                min={0}
                max={20}
                value={applicationsPerJob}
                onChange={(e) => setApplicationsPerJob(e.target.value)}
              />
            </div>
            <label className="sm:col-span-2 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={includeExistingOrgJobs}
                onChange={(e) => setIncludeExistingOrgJobs(e.target.checked)}
              />
              Also seed applications for existing jobs in this organization
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" onClick={onSeedOrgData} disabled={orgLoading}>
              {orgLoading ? "Seeding organization..." : "Seed org jobs + applications"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onBackfillSalariesOnly}
              disabled={salaryBackfillLoading || !organizationId.trim()}
            >
              {salaryBackfillLoading
                ? "Backfilling salaries..."
                : "Backfill salaries only"}
            </Button>
          </div>
          {orgResult ? (
            <p className="text-sm text-muted-foreground">
              {orgResult.jobsCreated > 0 || orgResult.applicationsCreated > 0 ? (
                <>
                  Created {orgResult.jobsCreated} jobs and{" "}
                  {orgResult.applicationsCreated} applications.
                  {orgResult.salariesBackfilled > 0
                    ? ` Updated salary on ${orgResult.salariesBackfilled} job(s) missing pay.`
                    : null}
                </>
              ) : orgResult.salariesBackfilled > 0 ? (
                <>
                  Updated salary on {orgResult.salariesBackfilled} job(s) that were missing
                  pay.
                </>
              ) : (
                <>No new jobs or applications; all jobs already had salaries.</>
              )}
            </p>
          ) : null}
          <div className="rounded-md border bg-muted/30 p-3 text-sm">
            <p className="font-medium">Diagnostics for current organization id</p>
            {diagnostics === undefined ? (
              <p className="text-muted-foreground">Loading diagnostics...</p>
            ) : (
              <div className="mt-1 space-y-1 text-muted-foreground">
                <p>Jobs in org: {diagnostics.orgJobCount}</p>
                <p>Applications across org jobs: {diagnostics.orgApplicationCount}</p>
                {diagnostics.sampleJobApplicationCounts.length > 0 ? (
                  <ul className="list-disc pl-5">
                    {diagnostics.sampleJobApplicationCounts.map((row) => (
                      <li key={row.jobId}>
                        {row.title}: {row.applicationCount} applications
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
