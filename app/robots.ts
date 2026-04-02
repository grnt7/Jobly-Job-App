import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const base = siteUrl();

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/employer/",
        "/my-profile",
        "/my-applications",
        "/create-organization",
        "/server",
      ],
    },
    sitemap: `${base}/sitemap.xml`,
    host: new URL(base).host,
  };
}
