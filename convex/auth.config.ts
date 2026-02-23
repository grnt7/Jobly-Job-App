import { AuthConfig } from "convex/server";

export default {
  providers: [
    {
      // Set CLERK_JWT_ISSUER_DOMAIN on the Convex Dashboard (dev and prod) to your
      // Clerk "convex" JWT template Issuer URL. For org-scoped auth, add a custom
      // claim (e.g. org_id: "{{org.id}}") to that template.
      // See https://docs.convex.dev/auth/clerk#configuring-dev-and-prod-instances
      domain: process.env.CLERK_JWT_ISSUER_DOMAIN,
      applicationID: "convex",
    },
  ],
} satisfies AuthConfig;
