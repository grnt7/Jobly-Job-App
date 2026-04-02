import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { assertCanPostJobs, assertOrganizationMatchesJwt } from "./orgAuth";
import { resolveEffectiveSalaryDisplay, withResolvedSalary } from "./seedSalary";
export const listPublishedJobs = query({
  args: {
    limit: v.optional(v.number()),
    /** Case-insensitive substring match on title, description, or location. */
    search: v.optional(v.string()),
    /** When set, only jobs with this employment type (e.g. full-time). Omit or empty for all. */
    employmentType: v.optional(v.string()),
    /** When true, only jobs whose location mentions "remote" (case-insensitive). */
    remoteOnly: v.optional(v.boolean()),
  },
  returns: v.array(
    v.object({
      _id: v.id("jobs"),
      _creationTime: v.number(),
      organizationId: v.string(),
      createdBy: v.string(),
      title: v.string(),
      description: v.string(),
      location: v.string(),
      employmentType: v.string(),
      salaryDisplay: v.optional(v.string()),
      status: v.string(),
      publishedAt: v.optional(v.number()),
    }),
  ),
  handler: async (ctx, args) => {
    const limit = Math.min(args.limit ?? 100, 200);
    const maxScan = 500;

    const jobs = await ctx.db
      .query("jobs")
      .withIndex("by_status", (q) => q.eq("status", "published"))
      .order("desc")
      .take(maxScan);

    let result = jobs;

    const q = args.search?.trim().toLowerCase();
    if (q) {
      result = result.filter((j) => {
        const salary = resolveEffectiveSalaryDisplay(j)?.toLowerCase() ?? "";
        return (
          j.title.toLowerCase().includes(q) ||
          j.description.toLowerCase().includes(q) ||
          j.location.toLowerCase().includes(q) ||
          salary.includes(q)
        );
      });
    }

    if (
      args.employmentType &&
      args.employmentType.length > 0 &&
      args.employmentType !== "all"
    ) {
      result = result.filter((j) => j.employmentType === args.employmentType);
    }

    if (args.remoteOnly) {
      result = result.filter((j) => /remote/i.test(j.location));
    }

    return result.slice(0, limit).map(withResolvedSalary);
  },
});

export const getJob = query({
  args: {
    jobId: v.id("jobs"),
  },
  returns: v.union(
    v.null(),
    v.object({
      _id: v.id("jobs"),
      _creationTime: v.number(),
      organizationId: v.string(),
      createdBy: v.string(),
      title: v.string(),
      description: v.string(),
      location: v.string(),
      employmentType: v.string(),
      salaryDisplay: v.optional(v.string()),
      status: v.string(),
      publishedAt: v.optional(v.number()),
    }),
  ),
  handler: async (ctx, args) => {
    const job = await ctx.db.get(args.jobId);
    if (!job) return null;
    return withResolvedSalary(job);
  },
});

/** Public job detail — only returns published jobs (no draft leakage). */
export const getPublishedJob = query({
  args: {
    jobId: v.id("jobs"),
  },
  returns: v.union(
    v.null(),
    v.object({
      _id: v.id("jobs"),
      _creationTime: v.number(),
      organizationId: v.string(),
      createdBy: v.string(),
      title: v.string(),
      description: v.string(),
      location: v.string(),
      employmentType: v.string(),
      salaryDisplay: v.optional(v.string()),
      status: v.string(),
      publishedAt: v.optional(v.number()),
    }),
  ),
  handler: async (ctx, args) => {
    const job = await ctx.db.get(args.jobId);
    if (!job || job.status !== "published") return null;
    return withResolvedSalary(job);
  },
});

export const listJobsForOrganization = query({
  args: {
    organizationId: v.string(),
  },
  returns: v.array(
    v.object({
      _id: v.id("jobs"),
      _creationTime: v.number(),
      organizationId: v.string(),
      createdBy: v.string(),
      title: v.string(),
      description: v.string(),
      location: v.string(),
      employmentType: v.string(),
      salaryDisplay: v.optional(v.string()),
      status: v.string(),
      publishedAt: v.optional(v.number()),
    }),
  ),
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Must be signed in to list organization jobs");
    }
    assertOrganizationMatchesJwt(identity, args.organizationId);

    const jobs = await ctx.db
      .query("jobs")
      .withIndex("by_organizationId", (q) =>
        q.eq("organizationId", args.organizationId),
      )
      .order("desc")
      .collect();

    return jobs.map(withResolvedSalary);
  },
});

export const createJob = mutation({
  args: {
    organizationId: v.string(),
    title: v.string(),
    description: v.string(),
    location: v.string(),
    employmentType: v.string(),
    salaryDisplay: v.optional(v.string()),
    publish: v.optional(v.boolean()),
  },
  returns: v.id("jobs"),
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Must be signed in to create a job");
    }
    assertOrganizationMatchesJwt(identity, args.organizationId);
    assertCanPostJobs(identity);

    const now = Date.now();
    const status = args.publish ? "published" : "draft";

    const jobId = await ctx.db.insert("jobs", {
      organizationId: args.organizationId,
      createdBy: identity.subject,
      title: args.title,
      description: args.description,
      location: args.location,
      employmentType: args.employmentType,
      salaryDisplay: args.salaryDisplay?.trim() || undefined,
      status,
      publishedAt: args.publish ? now : undefined,
    });

    return jobId;
  },
});

export const updateJob = mutation({
  args: {
    jobId: v.id("jobs"),
    organizationId: v.string(),
    title: v.optional(v.string()),
    description: v.optional(v.string()),
    location: v.optional(v.string()),
    employmentType: v.optional(v.string()),
    salaryDisplay: v.optional(v.string()),
    status: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Must be signed in to update a job");
    }

    const job = await ctx.db.get(args.jobId);
    if (!job) {
      throw new Error("Job not found");
    }

    if (job.organizationId !== args.organizationId) {
      throw new Error("Cannot modify a job from another organization");
    }
    assertOrganizationMatchesJwt(identity, args.organizationId);

    const patch: Partial<{
      title: string;
      description: string;
      location: string;
      employmentType: string;
      salaryDisplay?: string;
      status: string;
      publishedAt?: number;
    }> = {};

    if (args.title !== undefined) patch.title = args.title;
    if (args.description !== undefined) patch.description = args.description;
    if (args.location !== undefined) patch.location = args.location;
    if (args.employmentType !== undefined)
      patch.employmentType = args.employmentType;
    if (args.salaryDisplay !== undefined)
      patch.salaryDisplay = args.salaryDisplay.trim() || undefined;
    if (args.status !== undefined) {
      patch.status = args.status;
      if (args.status === "published" && job.publishedAt === undefined) {
        patch.publishedAt = Date.now();
      }
      if (args.status !== "published") {
        patch.publishedAt = undefined;
      }
    }

    await ctx.db.patch(args.jobId, patch);
    return null;
  },
});

export const deleteJob = mutation({
  args: {
    jobId: v.id("jobs"),
    organizationId: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Must be signed in to delete a job");
    }

    const job = await ctx.db.get(args.jobId);
    if (!job) {
      throw new Error("Job not found");
    }

    if (job.organizationId !== args.organizationId) {
      throw new Error("Cannot delete a job from another organization");
    }
    assertOrganizationMatchesJwt(identity, args.organizationId);

    await ctx.db.delete(args.jobId);
    return null;
  },
});

