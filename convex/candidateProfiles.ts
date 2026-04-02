import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import type { Doc } from "./_generated/dataModel";
import { assertValidResumeFile } from "./resumes";

export const experienceEntryValidator = v.object({
  company: v.string(),
  title: v.string(),
  startDate: v.string(),
  endDate: v.optional(v.string()),
  current: v.boolean(),
  description: v.optional(v.string()),
});

export const educationEntryValidator = v.object({
  school: v.string(),
  degree: v.optional(v.string()),
  fieldOfStudy: v.optional(v.string()),
  startDate: v.optional(v.string()),
  endDate: v.optional(v.string()),
  description: v.optional(v.string()),
});

/** Public shape returned to employers alongside applications. */
export const profilePublicValidator = v.object({
  headline: v.string(),
  summary: v.string(),
  location: v.optional(v.string()),
  skills: v.array(v.string()),
  keywords: v.array(v.string()),
  experience: v.array(experienceEntryValidator),
  education: v.array(educationEntryValidator),
});

const MAX_SKILLS = 40;
const MAX_KEYWORDS = 40;
const MAX_EXPERIENCE = 15;
const MAX_EDUCATION = 10;

export function isProfileComplete(doc: Doc<"candidateProfiles">): boolean {
  const headlineOk = doc.headline.trim().length > 0;
  const summaryOk = doc.summary.trim().length >= 30;
  const expOk =
    doc.experience.length > 0 &&
    doc.experience.every(
      (e) => e.company.trim().length > 0 && e.title.trim().length > 0,
    );
  const eduOk =
    doc.education.length > 0 &&
    doc.education.every((e) => e.school.trim().length > 0);
  const tagsOk =
    doc.skills.some((s) => s.trim().length > 0) ||
    doc.keywords.some((k) => k.trim().length > 0);
  return headlineOk && summaryOk && expOk && eduOk && tagsOk;
}

function normalizeSkillsKeywords(skills: string[], keywords: string[]) {
  const norm = (arr: string[], max: number) =>
    arr.map((s) => s.trim()).filter(Boolean).slice(0, max);
  return {
    skills: norm(skills, MAX_SKILLS),
    keywords: norm(keywords, MAX_KEYWORDS),
  };
}

export const getMyProfile = query({
  args: {},
  returns: v.union(
    v.null(),
    v.object({
      _id: v.id("candidateProfiles"),
      _creationTime: v.number(),
      clerkId: v.string(),
      headline: v.string(),
      summary: v.string(),
      location: v.optional(v.string()),
      skills: v.array(v.string()),
      keywords: v.array(v.string()),
      resumeFileId: v.optional(v.id("_storage")),
      experience: v.array(experienceEntryValidator),
      education: v.array(educationEntryValidator),
    }),
  ),
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    return await ctx.db
      .query("candidateProfiles")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();
  },
});

export const isMyProfileComplete = query({
  args: {},
  returns: v.object({
    complete: v.boolean(),
  }),
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return { complete: false };
    }

    const doc = await ctx.db
      .query("candidateProfiles")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!doc) return { complete: false };
    return { complete: isProfileComplete(doc) };
  },
});

export const upsertMyProfile = mutation({
  args: {
    headline: v.string(),
    summary: v.string(),
    location: v.optional(v.string()),
    skills: v.array(v.string()),
    keywords: v.array(v.string()),
    resumeFileId: v.optional(v.id("_storage")),
    experience: v.array(experienceEntryValidator),
    education: v.array(educationEntryValidator),
  },
  returns: v.id("candidateProfiles"),
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      throw new Error("Must be signed in to save your profile");
    }

    if (args.experience.length > MAX_EXPERIENCE) {
      throw new Error(`At most ${MAX_EXPERIENCE} experience entries`);
    }
    if (args.education.length > MAX_EDUCATION) {
      throw new Error(`At most ${MAX_EDUCATION} education entries`);
    }

    const { skills, keywords } = normalizeSkillsKeywords(
      args.skills,
      args.keywords,
    );

    if (args.resumeFileId) {
      await assertValidResumeFile(ctx, args.resumeFileId);
    }

    const payload = {
      clerkId: identity.subject,
      headline: args.headline.trim(),
      summary: args.summary.trim(),
      location: args.location?.trim() || undefined,
      skills,
      keywords,
      resumeFileId: args.resumeFileId,
      experience: args.experience.map((e) => ({
        company: e.company.trim(),
        title: e.title.trim(),
        startDate: e.startDate.trim(),
        endDate: e.endDate?.trim() || undefined,
        current: e.current,
        description: e.description?.trim() || undefined,
      })),
      education: args.education.map((e) => ({
        school: e.school.trim(),
        degree: e.degree?.trim() || undefined,
        fieldOfStudy: e.fieldOfStudy?.trim() || undefined,
        startDate: e.startDate?.trim() || undefined,
        endDate: e.endDate?.trim() || undefined,
        description: e.description?.trim() || undefined,
      })),
    };

    const existing = await ctx.db
      .query("candidateProfiles")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (existing) {
      await ctx.db.patch(existing._id, payload);
      return existing._id;
    }

    return await ctx.db.insert("candidateProfiles", payload);
  },
});
