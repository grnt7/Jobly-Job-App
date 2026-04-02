"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { X } from "lucide-react";

const STORAGE_KEY = "jobly_candidate_profile_banner_dismissed";

export function CandidateOnboardingBanner() {
  const pathname = usePathname();
  const { user, isLoaded: userLoaded } = useUser();
  const profileStatus = useQuery(
    api.candidateProfiles.isMyProfileComplete,
    userLoaded && user ? {} : "skip",
  );

  const [dismissed, setDismissed] = React.useState(false);

  React.useEffect(() => {
    try {
      setDismissed(sessionStorage.getItem(STORAGE_KEY) === "1");
    } catch {
      setDismissed(false);
    }
  }, []);

  const hideForRoute =
    pathname.startsWith("/my-profile") ||
    pathname.startsWith("/employer") ||
    pathname.startsWith("/create-organization");

  const shouldShow =
    userLoaded &&
    user &&
    !hideForRoute &&
    profileStatus !== undefined &&
    !profileStatus.complete &&
    !dismissed;

  function dismiss() {
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* ignore */
    }
    setDismissed(true);
  }

  if (!shouldShow) return null;

  return (
    <div
      role="status"
      className="border-brand/30 bg-brand/10 border-b"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-foreground text-sm">
          <span className="font-semibold">Finish your candidate profile</span>{" "}
          to apply while signed in and show employers your experience and
          skills.
        </p>
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/my-profile"
            className={cn(
              buttonVariants({ size: "sm" }),
              "bg-brand text-brand-on-filled hover:bg-brand/90",
            )}
          >
            Complete profile
          </Link>
          <button
            type="button"
            onClick={dismiss}
            className="text-brand-fg hover:bg-brand/15 inline-flex size-8 items-center justify-center rounded-md"
            aria-label="Dismiss"
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  );
}
