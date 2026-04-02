import { cache } from "react";
import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

/**
 * Deduped Convex fetch for SEO metadata + JSON-LD in the same request.
 */
export const getPublishedJobForSeo = cache(async (rawId: string) => {
  if (!rawId || rawId.length < 8) {
    return null;
  }
  try {
    return await fetchQuery(api.jobs.getPublishedJob, {
      jobId: rawId as Id<"jobs">,
    });
  } catch {
    return null;
  }
});
