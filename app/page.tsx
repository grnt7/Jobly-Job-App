"use client";

import Link from "next/link";
import {
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  useUser,
} from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Briefcase, MousePointerClick, UserPlus } from "lucide-react";

export default function Home() {
  const { user, isLoaded: userLoaded } = useUser();
  const profileStatus = useQuery(
    api.candidateProfiles.isMyProfileComplete,
    userLoaded && user ? {} : "skip",
  );

  const profileCtaLabel =
    !userLoaded || !user
      ? null
      : profileStatus === undefined
        ? "My profile"
        : profileStatus.complete
          ? "View my profile"
          : "Complete your profile";

  return (
    <>
      <main className="mx-auto flex min-h-[calc(100vh-64px)] max-w-6xl flex-col gap-16 px-4 py-10 md:py-16">
        {/* Hero */}
        <section className="grid gap-10 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:items-center">
          <div className="flex flex-col gap-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span>Built with Clerk, Convex & Next.js</span>
            </div>
            <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl md:text-6xl">
              Find Your Next 
              <span className="block text-foreground/70">Opportunity</span>
            </h1>
            <p className="text-balance text-sm text-slate-600 dark:text-slate-300 sm:text-base">
              Jobly connects motivated candidates with modern teams. Browse
              curated roles, apply in minutes, and let organizations manage
              hiring, teams, and billing in one place.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href="/jobs"
                className={cn(buttonVariants({ variant: "default" }), "px-5")}
              >
                Find your next job
              </Link>
              <SignedIn>
                <Link
                  href="/my-profile"
                  className={cn(
                    buttonVariants({
                      variant:
                        profileStatus && !profileStatus.complete
                          ? "default"
                          : "secondary",
                    }),
                    "px-5",
                    profileStatus && !profileStatus.complete
                      ? "ring-2 ring-emerald-500/30"
                      : "",
                  )}
                >
                  {profileCtaLabel ?? "My profile"}
                </Link>
              </SignedIn>
              <SignedOut>
                <SignInButton mode="modal">
                  <button
                    type="button"
                    className={cn(
                      buttonVariants({ variant: "secondary" }),
                      "px-5",
                    )}
                  >
                    Sign in to build your profile
                  </button>
                </SignInButton>
              </SignedOut>
              <SignUpButton mode="modal">
                <button
                  type="button"
                  className={cn(buttonVariants({ variant: "outline" }), "px-5")}
                >
                  Post a job for free
                </button>
              </SignUpButton>
            </div>
            <SignedIn>
              {profileStatus && !profileStatus.complete && (
                <p className="text-sm text-emerald-800 dark:text-emerald-200/90">
                  Finish your candidate profile so you can apply while signed in.
                </p>
              )}
            </SignedIn>
            <div className="flex flex-wrap gap-6 text-xs text-slate-500 dark:text-slate-400">
              <div>
                <span className="block font-semibold text-foreground">
                  B2C friendly
                </span>
                Anyone can browse and apply to open roles.
              </div>
              <div>
                <span className="block font-semibold text-foreground">
                  Org-based hiring
                </span>
                Employers collaborate via Clerk Organizations.
              </div>
              <div>
                <span className="block font-semibold text-foreground">
                  Subscription-ready
                </span>
                Plans and billing powered by Clerk Billing.
              </div>
            </div>
          </div>

          {/* Side card: split flows */}
          <Card className="space-y-4 text-sm">
            <CardHeader>
              <CardTitle>Choose your path</CardTitle>
            </CardHeader>
            <div className="grid gap-3">
              <Card size="sm">
                <CardContent className="pt-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600">
                  For candidates
                </p>
                <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">
                  Create a profile once and apply to roles with a few clicks.
                </p>
                <div className="mt-3 flex flex-col gap-2">
                  <Link
                    href="/jobs"
                    className="inline-flex text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                  >
                    Browse open roles
                  </Link>
                  <SignedIn>
                    <Link
                      href="/my-profile"
                      className="inline-flex text-xs font-semibold text-emerald-800 hover:underline dark:text-emerald-300"
                    >
                      {profileStatus && !profileStatus.complete
                        ? "Complete your profile →"
                        : "Manage my profile →"}
                    </Link>
                  </SignedIn>
                  <SignedOut>
                    <SignInButton mode="modal">
                      <button
                        type="button"
                        className="inline-flex text-left text-xs font-semibold text-emerald-800 hover:underline dark:text-emerald-300"
                      >
                        Sign in to create your profile →
                      </button>
                    </SignInButton>
                  </SignedOut>
                </div>
                </CardContent>
              </Card>
              <Card size="sm" className="bg-slate-900 text-slate-50 dark:bg-black">
                <CardContent className="pt-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-300">
                  For employers
                </p>
                <p className="mt-1 text-sm">
                  Spin up an organization, invite your team, and start posting
                  roles in minutes.
                </p>
                <SignInButton mode="modal">
                  <button
                    type="button"
                    className={cn(
                      buttonVariants({ variant: "secondary", size: "sm" }),
                      "mt-3 bg-slate-100 text-slate-900 hover:bg-white",
                    )}
                  >
                    Sign in to post jobs
                  </button>
                </SignInButton>
                </CardContent>
              </Card>
            </div>
          </Card>
        </section>

        {/* How it works */}
        <section
          aria-labelledby="how-it-works-heading"
          className="border-t border-slate-200 pt-12 dark:border-slate-800"
        >
          <div className="text-center">
            <h2
              id="how-it-works-heading"
              className="text-2xl font-semibold tracking-tight sm:text-3xl"
            >
              How it works
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600 dark:text-slate-400">
              Get from discovery to application in three simple steps.
            </p>
          </div>
          <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-6">
            <li className="relative flex flex-col rounded-2xl border border-slate-200 bg-card p-6 text-left shadow-sm dark:border-slate-800">
              <div className="flex items-start gap-4">
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-sm font-bold text-white"
                  aria-hidden
                >
                  1
                </span>
                <div className="min-w-0 flex-1">
                  <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <Briefcase className="size-5" aria-hidden />
                  </div>
                  <h3 className="font-semibold text-foreground">Browse jobs</h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                    Explore open roles, read descriptions, and find a fit that
                    matches your skills.
                  </p>
                  <Link
                    href="/jobs"
                    className="mt-4 inline-flex text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                  >
                    Browse open roles →
                  </Link>
                </div>
              </div>
            </li>
            <li className="relative flex flex-col rounded-2xl border border-slate-200 bg-card p-6 text-left shadow-sm dark:border-slate-800">
              <div className="flex items-start gap-4">
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-sm font-bold text-white"
                  aria-hidden
                >
                  2
                </span>
                <div className="min-w-0 flex-1">
                  <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <UserPlus className="size-5" aria-hidden />
                  </div>
                  <h3 className="font-semibold text-foreground">
                    Create an account
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                    Sign up free, then add your candidate profile once.
                    Employers see it when you apply.
                  </p>
                  <SignedOut>
                    <SignUpButton
                      mode="modal"
                      forceRedirectUrl="/my-profile"
                    >
                      <button
                        type="button"
                        className={cn(
                          buttonVariants({ variant: "secondary", size: "sm" }),
                          "mt-4",
                        )}
                      >
                        Create free account
                      </button>
                    </SignUpButton>
                  </SignedOut>
                  <SignedIn>
                    <Link
                      href="/my-profile"
                      className={cn(
                        buttonVariants({ variant: "secondary", size: "sm" }),
                        "mt-4 inline-flex",
                      )}
                    >
                      {profileStatus && !profileStatus.complete
                        ? "Finish your profile"
                        : "View your profile"}
                    </Link>
                  </SignedIn>
                </div>
              </div>
            </li>
            <li className="relative flex flex-col rounded-2xl border border-slate-200 bg-card p-6 text-left shadow-sm dark:border-slate-800">
              <div className="flex items-start gap-4">
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-sm font-bold text-white"
                  aria-hidden
                >
                  3
                </span>
                <div className="min-w-0 flex-1">
                  <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    <MousePointerClick className="size-5" aria-hidden />
                  </div>
                  <h3 className="font-semibold text-foreground">
                    Apply with one click
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                    With your profile complete, submit applications in seconds
                    — no retyping your story every time.
                  </p>
                  <Link
                    href="/jobs"
                    className="mt-4 inline-flex text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                  >
                    Find a role to apply →
                  </Link>
                </div>
              </div>
            </li>
          </ol>
        </section>

        {/* Two-column feature section */}
        <section className="grid gap-10 border-t border-slate-200 pt-10 text-sm dark:border-slate-800 md:grid-cols-2">
          <div className="space-y-4">
            <h2 className="text-base font-semibold">For job seekers</h2>
            <ul className="space-y-3 text-slate-600 dark:text-slate-300">
              <li>
                <span className="font-semibold text-foreground">
                  Curated listings:
                </span>{" "}
                Discover roles from vetted teams using modern stacks.
              </li>
              <li>
                <span className="font-semibold text-foreground">
                  Simple applications:
                </span>{" "}
                Apply quickly, track your status, and manage everything in one
                place.
              </li>
              <li>
                <span className="font-semibold text-foreground">
                  Profile-first:
                </span>{" "}
                Reuse your profile, resume, and preferences across applications.
              </li>
            </ul>
          </div>
          <div className="space-y-4">
            <h2 className="text-base font-semibold">For employers</h2>
            <ul className="space-y-3 text-slate-600 dark:text-slate-300">
              <li>
                <span className="font-semibold text-foreground">
                  Organization-based access:
                </span>{" "}
                Use Clerk Organizations to give recruiters and hiring managers
                the right level of access.
              </li>
              <li>
                <span className="font-semibold text-foreground">
                  Subscription-ready:
                </span>{" "}
                Monetize your job slots and team seats with Clerk Billing&apos;s
                B2B plans.
              </li>
              <li>
                <span className="font-semibold text-foreground">
                  Built on Convex:
                </span>{" "}
                Real-time, serverless backend for job posts and applications.
              </li>
            </ul>
          </div>
        </section>
      </main>
    </>
  );
}
