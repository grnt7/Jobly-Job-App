"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dialog } from "@base-ui/react/dialog";
import {
  Briefcase,
  CreditCard,
  LayoutDashboard,
  Menu,
  X,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const links = [
  {
    href: "/employer",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    href: "/employer/jobs",
    label: "Jobs",
    icon: Briefcase,
  },
  {
    href: "/employer/pricing",
    label: "Pricing",
    icon: CreditCard,
  },
] as const;

function navLinkClass(active: boolean) {
  return cn(
    "focus-visible:ring-sidebar-ring flex min-h-11 items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-[color,background-color,box-shadow] focus-visible:ring-3 focus-visible:outline-none lg:min-h-0",
    active
      ? "bg-sidebar-accent text-sidebar-accent-foreground"
      : "text-sidebar-foreground hover:bg-sidebar-accent/80 hover:text-sidebar-accent-foreground",
  );
}

export function EmployerAppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <div className="mx-auto flex w-full max-w-7xl">
      <aside className="border-sidebar-border bg-sidebar text-sidebar-foreground hidden w-56 shrink-0 border-r lg:block">
        <nav
          className="sticky top-[calc(4.5rem+env(safe-area-inset-top,0px))] space-y-1 p-4"
          aria-label="Employer"
        >
          <p className="text-muted-foreground mb-3 px-3 text-xs font-semibold tracking-wide uppercase">
            Employer
          </p>
          {links.map(({ href, label, icon: Icon }) => {
            const active =
              href === "/employer"
                ? pathname === "/employer"
                : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={navLinkClass(active)}
              >
                <Icon className="size-4 shrink-0 opacity-80" aria-hidden />
                {label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="border-sidebar-border bg-sidebar/60 flex items-center justify-between gap-2 border-b px-4 py-3 lg:hidden">
          <p className="text-sm font-semibold">Employer</p>
          <Dialog.Root open={mobileOpen} onOpenChange={setMobileOpen} modal>
            <Dialog.Trigger
              type="button"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "h-11 gap-2",
              )}
              aria-label="Open employer menu"
            >
              <Menu className="size-4" aria-hidden />
              Menu
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Backdrop
                className="data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 fixed inset-0 z-40 bg-black/50 transition-[opacity]"
                style={{ overscrollBehavior: "contain" }}
              />
              <Dialog.Popup
                className="bg-sidebar text-sidebar-foreground data-[ending-style]:translate-y-4 data-[ending-style]:opacity-0 data-[starting-style]:translate-y-4 data-[starting-style]:opacity-0 fixed inset-x-0 bottom-0 z-50 max-h-[min(70vh,24rem)] rounded-t-xl border border-border p-4 shadow-lg transition-[transform,opacity]"
                style={{ overscrollBehavior: "contain" }}
              >
                <div className="mb-3 flex items-center justify-between">
                  <Dialog.Title className="text-base font-semibold">
                    Employer menu
                  </Dialog.Title>
                  <Dialog.Close
                    type="button"
                    className={cn(
                      buttonVariants({ variant: "ghost", size: "icon" }),
                      "size-11",
                    )}
                    aria-label="Close menu"
                  >
                    <X className="size-5" aria-hidden />
                  </Dialog.Close>
                </div>
                <Dialog.Description className="sr-only">
                  Navigate employer dashboard, jobs, and pricing
                </Dialog.Description>
                <nav className="flex flex-col gap-1" aria-label="Employer mobile">
                  {links.map(({ href, label, icon: Icon }) => {
                    const active =
                      href === "/employer"
                        ? pathname === "/employer"
                        : pathname.startsWith(href);
                    return (
                      <Link
                        key={href}
                        href={href}
                        className={navLinkClass(active)}
                        onClick={() => setMobileOpen(false)}
                      >
                        <Icon className="size-4 shrink-0 opacity-80" aria-hidden />
                        {label}
                      </Link>
                    );
                  })}
                </nav>
              </Dialog.Popup>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
        <div className="flex-1 px-4 py-6 md:px-6 md:py-8">{children}</div>
      </div>
    </div>
  );
}
