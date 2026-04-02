import type { Doc } from "./_generated/dataModel";

export const seedJobTitles = [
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
] as const;

const seedFullTimeSalaries = [
  "$145,000 – $185,000 USD",
  "$160,000 – $210,000 USD",
  "$125,000 – $165,000 USD",
  "$150,000 – $190,000 USD",
  "$110,000 – $145,000 USD",
  "$85,000 – $115,000 USD",
  "$95,000 – $130,000 USD",
  "$55,000 – $72,000 USD",
  "$175,000 – $230,000 USD",
  "$130,000 – $170,000 USD",
];

export function pick<T>(items: readonly T[] | T[], seed: number): T {
  const arr = items as T[];
  return arr[seed % arr.length];
}

export function hashJobId(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i += 1) {
    h = (h * 33 + id.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function seedSalaryDisplay(seed: number, employmentType: string): string {
  const t = employmentType.toLowerCase();
  if (t === "internship") {
    return pick(
      [
        "$52,000 – $68,000 USD",
        "$28 – $35/hr USD",
        "$3,200 – $4,000/mo USD",
      ],
      seed,
    );
  }
  if (t === "contract") {
    return pick(
      [
        "$85 – $115/hr USD",
        "$7,500 – $10,000/mo USD",
        "$120 – $150/hr USD",
      ],
      seed,
    );
  }
  if (t === "part-time") {
    return pick(
      [
        "$65,000 – $88,000 USD (0.8 FTE)",
        "$55 – $78/hr USD",
        "$45,000 – $62,000 USD (0.6 FTE)",
      ],
      seed,
    );
  }
  return pick(seedFullTimeSalaries, seed);
}

export const SEEDED_DESCRIPTION_MARKER = "Seeded posting for";
export const COMPENSATION_BLOCK = "\n\nCompensation: ";

type JobSalarySource = Pick<
  Doc<"jobs">,
  "_id" | "title" | "description" | "employmentType" | "salaryDisplay"
>;

/**
 * Salary shown in UI: stored field, embedded description line, or derived for legacy seeded rows.
 */
export function resolveEffectiveSalaryDisplay(job: JobSalarySource): string | undefined {
  const direct = job.salaryDisplay?.trim();
  if (direct) return direct;

  const i = job.description.indexOf(COMPENSATION_BLOCK);
  if (i >= 0) {
    const rest = job.description.slice(i + COMPENSATION_BLOCK.length).trim();
    if (!rest) return undefined;
    const line = rest.split("\n")[0]?.trim();
    return line || rest;
  }

  if (job.description.includes(SEEDED_DESCRIPTION_MARKER)) {
    const titleIdx = (seedJobTitles as readonly string[]).indexOf(job.title);
    const seed = titleIdx >= 0 ? titleIdx : hashJobId(String(job._id));
    return seedSalaryDisplay(seed, job.employmentType);
  }

  return undefined;
}

export function withResolvedSalary<T extends JobSalarySource>(job: T): T {
  const salaryDisplay = resolveEffectiveSalaryDisplay(job);
  return { ...job, salaryDisplay };
}
