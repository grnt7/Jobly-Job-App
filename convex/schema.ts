import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// The schema is entirely optional.
// You can delete this file (schema.ts) and the
// app will continue to work.
// The schema provides more precise TypeScript types.
export default defineSchema({
  numbers: defineTable({
    value: v.number(),
  }),

  jobs: defineTable({
    organizationId: v.string(), // Clerk organization id
    createdBy: v.string(), // Clerk user id who created the job
    title: v.string(),
    description: v.string(),
    location: v.string(),
    employmentType: v.string(), // e.g. full-time, part-time, contract
    status: v.string(), // e.g. draft, published, closed
    publishedAt: v.optional(v.number()),
  })
    .index("by_organizationId", ["organizationId"])
    .index("by_status", ["status"]),

  applications: defineTable({
    jobId: v.id("jobs"),
    applicantId: v.optional(v.string()), // Clerk user id if signed in
    name: v.string(),
    email: v.string(),
    coverLetter: v.optional(v.string()),
  })
    .index("by_jobId", ["jobId"])
    .index("by_applicantId", ["applicantId"]),

  users: defineTable({
    clerkId: v.string(), // Clerk user id
    email: v.string(),
    firstName: v.optional(v.string()),
    lastName: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
  }).index("by_clerkId", ["clerkId"]),
});
