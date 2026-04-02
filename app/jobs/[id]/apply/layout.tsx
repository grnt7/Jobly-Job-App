import type { Metadata } from "next";
import { getPublishedJobForSeo } from "@/lib/seo/published-job";

type Props = {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const job = await getPublishedJobForSeo(id);

  if (!job) {
    return {
      title: "Apply",
      robots: { index: false, follow: true },
    };
  }

  return {
    title: `Apply · ${job.title}`,
    description: `Submit your application for ${job.title} on Jobly.`,
    robots: { index: false, follow: true },
  };
}

export default function ApplyJobLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
