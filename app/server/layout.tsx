import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Server demo",
  robots: { index: false, follow: false },
};

export default function ServerDemoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
