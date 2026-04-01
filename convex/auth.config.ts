import { AuthConfig } from "convex/server";

const clerkIssuerDomain = process.env.CLERK_JWT_ISSUER_DOMAIN;
if (!clerkIssuerDomain) {
  throw new Error(
    "CLERK_JWT_ISSUER_DOMAIN must be set on the Convex Dashboard (Settings → Environment Variables). Use the Issuer URL from your Clerk 'convex' JWT template.",
  );
}

export default {
  providers: [
    {
      // Add org_id to the Clerk "convex" JWT template (e.g. org_id: "{{org.id}}")
      // so convex/orgAuth.ts can enforce org-scoped mutations. See Convex dashboard env.
      // See https://docs.convex.dev/auth/clerk#configuring-dev-and-prod-instances
      domain: clerkIssuerDomain,
      applicationID: "convex",
    },
  ],
} satisfies AuthConfig;
