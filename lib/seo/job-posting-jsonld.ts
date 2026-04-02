import type { Doc } from "@/convex/_generated/dataModel";

type PublishedJob = Doc<"jobs">;

function schemaEmploymentType(raw: string): string {
  const t = raw.toLowerCase().replace(/\s+/g, "-");
  const map: Record<string, string> = {
    "full-time": "FULL_TIME",
    "part-time": "PART_TIME",
    contract: "CONTRACTOR",
    internship: "INTERN",
  };
  return map[t] ?? "OTHER";
}

export function buildJobPostingJsonLd(
  job: PublishedJob,
  canonicalJobUrl: string,
): Record<string, unknown> {
  const datePosted = new Date(
    job.publishedAt ?? job._creationTime,
  ).toISOString();

  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: job.description,
    datePosted,
    employmentType: schemaEmploymentType(job.employmentType),
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: job.location,
      },
    },
    hiringOrganization: {
      "@type": "Organization",
      name: "Jobly",
    },
    directApply: true,
    url: canonicalJobUrl,
  };
}
