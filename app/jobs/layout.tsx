import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Open roles",
  description:
    "Browse published job listings on Jobly. Filter by role type, location, and remote-friendly options.",
  alternates: {
    canonical: "/jobs",
  },
  openGraph: {
    title: "Open roles · Jobly",
    description:
      "Browse published job listings on Jobly. Filter by role type, location, and remote-friendly options.",
    url: "/jobs",
  },
};

export default function JobsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
