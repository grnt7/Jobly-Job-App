import type { MetadataRoute } from "next";
import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { siteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: base,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${base}/jobs`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
  ];

  try {
    const jobs = await fetchQuery(api.jobs.listPublishedJobs, {
      limit: 200,
    });
    const jobEntries: MetadataRoute.Sitemap = jobs.map((job) => ({
      url: `${base}/jobs/${job._id}`,
      lastModified: new Date(job.publishedAt ?? job._creationTime),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));
    return [...staticRoutes, ...jobEntries];
  } catch {
    return staticRoutes;
  }
}
