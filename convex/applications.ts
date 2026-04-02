import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { assertOrganizationMatchesJwt } from "./orgAuth";
import {
  isProfileComplete,
  profilePublicValidator,
} from "./candidateProfiles";
import { assertValidResumeFile } from "./resumes";

export const applyToJob = mutation({
  args: {
    jobId: v.id("jobs"),
    name: v.string(),
    email: v.string(),
    coverLetter: v.optional(v.string()),
    resumeFileId: v.optional(v.id("_storage")),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();

    const job = await ctx.db.get(args.jobId);
    if (!job) {
      throw new Error("Job not found");
    }
    if (job.status !== "published") {
      throw new Error("Cannot apply to an unpublished job");
    }

    if (identity) {
      const profile = await ctx.db
        .query("candidateProfiles")
        .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
        .unique();
      if (!profile || !isProfileComplete(profile)) {
        throw new Error(
          "Complete your candidate profile before applying. Visit My profile to finish.",
        );
      }
    }

    if (args.resumeFileId) {
      await assertValidResumeFile(ctx, args.resumeFileId);
    }

    await ctx.db.insert("applications", {
      jobId: args.jobId,
      applicantId: identity?.subject ?? undefined,
      name: args.name,
      email: args.email,
      coverLetter: args.coverLetter,
      resumeFileId: args.resumeFileId,
    });

    return null;
  },
});

export const listApplicationsForJob = query({
  args: {
    jobId: v.id("jobs"),
    organizationId: v.string(),
  },
  returns: v.array(
    v.object({
      _id: v.id("applications"),
      _creationTime: v.number(),
      jobId: v.id("jobs"),
      applicantId: v.optional(v.string()),
      name: v.string(),
      email: v.string(),
      coverLetter: v.optional(v.string()),
      resumeFileId: v.optional(v.id("_storage")),
      resumeUrl: v.optional(v.string()),
      profile: v.union(v.null(), profilePublicValidator),
    }),
  ),
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Must be signed in to view applications");
    }

    const job = await ctx.db.get(args.jobId);
    if (!job) {
      throw new Error("Job not found");
    }
    if (job.organizationId !== args.organizationId) {
      throw new Error("Cannot view applications for another organization");
    }
    assertOrganizationMatchesJwt(identity, args.organizationId);

    const applications = await ctx.db
      .query("applications")
      .withIndex("by_jobId", (q) => q.eq("jobId", args.jobId))
      .order("desc")
      .collect();

    return await Promise.all(
      applications.map(async (app) => {
        const resumeUrl = app.resumeFileId
          ? ((await ctx.storage.getUrl(app.resumeFileId)) ?? undefined)
          : undefined;
        if (!app.applicantId) {
          return { ...app, resumeUrl, profile: null };
        }
        const p = await ctx.db
          .query("candidateProfiles")
          .withIndex("by_clerkId", (q) => q.eq("clerkId", app.applicantId!))
          .unique();
        if (!p) {
          return { ...app, resumeUrl, profile: null };
        }
        return {
          ...app,
          resumeUrl,
          profile: {
            headline: p.headline,
            summary: p.summary,
            location: p.location,
            skills: p.skills,
            keywords: p.keywords,
            experience: p.experience,
            education: p.education,
          },
        };
      }),
    );
  },
});

export const listApplicationsForCurrentUser = query({
  args: {},
  returns: v.array(
    v.object({
      _id: v.id("applications"),
      _creationTime: v.number(),
      jobId: v.id("jobs"),
      applicantId: v.optional(v.string()),
      name: v.string(),
      email: v.string(),
      coverLetter: v.optional(v.string()),
      resumeFileId: v.optional(v.id("_storage")),
      resumeUrl: v.optional(v.string()),
      jobTitle: v.optional(v.string()),
      jobLocation: v.optional(v.string()),
      jobStatus: v.optional(v.string()),
    }),
  ),
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Must be signed in to view your applications");
    }

    const applications = await ctx.db
      .query("applications")
      .withIndex("by_applicantId", (q) => q.eq("applicantId", identity.subject))
      .order("desc")
      .collect();

    const enriched = await Promise.all(
      applications.map(async (app) => {
        const job = await ctx.db.get(app.jobId);
        const resumeUrl = app.resumeFileId
          ? ((await ctx.storage.getUrl(app.resumeFileId)) ?? undefined)
          : undefined;
        return {
          ...app,
          resumeUrl,
          jobTitle: job?.title,
          jobLocation: job?.location,
          jobStatus: job?.status,
        };
      }),
    );

    return enriched;
  },
});

const seedFirstNames = [
  "Alex",
  "Sam",
  "Jordan",
  "Taylor",
  "Morgan",
  "Riley",
  "Casey",
  "Avery",
];

const seedLastNames = [
  "Smith",
  "Johnson",
  "Brown",
  "Davis",
  "Miller",
  "Wilson",
  "Moore",
  "Taylor",
];

function pick<T>(items: T[], seed: number) {
  return items[seed % items.length];
}

export const seedApplicationsForJob = mutation({
  args: {
    jobId: v.id("jobs"),
    organizationId: v.string(),
    count: v.optional(v.number()),
  },
  returns: v.object({
    applicationsCreated: v.number(),
  }),
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Must be signed in to seed applications");
    }

    const job = await ctx.db.get(args.jobId);
    if (!job) {
      throw new Error("Job not found");
    }
    if (job.organizationId !== args.organizationId) {
      throw new Error("Cannot seed applications for another organization");
    }
    assertOrganizationMatchesJwt(identity, args.organizationId);

    const count = Math.min(Math.max(Math.floor(args.count ?? 10), 1), 50);
    let applicationsCreated = 0;

    for (let i = 0; i < count; i += 1) {
      const firstName = pick(seedFirstNames, i + Date.now());
      const lastName = pick(seedLastNames, i * 7 + Date.now());
      const fullName = `${firstName} ${lastName}`;
      const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}.${Date.now()}${i}@example.com`;

      await ctx.db.insert("applications", {
        jobId: args.jobId,
        applicantId: i % 3 === 0 ? `seed_applicant_${Date.now()}_${i}` : undefined,
        name: fullName,
        email,
        coverLetter:
          i % 2 === 0
            ? `Hello, I am excited to apply for ${job.title} and can contribute quickly.`
            : undefined,
      });
      applicationsCreated += 1;
    }

    return { applicationsCreated };
  },
});

