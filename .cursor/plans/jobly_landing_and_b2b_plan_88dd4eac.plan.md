---
name: Jobly Landing and B2B Plan
overview: Plan for an Indeed-style job board with a public landing page, B2C job applications, and employer-side flows using Clerk Organizations plus Clerk Billing (B2B) for subscription-gated job postings, all on Convex + Next.js.
todos: []
isProject: false
---

# Jobly: Landing Page, Organizations, and Clerk Billing (B2B)

## Current state

- **Stack**: Next.js 16, Convex, Clerk (already in [app/layout.tsx](app/layout.tsx), [ConvexClientProvider](components/ConvexClientProvider.tsx)).
- **Auth**: Clerk provider present; [convex/auth.config.ts](convex/auth.config.ts) Clerk provider is commented out (needs uncomment + `CLERK_JWT_ISSUER_DOMAIN` in Convex env).
- **Data**: Only a placeholder `numbers` table in [convex/schema.ts](convex/schema.ts); no jobs or applications yet.
- **UI**: Single home page with sign-in/sign-up and a demo “numbers” feature.

## Target architecture

```mermaid
flowchart LR
  subgraph public [Public]
    Landing[Landing Page]
    Jobs[Job Listings]
    Apply[Apply as Candidate]
  end
  subgraph employer [Employer B2B]
    Org[Clerk Organizations]
    Billing[Clerk Billing for Orgs]
    Post[Create Job Postings]
  end
  subgraph backend [Backend]
    ConvexDB[(Convex DB)]
  end
  Landing --> Jobs
  Jobs --> Apply
  Apply --> ConvexDB
  Org --> Billing
  Billing --> Post
  Post --> ConvexDB
```



- **B2C**: Anyone can browse jobs and apply (signed-in or guest, depending on your product choice).
- **B2B**: Employers sign in with Clerk, use **Clerk Organizations** (one org per company, multiple members, roles). Access to **create job postings** is gated by **Clerk Billing** (organization-level subscription).

