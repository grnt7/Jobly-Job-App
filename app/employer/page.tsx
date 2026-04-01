import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import SeedDataPanel from "@/components/SeedDataPanel";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function EmployerDashboardPage() {
  const { orgId, orgSlug, userId } = await auth();

  // Layout handles the no-org case, but TypeScript doesn't know that
  if (!orgId) return null;

  return (
    <div>
      <h1 className="text-2xl font-semibold">
        Welcome, {orgSlug ?? "your organization"}
      </h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        Manage your job postings and applications from here.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Jobs</CardTitle>
            <CardDescription>Create and manage job postings</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/employer/jobs" className="text-sm font-medium underline">
              Manage jobs
            </Link>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Pricing</CardTitle>
            <CardDescription>
              Subscribe to post jobs and unlock features
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/employer/pricing" className="text-sm font-medium underline">
              View plans
            </Link>
          </CardContent>
        </Card>
      </div>
      {userId ? <SeedDataPanel initialOrgId={orgId} initialUserId={userId} /> : null}
    </div>
  );
}
