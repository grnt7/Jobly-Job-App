"use client";

import Link from "next/link";
import {
  SignInButton,
  SignUpButton,
  UserButton,
  OrganizationSwitcher,
  SignedIn,
  SignedOut,
} from "@clerk/nextjs";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./theme-toggle";

export default function Header() {
  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-background/80 backdrop-blur dark:border-slate-800">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full text-background text-sm font-bold bg-emerald-500">
            J
          </span>
          <span className="text-lg font-semibold tracking-tight text-emerald-500">Jobly</span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
          <Link href="/jobs" className="hover:text-slate-500">
            Browse jobs
          </Link>
          <SignedIn>
            <Link href="/my-profile" className="hover:text-slate-500">
              My profile
            </Link>
            <Link href="/my-applications" className="hover:text-slate-500">
              My applications
            </Link>
          </SignedIn>
          <Link href="/employer" className="hover:text-slate-500">
            For employers
          </Link>
        </nav>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <SignedOut>
            <SignInButton mode="modal">
              <button
                type="button"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "hidden md:inline-flex",
                )}
              >
                Sign in
              </button>
            </SignInButton>
            <SignUpButton mode="modal">
              <button
                type="button"
                className={cn(
                  buttonVariants({ variant: "default" }),
                  "hidden md:inline-flex",
                )}
              >
                Get started
              </button>
            </SignUpButton>
          </SignedOut>
          <SignedIn>
            <OrganizationSwitcher
              hidePersonal
              afterCreateOrganizationUrl="/employer"
              afterSelectOrganizationUrl="/employer"
            />
          </SignedIn>
          <UserButton />
        </div>
      </div>
    </header>
  );
}
