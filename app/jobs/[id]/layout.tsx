import type { Metadata } from "next";
import { getPublishedJobForSeo } from "@/lib/seo/published-job";
import { buildJobPostingJsonLd } from "@/lib/seo/job-posting-jsonld";
import { siteUrl } from "@/lib/site";

type Props = {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
};

function truncateDescription(text: string, max = 160): string {
  const plain = text.replace(/\s+/g, " ").trim();
  if (plain.length <= max) return plain;
  return `${plain.slice(0, Math.max(0, max - 1)).trim()}…`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const job = await getPublishedJobForSeo(id);
  const path = `/jobs/${id}`;

  if (!job) {
    return {
      title: "Job",
      description: "This listing is not available on Jobly.",
      robots: { index: false, follow: true },
      alternates: { canonical: path },
    };
  }

  const description = truncateDescription(job.description);

  return {
    title: job.title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: job.title,
      description,
      url: path,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: job.title,
      description,
    },
  };
}

export default async function JobDetailLayout({ children, params }: Props) {
  const { id } = await params;
  const job = await getPublishedJobForSeo(id);
  const base = siteUrl();
  const canonicalJobUrl = `${base}/jobs/${id}`;

  const jsonLd = job ? buildJobPostingJsonLd(job, canonicalJobUrl) : null;

  return (
    <>
      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      ) : null}
      {children}
    </>
  );
}
