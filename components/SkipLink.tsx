import Link from "next/link";

export function SkipLink() {
  return (
    <Link
      href="#main-content"
      className="bg-background text-foreground focus-visible:ring-ring fixed top-3 left-3 z-[100] -translate-y-[200%] rounded-md border border-border px-3 py-2 text-sm font-medium shadow focus-visible:translate-y-0 focus-visible:ring-3 focus-visible:ring-offset-2 focus-visible:outline-none"
    >
      Skip to main content
    </Link>
  );
}
