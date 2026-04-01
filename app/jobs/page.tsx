"use client";

import Link from "next/link";
import * as React from "react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search } from "lucide-react";

function formatEmploymentType(employmentType: string) {
  return employmentType
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

const EMPLOYMENT_TYPES = [
  { value: "all", label: "All types" },
  { value: "full-time", label: "Full-time" },
  { value: "part-time", label: "Part-time" },
  { value: "contract", label: "Contract" },
  { value: "internship", label: "Internship" },
] as const;

export default function JobListPage() {
  const [searchInput, setSearchInput] = React.useState("");
  const deferredSearch = React.useDeferredValue(searchInput);
  const [employmentType, setEmploymentType] = React.useState<string>("all");
  const [remoteOnly, setRemoteOnly] = React.useState(false);

  const listArgs = React.useMemo(() => {
    const search = deferredSearch.trim();
    return {
      limit: 100,
      ...(search ? { search } : {}),
      ...(employmentType !== "all" ? { employmentType } : {}),
      ...(remoteOnly ? { remoteOnly: true as const } : {}),
    };
  }, [deferredSearch, employmentType, remoteOnly]);

  const jobs = useQuery(api.jobs.listPublishedJobs, listArgs);

  const hasActiveFilters =
    searchInput.trim() !== "" ||
    employmentType !== "all" ||
    remoteOnly;

  function clearFilters() {
    setSearchInput("");
    setEmploymentType("all");
    setRemoteOnly(false);
  }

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

      <div className="mt-8 flex flex-col gap-4 rounded-xl border border-border bg-card p-4 shadow-sm sm:flex-row sm:flex-wrap sm:items-end">
        <div className="min-w-0 flex-1 space-y-2 sm:min-w-[240px]">
          <Label htmlFor="job-search">Search</Label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              id="job-search"
              type="search"
              placeholder="Title, keywords, location…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="h-9 pl-9"
              autoComplete="off"
            />
          </div>
        </div>
        <div className="space-y-2 sm:w-44">
          <Label htmlFor="employment-type">Employment type</Label>
          <Select
            value={employmentType}
            onValueChange={(value) => setEmploymentType(value ?? "all")}
          >
            <SelectTrigger id="employment-type" className="w-full">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              {EMPLOYMENT_TYPES.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <label className="flex cursor-pointer items-center gap-2 pb-1.5 text-sm sm:pb-2">
          <Checkbox
            checked={remoteOnly}
            onCheckedChange={(v) => setRemoteOnly(v === true)}
          />
          <span>Remote only</span>
        </label>
        {hasActiveFilters && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="sm:ml-auto"
            onClick={clearFilters}
          >
            Clear filters
          </Button>
        )}
      </div>

      {jobs.length === 0 ? (
        <Card className="mt-10 max-w-xl">
          <CardHeader>
            <CardTitle>
              {hasActiveFilters ? "No matching roles" : "No open roles yet"}
            </CardTitle>
            <CardDescription>
              {hasActiveFilters
                ? "Try different keywords or filters, or browse all listings."
                : "Check back soon, or post the first role for your team."}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            {hasActiveFilters ? (
              <Button type="button" variant="secondary" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : null}
            <Link
              href="/employer"
              className="inline-flex h-8 items-center rounded-lg border border-border px-2.5 text-sm font-medium hover:bg-muted"
            >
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