References: [Clerk Billing overview](https://clerk.com/docs/guides/billing/overview), [Clerk Organizations overview](https://clerk.com/docs/organizations/overview), [Clerk Billing for B2B SaaS](https://clerk.com/docs/vue/billing/b2b-saas) (concepts apply to Next.js/React).

---

## 1. Landing page

- **Purpose**: Marketing + clear split between “Find a job” (B2C) and “Post jobs” (employers).
- **Location**: Replace or refactor [app/page.tsx](app/page.tsx) as the main landing route.
- **Content**: Hero, value props, two primary CTAs:
  - **Job seekers**: “Browse jobs” → `/jobs` (public job list).
  - **Employers**: “For employers” / “Post jobs” → sign-in or org onboarding, then pricing/billing or dashboard.
- **Tech**: Keep existing header with `<UserButton />`; add optional `<OrganizationSwitcher />` when signed in (so employers can switch orgs). No Convex schema changes.

---

## 2. Clerk Organizations (employer side)

- **Enable**: In Clerk Dashboard → Organizations (enable and configure).
- **Use case**: One organization per employer/company; multiple members per org; roles (e.g. admin, member) for “who can post jobs” vs “who can manage billing”.
- **In app**:
  - Use Clerk’s `<OrganizationSwitcher />` and org-aware routes (e.g. `/dashboard`, `/org/[slug]/...` or `/employer/...`).
  - After sign-in, employers create or select an organization; then they see employer dashboard / billing / job posting flows scoped to that org.
- **Convex**: Store `organizationId` (Clerk org id) on job documents so all job CRUD is org-scoped. Pass `orgId` from client (from `useAuth()` or `auth()`) and/or include it in the Convex JWT (see section 5) so mutations can enforce “user’s active org matches job’s org”.

Docs: [Organizations overview](https://clerk.com/docs/organizations/overview), [Create and manage](https://clerk.com/docs/guides/organizations/create-and-manage), [Roles and permissions](https://clerk.com/docs/guides/organizations/control-access/roles-and-permissions).

---

## 3. Clerk Billing (B2B, per official docs)

- **Model**: B2B only for this app — charge **organizations** (not individual users). Follow [Clerk Billing overview](https://clerk.com/docs/guides/billing/overview) and the **Billing for B2B SaaS** path (e.g. [B2B SaaS billing](https://clerk.com/docs/vue/billing/b2b-saas)).
- **Setup**:
  - In Clerk Dashboard: [Billing Settings](https://dashboard.clerk.com/~/billing/settings) → enable Billing; connect Stripe (dev vs prod: use Clerk dev gateway for dev, separate Stripe account for prod).
  - [Subscription plans](https://dashboard.clerk.com/~/billing/plans): create **Plans for Organizations** (e.g. “Free”, “Employer Basic”, “Employer Pro”); add **Features** (e.g. `job_posts` or `job_posts_limit_10`) and attach to plans.
- **In app**:
  - **Pricing page**: Use Clerk’s `<PricingTable for="organization" />` (or equivalent Next.js billing component) so the **active organization** can subscribe. Typically shown after employer signs in and selects/creates an org.
  - **Checkout**: Use Clerk’s checkout flow for “organization” (e.g. [checkout with new payment method](https://clerk.com/docs/nextjs/guides/development/custom-flows/billing/checkout-new-payment-method)) with `for="organization"` and the chosen plan; optionally use prebuilt Account Portal for managing payment method and subscription.
  - **Gating job postings**: Before allowing “Create job”, check that the **organization** has the right Plan/Feature (e.g. `has({ plan: 'employer_basic' })` or `has({ feature: 'job_posts' })`). Use server-side `auth().has()` in Next.js and/or Clerk’s `<Protect plan="..." />` or `<Protect feature="..." />` on the “create job” page or form.
- **Webhooks (optional but recommended)**: [Billing webhooks](https://clerk.com/docs/guides/development/webhooks/billing) to track subscription lifecycle and payment failures; can sync subscription status to Convex if you want a local cache of “org has active subscription”.

Important: Plans and subscriptions are managed in Clerk (not in Stripe); Stripe is used for payment processing only. Use separate Stripe accounts for dev and prod.

---

## 4. Convex: schema and core functions

- **Schema** ([convex/schema.ts](convex/schema.ts)):
  - **jobs**: `organizationId` (string, Clerk org id), `title`, `description`, `location`, `employmentType`, `createdBy` (Clerk userId), optional `status`/`publishedAt`, etc. Index: `by_organizationId`, optionally `by_organizationId_and_created` for “my jobs” list.
  - **applications**: `jobId` (Id<"jobs">), `applicantId` (Clerk userId or optional guest identifier), `email`, `resumeStorageId?`, `coverLetter?`, `status`. Index: `by_jobId`, `by_applicantId`.
- **Public queries** (no auth required):
  - List published jobs (e.g. by `status === 'published'` or by `publishedAt`) with pagination; optional filters (location, type).
- **Org-scoped mutations** (employer):
  - `createJob`, `updateJob`, `deleteJob`, `listJobsByOrganization`: require authenticated user and that the job’s `organizationId` matches the caller’s **active organization**. Use identity from `ctx.auth.getUserIdentity()`; if Convex supports custom claims, require `orgId` in JWT and enforce it server-side to avoid client spoofing.
- **Application mutations**:
  - `applyToJob`: create application for a job (with optional auth: store `applicantId` if signed in).
- **Application queries**:
  - For employers: list applications for jobs that belong to their org (again enforce org via identity/orgId).

Follow existing Convex rules in [.cursor/rules/convex_rules.mdc] (validators, indexes, no `filter`, etc.).

---

## 5. Convex + Clerk: JWT and org context

- **Uncomment** the Clerk provider in [convex/auth.config.ts](convex/auth.config.ts) and set `CLERK_JWT_ISSUER_DOMAIN` in the Convex dashboard for dev (and prod).
- **JWT template in Clerk**: Create a “convex” JWT template (per [Convex + Clerk](https://docs.convex.dev/auth/clerk)) and add **custom claims** for the active organization so Convex can authorize org-scoped mutations without trusting client-only `orgId`. For example, add a claim such as `org_id` with value `{{org.id}}`. Then in Convex mutations, read `ctx.auth.getUserIdentity()` and compare `organizationId` on the job to the JWT’s org claim; reject if missing or mismatched.
- **Frontend**: Keep using `ConvexProviderWithClerk` and `useAuth`; when calling `createJob` / `updateJob`, pass the current `orgId` from `useAuth()` so the mutation can validate it against the JWT and use it when inserting/updating the job.

---

## 6. Route and UI structure (suggested)

- `app/page.tsx` – Landing (job seeker + employer CTAs).
- `app/jobs/page.tsx` – Public job list (Convex query); each job links to `app/jobs/[id]/page.tsx` for details and “Apply”.
- `app/jobs/[id]/apply/` – Application form; submit via Convex `applyToJob` mutation.
- `app/dashboard/` or `app/employer/` – Protected; requires sign-in. Show `<OrganizationSwitcher />`; if no org, prompt create/join.
- `app/dashboard/pricing/` or `app/employer/pricing/` – `<PricingTable for="organization" />`; optional custom checkout page using Clerk’s billing hooks with `for="organization"`.
- `app/dashboard/jobs/` or `app/employer/jobs/` – List/create/edit jobs for the active org; gate “Create job” with `has({ feature: '...' })` or `<Protect feature="job_posts">`.
- Middleware: Protect `/dashboard/`* (or `/employer/`*) with Clerk; optionally enforce “has active org” for employer routes.

---

## 7. Implementation order

1. **Convex auth**: Uncomment Clerk in `auth.config.ts`, set `CLERK_JWT_ISSUER_DOMAIN`, configure Clerk “convex” JWT template with `org_id` (or equivalent).
2. **Schema**: Add `jobs` and `applications` tables and indexes.
3. **Convex functions**: Public job list; org-scoped job CRUD (with orgId validation); applyToJob; employer list applications.
4. **Landing page**: New content and CTAs (Browse jobs, For employers).
5. **Clerk**: Enable Organizations in Dashboard; add OrganizationSwitcher and org-aware employer routes.
6. **Clerk Billing**: Enable Billing, create Organization plans and features, add pricing page and checkout; gate job creation with `has()` / `<Protect>`.
7. **Job list and apply**: Public `/jobs` and `/jobs/[id]` and apply flow.
8. **Employer dashboard**: List/create/edit jobs and view applications, all scoped to active org and subscription.

---

## 8. Clarifications that affect the plan

- **Apply as guest vs signed-in**: Decide whether applicants must sign in (Clerk) or can apply with email only; that determines whether `applications.applicantId` is required and whether you add a minimal “applicant” flow for guests.
- **Resume upload**: If applications include resumes, use Convex file storage for `resumeStorageId` and wire upload in the apply form.
- **Plan limits**: If “X jobs per month” is enforced by plan, implement either in Convex (count jobs per org in billing period and check before `createJob`) or via Clerk Features/custom logic after Billing webhooks.

This plan uses **Clerk Billing** and **Clerk Organizations** as in the official docs (overview, B2B for organizations, checkout, and feature/plan gating), with Convex as the source of truth for jobs and applications and Clerk as the source of truth for auth, org membership, and subscriptions.