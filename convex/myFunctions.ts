import { v } from "convex/values";
import { query, mutation, action } from "./_generated/server";
import { api } from "./_generated/api";

// Write your Convex functions in any file inside this directory (`convex`).
// See https://docs.convex.dev/functions for more.

// You can read data from the database via a query:
export const listNumbers = query({
  // Validators for arguments.
  args: {
    count: v.number(),
  },

  // Query implementation.
  handler: async (ctx, args) => {
    //// Read the database as many times as you need here.
    //// See https://docs.convex.dev/database/reading-data.
    const numbers = await ctx.db
      .query("numbers")
      // Ordered by _creationTime, return most recent
      .order("desc")
      .take(args.count);
    return {
      viewer: (await ctx.auth.getUserIdentity())?.name ?? null,
      numbers: numbers.reverse().map((number) => number.value),
    };
  },
});

// You can write data to the database via a mutation:
export const addNumber = mutation({
  // Validators for arguments.
  args: {
    value: v.number(),
  },

  // Mutation implementation.
  handler: async (ctx, args) => {
    //// Insert or modify documents in the database here.
    //// Mutations can also read from the database like queries.
    //// See https://docs.convex.dev/database/writing-data.

    const id = await ctx.db.insert("numbers", { value: args.value });

    console.log("Added new document with id:", id);
    // Optionally, return a value from your mutation.
    // return id;
  },
});

// You can fetch data from and send data to third-party APIs via an action:
export const myAction = action({
  // Validators for arguments.
  args: {
    first: v.number(),
    second: v.string(),
  },

  // Action implementation.
  handler: async (ctx, args) => {
    //// Use the browser-like `fetch` API to send HTTP requests.
    //// See https://docs.convex.dev/functions/actions#calling-third-party-apis-and-using-npm-packages.
    // const response = await ctx.fetch("https://api.thirdpartyservice.com");
    // const data = await response.json();

    //// Query data by running Convex queries.
    const data = await ctx.runQuery(api.myFunctions.listNumbers, {
      count: 10,
    });
    console.log(data);

    //// Write data by running Convex mutations.
    await ctx.runMutation(api.myFunctions.addNumber, {
      value: args.first,
    });
  },
});

const seedJobTitles = [
  "Senior Frontend Engineer",
  "Backend Platform Engineer",
  "Full Stack Developer",
  "DevOps Engineer",
  "Product Designer",
  "Data Analyst",
  "QA Automation Engineer",
  "Technical Support Specialist",
  "Engineering Manager",
  "Mobile App Developer",
];

const seedLocations = [
  "Remote",
  "New York, NY",
  "San Francisco, CA",
  "Austin, TX",
  "London, UK",
  "Berlin, DE",
  "Toronto, CA",
];

const seedEmploymentTypes = ["full-time", "part-time", "contract", "internship"];

const firstNames = [
  "Alex",
  "Sam",
  "Jordan",
  "Taylor",
  "Morgan",
  "Riley",
  "Casey",
  "Avery",
  "Jamie",
  "Parker",
];

const lastNames = [
  "Smith",
  "Johnson",
  "Brown",
  "Davis",
  "Miller",
  "Wilson",
  "Moore",
  "Taylor",
  "Anderson",
  "Thomas",
];

function pick<T>(items: T[], seed: number) {
  return items[seed % items.length];
}

export const seedUserProfileByClerkId = mutation({
  args: {
    clerkUserId: v.string(),
    email: v.optional(v.string()),
    firstName: v.optional(v.string()),
    lastName: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
  },
  returns: v.object({
    userId: v.id("users"),
    wasCreated: v.boolean(),
  }),
  handler: async (ctx, args) => {
    const clerkUserId = args.clerkUserId.trim();
    if (!clerkUserId) {
      throw new Error("clerkUserId is required");
    }

    const existing = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", clerkUserId))
      .unique();

    const email =
      args.email?.trim() || `${clerkUserId.replace(/[^a-zA-Z0-9]/g, "")}@seed.jobly.dev`;

    const payload = {
      clerkId: clerkUserId,
      email,
      firstName: args.firstName?.trim() || "Seeded",
      lastName: args.lastName?.trim() || "User",
      imageUrl: args.imageUrl?.trim() || undefined,
    };

    if (existing) {
      await ctx.db.patch(existing._id, payload);
      return { userId: existing._id, wasCreated: false };
    }

    const userId = await ctx.db.insert("users", payload);
    return { userId, wasCreated: true };
  },
});

