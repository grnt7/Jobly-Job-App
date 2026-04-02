---
name: Seed Data Components Plan
overview: Add Convex seed mutations plus a dedicated UI component that seeds a specific Clerk user profile and seeds jobs/applications for a provided organization id. Seeding will be temporarily open for local development and use medium-volume defaults.
todos:
  - id: add-seed-mutations
    content: Implement user/org seeding mutations in Convex files with bounded counts
    status: pending
  - id: add-seed-ui-component
    content: Create SeedDataPanel component with inputs, actions, and result feedback
    status: pending
  - id: mount-seed-ui
    content: Mount seed panel in employer page for local use
    status: pending
  - id: verify-seeding-flow
    content: Run Convex codegen/lint and validate seeded records through existing queries
    status: pending
isProject: false
---

# Seed Data for Users, Organizations, Jobs, and Applications

## Scope

Implement a local-development seeding flow that supports:

- Seeding a profile for a provided Clerk user id.
- Seeding fake organizations/jobs/applications tied to a provided Clerk organization id.
- Running from a dedicated UI component with explicit input fields and buttons.

## Files to update

- [convex/user.ts](convex/user.ts)
- [convex/jobs.ts](convex/jobs.ts)
- [convex/applications.ts](convex/applications.ts)
- [convex/myFunctions.ts](convex/myFunctions.ts)
- [convex/_generated/api.d.ts](convex/_generated/api.d.ts) (auto-regenerated via Convex)
- [components/SeedDataPanel.tsx](components/SeedDataPanel.tsx) (new)
- [app/employer/page.tsx](app/employer/page.tsx) (or another admin route mount point)

## Implementation approach

1. Add seed-specific Convex mutations (temporarily public/open) that are idempotent enough for repeated local use:
  - `seedUserProfileByClerkId({ clerkUserId, email?, firstName?, lastName?, imageUrl? })`
  - `seedOrgJobsAndApplications({ organizationId, createdByClerkUserId, jobsCount=15, applicationsPerJob=5 })`
2. Generate realistic fake data in deterministic-ish batches:
  - Job titles, locations, employment types, descriptions, status mix (mostly `published`).
  - Applications with name/email/cover letter; a percentage linked to `applicantId` values.
3. Add a client component with controlled inputs:
  - Input A: Clerk User ID + optional profile fields, button "Seed My Profile".
  - Input B: Organization ID + optional creator Clerk user id, button "Seed Org Jobs + Applications".
  - Show loading, success counts, and inline errors.
4. Mount the component in an existing authenticated route (default: employer dashboard page) for easy manual use during development.

## Data shape mapping

- `users`: `clerkId`, `email`, `firstName`, `lastName`, `imageUrl`.
- `jobs`: `organizationId`, `createdBy`, `title`, `description`, `location`, `employmentType`, `status`, `publishedAt`.
- `applications`: `jobId`, `applicantId?`, `name`, `email`, `coverLetter?`.

## Defaults chosen

- Access mode: temporarily open/public local seeding endpoints.
- Volume: medium defaults (`15 jobs`, `~75 applications`).

## Validation and safety checks

- Basic argument validation (non-empty ids, bounded numeric counts).
- Cap counts to prevent accidental huge inserts in one click.
- Return structured summaries: inserted/updated counts and generated ids.

## Verification

- Run `npx convex dev` codegen sync.
- Trigger both buttons from the UI and verify:
  - User appears via existing `getUserByClerkId` query.
  - Org jobs appear via `listJobsForOrganization`.
  - Applications appear via `listApplicationsForJob`.
- Run lint check for touched files and fix any introduced issues.

