"use client";

import * as React from "react";
import Link from "next/link";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

type ExperienceRow = {
  company: string;
  title: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
};

type EducationRow = {
  school: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate: string;
  description: string;
};

const emptyExperience = (): ExperienceRow => ({
  company: "",
  title: "",
  startDate: "",
  endDate: "",
  current: false,
  description: "",
});

const emptyEducation = (): EducationRow => ({
  school: "",
  degree: "",
  fieldOfStudy: "",
  startDate: "",
  endDate: "",
  description: "",
});

export default function MyProfilePage() {
  const profile = useQuery(api.candidateProfiles.getMyProfile, {});
  const upsert = useMutation(api.candidateProfiles.upsertMyProfile);
  const generateResumeUploadUrl = useMutation(api.resumes.generateResumeUploadUrl);
  const myResumeUrl = useQuery(api.resumes.getMyResumeUrl, {});

  const [headline, setHeadline] = React.useState("");
  const [summary, setSummary] = React.useState("");
  const [location, setLocation] = React.useState("");
  const [skillInput, setSkillInput] = React.useState("");
  const [keywordInput, setKeywordInput] = React.useState("");
  const [skills, setSkills] = React.useState<string[]>([]);
  const [keywords, setKeywords] = React.useState<string[]>([]);
  const [resumeFileId, setResumeFileId] = React.useState<Id<"_storage"> | null>(null);
  const [resumePending, setResumePending] = React.useState(false);
  const [experience, setExperience] = React.useState<ExperienceRow[]>([
    emptyExperience(),
  ]);
  const [education, setEducation] = React.useState<EducationRow[]>([
    emptyEducation(),
  ]);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [resumeError, setResumeError] = React.useState<string | null>(null);
  const [savedAt, setSavedAt] = React.useState<number | null>(null);

  React.useEffect(() => {
    if (!profile) return;
    setHeadline(profile.headline);
    setSummary(profile.summary);
    setLocation(profile.location ?? "");
    setSkills(profile.skills);
    setKeywords(profile.keywords);
    setResumeFileId(profile.resumeFileId ?? null);
    setExperience(
      profile.experience.length > 0
        ? profile.experience.map((e) => ({
            company: e.company,
            title: e.title,
            startDate: e.startDate,
            endDate: e.endDate ?? "",
            current: e.current,
            description: e.description ?? "",
          }))
        : [emptyExperience()],
    );
    setEducation(
      profile.education.length > 0
        ? profile.education.map((e) => ({
            school: e.school,
            degree: e.degree ?? "",
            fieldOfStudy: e.fieldOfStudy ?? "",
            startDate: e.startDate ?? "",
            endDate: e.endDate ?? "",
            description: e.description ?? "",
          }))
        : [emptyEducation()],
    );
  }, [profile]);

  async function handleResumeSelected(file: File | null) {
    setResumeError(null);
    if (!file) return;

    if (file.type !== "application/pdf") {
      setResumeError("Resume must be a PDF.");
      return;
    }
    const maxBytes = 5 * 1024 * 1024;
    if (file.size > maxBytes) {
      setResumeError("Resume must be 5MB or smaller.");
      return;
    }

    setResumePending(true);
    try {
      const uploadUrl = await generateResumeUploadUrl({});
      const res = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": "application/pdf" },
        body: file,
      });
      if (!res.ok) {
        throw new Error("Upload failed");
      }
      const json = (await res.json()) as { storageId?: string };
      if (!json.storageId) {
        throw new Error("Upload did not return a storageId");
      }
      setResumeFileId(json.storageId as Id<"_storage">);
    } catch (err) {
      setResumeError(err instanceof Error ? err.message : "Could not upload resume");
    } finally {
      setResumePending(false);
    }
  }

  function addSkill() {
    const s = skillInput.trim();
    if (!s || skills.includes(s)) return;
    setSkills((prev) => [...prev, s]);
    setSkillInput("");
  }

  function addKeyword() {
    const k = keywordInput.trim();
    if (!k || keywords.includes(k)) return;
    setKeywords((prev) => [...prev, k]);
    setKeywordInput("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await upsert({
        headline,
        summary,
        location: location.trim() || undefined,
        skills,
        keywords,
        resumeFileId: resumeFileId ?? undefined,
        experience: experience.map((row) => ({
          company: row.company,
          title: row.title,
          startDate: row.startDate,
          endDate: row.endDate.trim() || undefined,
          current: row.current,
          description: row.description.trim() || undefined,
        })),
        education: education.map((row) => ({
          school: row.school,
          degree: row.degree.trim() || undefined,
          fieldOfStudy: row.fieldOfStudy.trim() || undefined,
          startDate: row.startDate.trim() || undefined,
          endDate: row.endDate.trim() || undefined,
          description: row.description.trim() || undefined,
        })),
      });
      setSavedAt(Date.now());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save profile");
    } finally {
      setSaving(false);
    }
  }

  if (profile === undefined) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <p className="text-sm text-muted-foreground">Loading profile…</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <nav className="mb-6 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground hover:underline">
          Home
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">My profile</span>
      </nav>

      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">My profile</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Employers see this profile when you apply while signed in. Complete
          all sections to unlock applications.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {error && (
          <Alert variant="destructive">
            <AlertTitle>Could not save</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        {savedAt && !error && (
          <Alert>
            <AlertTitle>Profile saved</AlertTitle>
            <AlertDescription>
              Last saved {new Date(savedAt).toLocaleString()}.
            </AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Basics</CardTitle>
            <CardDescription>
              Headline and summary appear at the top of your candidate profile.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="headline">Headline</Label>
              <Input
                id="headline"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="e.g. Product designer · 6 years in SaaS"
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City, region, or Remote"
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="summary">Summary</Label>
              <Textarea
                id="summary"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                rows={6}
                placeholder="What you do, what you’re looking for, and what you bring — at least a few sentences."
                className="mt-1.5"
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Minimum 30 characters for a complete profile.
              </p>
            </div>

            <Separator />
            <div>
              <Label htmlFor="resume">Resume (PDF, optional)</Label>
              <Input
                id="resume"
                type="file"
                accept="application/pdf"
                disabled={resumePending}
                className="mt-1.5"
                onChange={(e) => handleResumeSelected(e.target.files?.[0] ?? null)}
              />
              {resumeError ? (
                <p className="mt-1 text-xs text-destructive">{resumeError}</p>
              ) : resumePending ? (
                <p className="mt-1 text-xs text-muted-foreground">Uploading…</p>
              ) : null}
              <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                <span>
                  {resumeFileId ? "Resume selected" : "No resume selected"}
                  {resumeFileId && myResumeUrl
                    ? " · Attached to profile"
                    : resumeFileId
                      ? " · Save profile to attach"
                      : ""}
                </span>
                {myResumeUrl ? (
                  <a
                    href={myResumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                  >
                    View resume
                  </a>
                ) : null}
                {resumeFileId ? (
                  <button
                    type="button"
                    onClick={() => setResumeFileId(null)}
                    className={cn(buttonVariants({ variant: "link" }), "h-auto p-0 text-xs")}
                  >
                    Remove
                  </button>
                ) : null}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Skills & keywords</CardTitle>
            <CardDescription>
              Add at least one skill or keyword. Keywords help search and
              matching.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {skills.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSkills((prev) => prev.filter((x) => x !== s))}
                  className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/50 px-3 py-1 text-xs font-medium hover:bg-muted"
                >
                  {s}
                  <span className="text-muted-foreground">×</span>
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <Input
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSkill();
                  }
                }}
                placeholder="Add a skill"
                className="max-w-xs"
              />
              <button
                type="button"
                className={cn(buttonVariants({ variant: "secondary", size: "sm" }))}
                onClick={addSkill}
              >
                Add
              </button>
            </div>
            <Separator />
            <div className="flex flex-wrap gap-2">
              {keywords.map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() =>
                    setKeywords((prev) => prev.filter((x) => x !== k))
                  }
                  className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/50 px-3 py-1 text-xs font-medium hover:bg-muted"
                >
                  {k}
                  <span className="text-muted-foreground">×</span>
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <Input
                value={keywordInput}
                onChange={(e) => setKeywordInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addKeyword();
                  }
                }}
                placeholder="Add a keyword"
                className="max-w-xs"
              />
              <button
                type="button"
                className={cn(buttonVariants({ variant: "secondary", size: "sm" }))}
                onClick={addKeyword}
              >
                Add
              </button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div>
              <CardTitle>Work experience</CardTitle>
              <CardDescription>
                At least one role with company and title.
              </CardDescription>
            </div>
            <button
              type="button"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
              onClick={() => setExperience((prev) => [...prev, emptyExperience()])}
            >
              Add role
            </button>
          </CardHeader>
          <CardContent className="space-y-6">
            {experience.map((row, i) => (
              <div key={i} className="space-y-3 rounded-lg border border-border p-4">
                <div className="flex justify-end">
                  {experience.length > 1 && (
                    <button
                      type="button"
                      className={cn(
                        buttonVariants({ variant: "ghost", size: "sm" }),
                        "text-destructive",
                      )}
                      onClick={() =>
                        setExperience((prev) => prev.filter((_, j) => j !== i))
                      }
                    >
                      Remove
                    </button>
                  )}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <Label htmlFor={`co-${i}`}>Company</Label>
                    <Input
                      id={`co-${i}`}
                      value={row.company}
                      onChange={(e) =>
                        setExperience((prev) =>
                          prev.map((r, j) =>
                            j === i ? { ...r, company: e.target.value } : r,
                          ),
                        )
                      }
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor={`title-${i}`}>Title</Label>
                    <Input
                      id={`title-${i}`}
                      value={row.title}
                      onChange={(e) =>
                        setExperience((prev) =>
                          prev.map((r, j) =>
                            j === i ? { ...r, title: e.target.value } : r,
                          ),
                        )
                      }
                      className="mt-1.5"
                    />
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <Label htmlFor={`start-${i}`}>Start</Label>
                    <Input
                      id={`start-${i}`}
                      value={row.startDate}
                      onChange={(e) =>
                        setExperience((prev) =>
                          prev.map((r, j) =>
                            j === i ? { ...r, startDate: e.target.value } : r,
                          ),
                        )
                      }
                      placeholder="2021-03"
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor={`end-${i}`}>End</Label>
                    <Input
                      id={`end-${i}`}
                      value={row.endDate}
                      onChange={(e) =>
                        setExperience((prev) =>
                          prev.map((r, j) =>
                            j === i ? { ...r, endDate: e.target.value } : r,
                          ),
                        )
                      }
                      placeholder="Present if current"
                      disabled={row.current}
                      className="mt-1.5"
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-sm">
                  <Checkbox
                    checked={row.current}
                    onCheckedChange={(v) =>
                      setExperience((prev) =>
                        prev.map((r, j) =>
                          j === i
                            ? { ...r, current: v === true, endDate: v === true ? "" : r.endDate }
                            : r,
                        ),
                      )
                    }
                  />
                  I currently work here
                </label>
                <div>
                  <Label htmlFor={`exp-desc-${i}`}>Description</Label>
                  <Textarea
                    id={`exp-desc-${i}`}
                    value={row.description}
                    onChange={(e) =>
                      setExperience((prev) =>
                        prev.map((r, j) =>
                          j === i ? { ...r, description: e.target.value } : r,
                        ),
                      )
                    }
                    rows={3}
                    className="mt-1.5"
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div>
              <CardTitle>Education</CardTitle>
              <CardDescription>
                At least one school. Add degrees or programs as needed.
              </CardDescription>
            </div>
            <button
              type="button"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
              onClick={() => setEducation((prev) => [...prev, emptyEducation()])}
            >
              Add school
            </button>
          </CardHeader>
          <CardContent className="space-y-6">
            {education.map((row, i) => (
              <div key={i} className="space-y-3 rounded-lg border border-border p-4">
                <div className="flex justify-end">
                  {education.length > 1 && (
                    <button
                      type="button"
                      className={cn(
                        buttonVariants({ variant: "ghost", size: "sm" }),
                        "text-destructive",
                      )}
                      onClick={() =>
                        setEducation((prev) => prev.filter((_, j) => j !== i))
                      }
                    >
                      Remove
                    </button>
                  )}
                </div>
                <div>
                  <Label htmlFor={`school-${i}`}>School</Label>
                  <Input
                    id={`school-${i}`}
                    value={row.school}
                    onChange={(e) =>
                      setEducation((prev) =>
                        prev.map((r, j) =>
                          j === i ? { ...r, school: e.target.value } : r,
                        ),
                      )
                    }
                    className="mt-1.5"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <Label htmlFor={`deg-${i}`}>Degree</Label>
                    <Input
                      id={`deg-${i}`}
                      value={row.degree}
                      onChange={(e) =>
                        setEducation((prev) =>
                          prev.map((r, j) =>
                            j === i ? { ...r, degree: e.target.value } : r,
                          ),
                        )
                      }
                      placeholder="B.S., Bootcamp, etc."
                      className="mt-1.5"
                    />
                  </div>
                  <div>
                    <Label htmlFor={`field-${i}`}>Field of study</Label>
                    <Input
                      id={`field-${i}`}
                      value={row.fieldOfStudy}
                      onChange={(e) =>
                        setEducation((prev) =>
                          prev.map((r, j) =>
                            j === i ? { ...r, fieldOfStudy: e.target.value } : r,
                          ),
                        )
                      }
                      className="mt-1.5"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor={`edu-desc-${i}`}>Notes</Label>
                  <Textarea
                    id={`edu-desc-${i}`}
                    value={row.description}
                    onChange={(e) =>
                      setEducation((prev) =>
                        prev.map((r, j) =>
                          j === i ? { ...r, description: e.target.value } : r,
                        ),
                      )
                    }
                    rows={2}
                    className="mt-1.5"
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={saving}
            className={cn(buttonVariants({ variant: "default" }))}
          >
            {saving ? "Saving…" : "Save profile"}
          </button>
          <Link href="/jobs" className={cn(buttonVariants({ variant: "outline" }))}>
            Browse jobs
          </Link>
        </div>
      </form>
    </div>
  );
}