export const seedOrgJobsAndApplications = mutation({
  args: {
    organizationId: v.string(),
    createdByClerkUserId: v.string(),
    jobsCount: v.optional(v.number()),
    applicationsPerJob: v.optional(v.number()),
    includeExistingOrgJobs: v.optional(v.boolean()),
  },
  returns: v.object({
    jobsCreated: v.number(),
    applicationsCreated: v.number(),
  }),
  handler: async (ctx, args) => {
    const organizationId = args.organizationId.trim();
    const createdBy = args.createdByClerkUserId.trim();
    if (!organizationId) throw new Error("organizationId is required");
    if (!createdBy) throw new Error("createdByClerkUserId is required");

    const jobsCount = Math.min(Math.max(Math.floor(args.jobsCount ?? 15), 1), 40);
    const applicationsPerJob = Math.min(
      Math.max(Math.floor(args.applicationsPerJob ?? 5), 0),
      20,
    );
    const includeExistingOrgJobs = args.includeExistingOrgJobs ?? true;

    let jobsCreated = 0;
    let applicationsCreated = 0;

    for (let i = 0; i < jobsCount; i += 1) {
      const title = pick(seedJobTitles, i);
      const location = pick(seedLocations, i * 2);
      const employmentType = pick(seedEmploymentTypes, i * 3);
      const published = i % 5 !== 0;
      const now = Date.now();

      const jobId = await ctx.db.insert("jobs", {
        organizationId,
        createdBy,
        title,
        description: `Seeded posting for ${title}. Team ${i + 1} is hiring to grow product delivery and customer impact.`,
        location,
        employmentType,
        status: published ? "published" : "draft",
        publishedAt: published ? now - i * 60_000 : undefined,
      });

      jobsCreated += 1;

      for (let j = 0; j < applicationsPerJob; j += 1) {
        const base = i * applicationsPerJob + j;
        const firstName = pick(firstNames, base);
        const lastName = pick(lastNames, base * 7);
        const fullName = `${firstName} ${lastName}`;
        const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${base}@example.com`;

        await ctx.db.insert("applications", {
          jobId,
          // Ensure some seeded applications appear in "My applications"
          // when this seed is run with the current signed-in Clerk user id.
          applicantId:
            base % 4 === 0
              ? createdBy
              : base % 3 === 0
                ? `seed_applicant_${base}`
                : undefined,
          name: fullName,
          email,
          coverLetter:
            base % 4 === 0
              ? `Hello team, I am excited to apply for ${title} and can contribute immediately.`
              : undefined,
        });
        applicationsCreated += 1;
      }
    }

    if (includeExistingOrgJobs && applicationsPerJob > 0) {
      const existingOrgJobs = await ctx.db
        .query("jobs")
        .withIndex("by_organizationId", (q) => q.eq("organizationId", organizationId))
        .collect();

      for (let i = 0; i < existingOrgJobs.length; i += 1) {
        const job = existingOrgJobs[i];
        for (let j = 0; j < applicationsPerJob; j += 1) {
          const base = jobsCount * applicationsPerJob + i * applicationsPerJob + j;
          const firstName = pick(firstNames, base);
          const lastName = pick(lastNames, base * 7);
          const fullName = `${firstName} ${lastName}`;
          const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${base}@example.com`;

          await ctx.db.insert("applications", {
            jobId: job._id,
            applicantId:
              base % 4 === 0
                ? createdBy
                : base % 3 === 0
                  ? `seed_applicant_${base}`
                  : undefined,
            name: fullName,
            email,
            coverLetter:
              base % 4 === 0
                ? `Hello team, I am excited to apply for ${job.title} and can contribute immediately.`
                : undefined,
          });
          applicationsCreated += 1;
        }
      }
    }

    return { jobsCreated, applicationsCreated };
  },
});

export const getOrgSeedDiagnostics = query({
  args: {
    organizationId: v.string(),
  },
  returns: v.object({
    orgJobCount: v.number(),
    orgApplicationCount: v.number(),
    sampleJobApplicationCounts: v.array(
      v.object({
        jobId: v.id("jobs"),
        title: v.string(),
        applicationCount: v.number(),
      }),
    ),
  }),
  handler: async (ctx, args) => {
    const organizationId = args.organizationId.trim();
    if (!organizationId) {
      return {
        orgJobCount: 0,
        orgApplicationCount: 0,
        sampleJobApplicationCounts: [],
      };
    }

    const jobs = await ctx.db
      .query("jobs")
      .withIndex("by_organizationId", (q) => q.eq("organizationId", organizationId))
      .collect();

    let orgApplicationCount = 0;
    const sampleJobApplicationCounts: {
      jobId: typeof jobs[number]["_id"];
      title: string;
      applicationCount: number;
    }[] = [];

    for (let i = 0; i < jobs.length; i += 1) {
      const job = jobs[i];
      const apps = await ctx.db
        .query("applications")
        .withIndex("by_jobId", (q) => q.eq("jobId", job._id))
        .collect();
      orgApplicationCount += apps.length;

      if (i < 5) {
        sampleJobApplicationCounts.push({
          jobId: job._id,
          title: job.title,
          applicationCount: apps.length,
        });
      }
    }

    return {
      orgJobCount: jobs.length,
      orgApplicationCount,
      sampleJobApplicationCounts,
    };
  },
});
