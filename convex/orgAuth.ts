import type { UserIdentity } from "convex/server";

/**
 * When the Clerk "convex" JWT template includes `org_id` (e.g. `{{org.id}}`),
 * enforce that the client cannot spoof a different organization.
 * If `org_id` is absent, we skip this check (configure JWT for production).
 */
export function assertOrganizationMatchesJwt(
  identity: UserIdentity,
  organizationId: string,
): void {
  const claim = identity.org_id;
  if (claim === undefined || claim === null) {
    return;
  }
  if (String(claim) !== organizationId) {
    throw new Error("Active organization does not match this request");
  }
}

/**
 * Server-side billing guard for job posting.
 *
 * Expected JWT custom claim in Clerk "convex" template:
 *   can_post_jobs: true
 *
 * For local/dev ergonomics, set CONVEX_DISABLE_BILLING_GUARD=1 in Convex env
 * to bypass this check temporarily.
 */
export function assertCanPostJobs(identity: UserIdentity): void {
  if (process.env.CONVEX_DISABLE_BILLING_GUARD === "1") {
    return;
  }

  const claim = (identity as UserIdentity & { can_post_jobs?: unknown })
    .can_post_jobs;

  const allowed =
    claim === true ||
    claim === 1 ||
    claim === "1" ||
    claim === "true" ||
    claim === "TRUE";

  if (!allowed) {
    throw new Error(
      "Your organization plan does not allow job posting. Add can_post_jobs=true to the Clerk convex JWT template or upgrade the plan.",
    );
  }
}
