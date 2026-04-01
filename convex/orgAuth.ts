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
