import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { assertOrganizationMatchesJwt } from "./orgAuth";

const MAX_RESUME_BYTES = 5 * 1024 * 1024;

type StorageDoc = {
  _id: Id<"_storage">;
  _creationTime: number;
  contentType?: string;
  sha256: string;
  size: number;
};

export async function assertValidResumeFile(
  ctx: { db: { system: { get: (table: "_storage", id: Id<"_storage">) => Promise<StorageDoc | null> } } },
  fileId: Id<"_storage">,
): Promise<void> {
  const meta = await ctx.db.system.get("_storage", fileId);
  if (!meta) {
    throw new Error("Resume file not found");
  }
  if (meta.contentType !== "application/pdf") {
    throw new Error("Resume must be a PDF");
  }
  if (meta.size > MAX_RESUME_BYTES) {
    throw new Error("Resume must be 5MB or smaller");
  }
}

export const generateResumeUploadUrl = mutation({
  args: {},
  returns: v.string(),
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

export const getMyResumeUrl = query({
  args: {},
  returns: v.union(v.null(), v.string()),
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const profile = await ctx.db
      .query("candidateProfiles")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!profile?.resumeFileId) return null;
    return await ctx.storage.getUrl(profile.resumeFileId);
  },
});

export const getApplicationResumeUrl = query({
  args: {
    applicationId: v.id("applications"),
    organizationId: v.string(),
  },
  returns: v.union(v.null(), v.string()),
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Must be signed in to view resumes");
    }

    const application = await ctx.db.get(args.applicationId);
    if (!application) return null;
    if (!application.resumeFileId) return null;

    const job = await ctx.db.get(application.jobId);
    if (!job) return null;
    if (job.organizationId !== args.organizationId) {
      throw new Error("Cannot view resume for another organization");
    }

    assertOrganizationMatchesJwt(identity, args.organizationId);

    return await ctx.storage.getUrl(application.resumeFileId);
  },
});

