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
      // For org-scoped auth, add a custom claim (e.g. org_id: "{{org.id}}") to that template.
      // See https://docs.convex.dev/auth/clerk#configuring-dev-and-prod-instances
      domain: clerkIssuerDomain,
      applicationID: "convex",
    },
  ],
} satisfies AuthConfig;
