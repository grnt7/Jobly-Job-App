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
    <div className="mx-auto flex min-h-[calc(100dvh-4.5rem)] max-w-6xl flex-col gap-16 px-4 py-10 md:py-16">
        {/* Hero */}
        <section className="flex flex-col">
          <div className="flex flex-col items-center gap-6 text-center">
            <div className="border-border bg-muted/80 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium text-foreground">
              <span className="bg-brand h-1.5 w-1.5 rounded-full" aria-hidden />
              <span>Built with Clerk, Convex & Next.js</span>
            </div>
            <h1 className="max-w-3xl text-balance text-4xl font-semibold tracking-tight sm:text-5xl md:text-6xl">
              Find Your Next{" "}
              <span className="block text-foreground/70">Opportunity</span>
            </h1>
            <p className="text-muted-foreground mx-auto max-w-prose text-balance text-sm sm:text-base">
              Jobly connects motivated candidates with modern teams. Browse
              curated roles, apply in minutes, and let organizations manage
              hiring, teams, and billing in one place.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center">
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
                      ? "ring-brand/30 ring-2"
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
                <p className="text-brand-fg text-sm">
                  Finish your candidate profile so you can apply while signed in.
                </p>
              )}
            </SignedIn>
            <div className="text-muted-foreground flex max-w-xl flex-wrap justify-center gap-x-8 gap-y-4 text-xs">
              <div className="max-w-44 text-center sm:max-w-none">
                <span className="block font-semibold text-foreground">
                  B2C friendly
                </span>
                Anyone can browse and apply to open roles.
              </div>
              <div className="max-w-44 text-center sm:max-w-none">
                <span className="block font-semibold text-foreground">
                  Org-based hiring
                </span>
                Employers collaborate via Clerk Organizations.
              </div>
              <div className="max-w-44 text-center sm:max-w-none">
                <span className="block font-semibold text-foreground">
                  Subscription-ready
                </span>
                Plans and billing powered by Clerk Billing.
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section
          aria-labelledby="how-it-works-heading"
          className="border-border border-t pt-12"
        >
          <div className="text-center">
            <h2
              id="how-it-works-heading"
              className="text-2xl font-semibold tracking-tight sm:text-3xl"
            >
              How it works
            </h2>
            <p className="text-muted-foreground mx-auto mt-2 max-w-lg text-sm">
              Get from discovery to application in three simple steps.
            </p>
          </div>
          <ol className="mt-10 grid gap-8 md:grid-cols-3 md:gap-6">
            <li className="border-border relative flex flex-col rounded-2xl border bg-card p-6 text-left shadow-sm">
              <div className="flex items-start gap-4">
                <span
                  className="bg-brand text-brand-on-filled flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold"
                  aria-hidden
                >
                  1
                </span>
                <div className="min-w-0 flex-1">
                  <div className="bg-brand/10 text-brand-fg mb-2 flex h-9 w-9 items-center justify-center rounded-lg">
                    <Briefcase className="size-5" aria-hidden />
                  </div>
                  <h3 className="font-semibold text-foreground">Browse jobs</h3>
                  <p className="text-muted-foreground mt-2 text-sm">
                    Explore open roles, read descriptions, and find a fit that
                    matches your skills.
                  </p>
                  <Link
                    href="/jobs"
                    className="text-brand-fg hover:text-brand-fg-muted mt-4 inline-flex text-sm font-medium underline-offset-4 hover:underline"
                  >
                    Browse open roles →
                  </Link>
                </div>
              </div>
            </li>
            <li className="border-border relative flex flex-col rounded-2xl border bg-card p-6 text-left shadow-sm">
              <div className="flex items-start gap-4">
                <span
                  className="bg-brand text-brand-on-filled flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold"
                  aria-hidden
                >
                  2
                </span>
                <div className="min-w-0 flex-1">
                  <div className="bg-brand/10 text-brand-fg mb-2 flex h-9 w-9 items-center justify-center rounded-lg">
                    <UserPlus className="size-5" aria-hidden />
                  </div>
                  <h3 className="font-semibold text-foreground">
                    Create an account
                  </h3>
                  <p className="text-muted-foreground mt-2 text-sm">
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
            <li className="border-border relative flex flex-col rounded-2xl border bg-card p-6 text-left shadow-sm">
              <div className="flex items-start gap-4">
                <span
                  className="bg-brand text-brand-on-filled flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold"
                  aria-hidden
                >
                  3
                </span>
                <div className="min-w-0 flex-1">
                  <div className="bg-brand/10 text-brand-fg mb-2 flex h-9 w-9 items-center justify-center rounded-lg">
                    <MousePointerClick className="size-5" aria-hidden />
                  </div>
                  <h3 className="font-semibold text-foreground">
                    Apply with one click
                  </h3>
                  <p className="text-muted-foreground mt-2 text-sm">
                    With your profile complete, submit applications in seconds
                    — no retyping your story every time.
                  </p>
                  <Link
                    href="/jobs"
                    className="text-brand-fg hover:text-brand-fg-muted mt-4 inline-flex text-sm font-medium underline-offset-4 hover:underline"
                  >
                    Find a role to apply →
                  </Link>
                </div>
              </div>
            </li>
          </ol>
        </section>

        {/* Two-column feature section */}
        <section className="border-border grid gap-10 border-t pt-10 text-sm md:grid-cols-2">
          <div className="space-y-4">
            <h2 className="text-base font-semibold">For job seekers</h2>
            <ul className="text-muted-foreground space-y-3">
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
            <ul className="text-muted-foreground space-y-3">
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
    </div>
  );
}
