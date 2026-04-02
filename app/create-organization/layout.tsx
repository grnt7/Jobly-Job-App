import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create organization",
  robots: { index: false, follow: false },
};

export default function CreateOrganizationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
