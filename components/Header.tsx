"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog } from "@base-ui/react/dialog";
import {
  SignInButton,
  SignUpButton,
  UserButton,
  OrganizationSwitcher,
  SignedIn,
  SignedOut,
} from "@clerk/nextjs";
import { Menu, X } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./theme-toggle";

const navLinkClass =
  "text-foreground/85 hover:text-foreground focus-visible:ring-ring/50 rounded-md px-2 py-2.5 text-sm font-medium transition-[color,box-shadow] focus-visible:ring-3 focus-visible:outline-none md:py-2 min-h-11 inline-flex items-center md:min-h-0";

function MobileNavLink({
  href,
  children,
  onNavigate,
}: {
  href: string;
  children: React.ReactNode;
  onNavigate: () => void;
}) {
  return (
    <Link
      href={href}
      className={navLinkClass}
      onClick={onNavigate}
    >
      {children}
    </Link>
  );
}

export default function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/85 pt-[max(0.75rem,env(safe-area-inset-top,0px))] backdrop-blur [-webkit-tap-highlight-color:transparent]">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 pb-3">
        <Link
          href="/"
          className="focus-visible:ring-ring/50 flex shrink-0 items-center gap-2 rounded-md focus-visible:ring-3 focus-visible:outline-none"
        >
          <span className="bg-brand text-brand-on-filled flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold">
            J
          </span>
          <span className="text-brand-fg text-lg font-semibold tracking-tight">
            Jobly
          </span>
        </Link>

        <nav
          className="hidden items-center gap-1 md:flex"
          aria-label="Main"
        >
          <Link href="/jobs" className={navLinkClass}>
            Browse jobs
          </Link>
          <SignedIn>
            <Link href="/my-profile" className={navLinkClass}>
              My profile
            </Link>
            <Link href="/my-applications" className={navLinkClass}>
              My applications
            </Link>
          </SignedIn>
          <Link href="/employer" className={navLinkClass}>
            For employers
          </Link>
        </nav>

        <div className="flex items-center gap-2 md:gap-3">
          <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen} modal>
            <Dialog.Trigger
              type="button"
              className={cn(
                buttonVariants({ variant: "ghost", size: "icon" }),
                "md:hidden size-11",
              )}
              aria-label="Open menu"
            >
              <Menu className="size-5" aria-hidden />
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Backdrop
                className="data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] transition-[opacity]"
                style={{ overscrollBehavior: "contain" }}
              />
              <Dialog.Popup
                className="bg-background data-[ending-style]:translate-x-4 data-[ending-style]:opacity-0 data-[starting-style]:translate-x-4 data-[starting-style]:opacity-0 fixed inset-y-0 right-0 z-50 flex w-[min(100vw-2rem,20rem)] flex-col border-l border-border p-4 shadow-lg transition-[transform,opacity]"
                style={{ overscrollBehavior: "contain" }}
              >
                <div className="mb-4 flex items-center justify-between gap-2">
                  <Dialog.Title className="text-lg font-semibold">
                    Menu
                  </Dialog.Title>
                  <Dialog.Close
                    type="button"
                    className={cn(
                      buttonVariants({ variant: "ghost", size: "icon" }),
                      "size-11 shrink-0",
                    )}
                    aria-label="Close menu"
                  >
                    <X className="size-5" aria-hidden />
                  </Dialog.Close>
                </div>
                <Dialog.Description className="sr-only">
                  Site navigation and account actions
                </Dialog.Description>
                <nav
                  className="flex flex-col gap-1"
                  aria-label="Mobile main"
                >
                  <MobileNavLink
                    href="/jobs"
                    onNavigate={() => setMobileOpen(false)}
                  >
                    Browse jobs
                  </MobileNavLink>
                  <SignedIn>
                    <MobileNavLink
                      href="/my-profile"
                      onNavigate={() => setMobileOpen(false)}
                    >
                      My profile
                    </MobileNavLink>
                    <MobileNavLink
                      href="/my-applications"
                      onNavigate={() => setMobileOpen(false)}
                    >
                      My applications
                    </MobileNavLink>
                  </SignedIn>
                  <MobileNavLink
                    href="/employer"
                    onNavigate={() => setMobileOpen(false)}
                  >
                    For employers
                  </MobileNavLink>
                </nav>
                <div className="mt-6 flex flex-col gap-3 border-t border-border pt-4">
                  <SignedOut>
                    <SignInButton mode="modal">
                      <button
                        type="button"
                        className={cn(
                          buttonVariants({ variant: "outline" }),
                          "h-11 w-full",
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
                          "h-11 w-full",
                        )}
                      >
                        Get started
                      </button>
                    </SignUpButton>
                  </SignedOut>
                  <SignedIn>
                    <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
                      Organization
                    </p>
                    <OrganizationSwitcher
                      hidePersonal
                      afterCreateOrganizationUrl="/employer"
                      afterSelectOrganizationUrl="/employer"
                    />
                  </SignedIn>
                </div>
              </Dialog.Popup>
            </Dialog.Portal>
          </Dialog.Root>

          <ThemeToggle />
          <SignedOut>
            <SignInButton mode="modal">
              <button
                type="button"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "hidden h-9 md:inline-flex",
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
                  "hidden h-9 md:inline-flex",
                )}
              >
                Get started
              </button>
            </SignUpButton>
          </SignedOut>
          <SignedIn>
            <div className="hidden md:block">
              <OrganizationSwitcher
                hidePersonal
                afterCreateOrganizationUrl="/employer"
                afterSelectOrganizationUrl="/employer"
              />
            </div>
          </SignedIn>
          <UserButton />
        </div>
      </div>
    </header>
  );
}
