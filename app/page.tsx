"use client";

import Link from "next/link";
import { SignUpButton } from "@clerk/nextjs";
import { SignInButton } from "@clerk/nextjs";
import { UserButton } from "@clerk/nextjs";

export default function Home() {
  return (
    <>
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur border-b border-slate-200 dark:border-slate-800">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="h-8 w-8 rounded-full bg-foreground text-background flex items-center justify-center text-sm font-bold">
              J
            </span>
            <span className="text-lg font-semibold tracking-tight">Jobly</span>
          </div>
          <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
            <Link href="/jobs" className="hover:text-slate-500">
              Browse jobs
            </Link>
            <Link href="/employer" className="hover:text-slate-500">
              For employers
            </Link>
          </nav>
          <div className="flex items-center gap-3">
            <SignInButton mode="modal">
              <button className="hidden rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-50 md:inline-block">
                Sign in
              </button>
            </SignInButton>
            <SignUpButton mode="modal">
              <button className="hidden rounded-md bg-foreground px-3 py-1.5 text-sm font-semibold text-background hover:opacity-90 md:inline-block">
                Get started
              </button>
            </SignUpButton>
            <UserButton />
          </div>
        </div>
      </header>

      <main className="mx-auto flex min-h-[calc(100vh-64px)] max-w-6xl flex-col gap-16 px-4 py-10 md:py-16">
        {/* Hero */}
        <section className="grid gap-10 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:items-center">
          <div className="flex flex-col gap-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span>Built with Clerk, Convex & Next.js</span>
            </div>
            <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl md:text-6xl">
              Your next great hire
              <span className="block text-foreground/70">is already here.</span>
            </h1>
            <p className="text-balance text-sm text-slate-600 dark:text-slate-300 sm:text-base">
              Jobly connects motivated candidates with modern teams. Browse
              curated roles, apply in minutes, and let organizations manage
              hiring, teams, and billing in one place.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/jobs"
                className="inline-flex items-center justify-center rounded-md bg-foreground px-5 py-2.5 text-sm font-semibold text-background shadow-sm hover:opacity-90"
              >
                Find your next job
              </Link>
              <SignUpButton mode="modal">
                <button className="inline-flex items-center justify-center rounded-md border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-900 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-100 dark:hover:bg-slate-900/60">
                  Post a job for free
                </button>
              </SignUpButton>
            </div>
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
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
            <h2 className="text-base font-semibold">Choose your path</h2>
            <div className="grid gap-3">
              <div className="rounded-xl bg-white p-4 dark:bg-slate-900">
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600">
                  For candidates
                </p>
                <p className="mt-1 text-sm text-slate-700 dark:text-slate-200">
                  Create a profile once and apply to roles with a few clicks.
                </p>
                <Link
                  href="/jobs"
                  className="mt-3 inline-flex text-xs font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                >
                  Browse open roles
                </Link>
              </div>
              <div className="rounded-xl bg-slate-900 p-4 text-slate-50 dark:bg-black">
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-300">
                  For employers
                </p>
                <p className="mt-1 text-sm">
                  Spin up an organization, invite your team, and start posting
                  roles in minutes.
                </p>
                <SignInButton mode="modal">
                  <button className="mt-3 inline-flex items-center rounded-md bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-900 hover:bg-white">
                    Sign in to post jobs
                  </button>
                </SignInButton>
              </div>
            </div>
          </div>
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
