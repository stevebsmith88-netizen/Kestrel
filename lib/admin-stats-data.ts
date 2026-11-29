import "server-only";
import { readyToApply } from "./profile-ready.ts";
import { countIn, gateC, hiresSummary, investorNumbers, percent, periodRange, ratio, repeatWithin, topCounts, weeklyCounts, type JobRow, type Period } from "@/lib/admin-stats";
import { EMPLOYEE_BANDS } from "@/lib/jobs";
import { demoAccountIds, loadAccountEmails } from "@/lib/account-emails";
import { supabaseAdmin } from "@/lib/supabase-server";

type Db = NonNullable<ReturnType<typeof supabaseAdmin>>;

// Reads every row of a table a page at a time (the database returns at most 1,000 at once).
async function fetchAll<T>(db: Db, table: string, columns: string, filter?: (q: ReturnType<Db["from"]>["select"] extends (...a: never[]) => infer R ? R : never) => unknown): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; from < 30000; from += 1000) {
    const base = db.from(table).select(columns);
    const query = (filter ? filter(base as never) : base) as unknown as { range: (a: number, b: number) => PromiseLike<{ data: T[] | null; error: unknown }> };
    const { data, error } = await query.range(from, from + 999);
    if (error || !data) break;
    rows.push(...data);
    if (data.length < 1000) break;
  }
  return rows;
}

const head = async (db: Db, table: string, apply?: (q: never) => unknown) => {
  const base = db.from(table).select("*", { count: "exact", head: true });
  const { count, error } = (await (apply ? apply(base as never) : base)) as { count: number | null; error: unknown };
  return error ? null : count;
};

export type Stats = Awaited<ReturnType<typeof loadStats>>;

// Everything the admin numbers page shows, worked out from the database.
const bandCounts = (bands: (string | null)[]) => [
  ...EMPLOYEE_BANDS.map((b) => ({ label: b.label, count: bands.filter((x) => x === b.value).length })),
  { label: "Not given", count: bands.filter((x) => !x).length },
];

export async function loadStats(period: Period) {
  const db = supabaseAdmin();
  if (!db) return null;
  const range = periodRange(period);

  const [allProfiles, waitlist, allEmployers, allJobs, allApplications, allCandidateProfiles, inReview, openReports, pendingClaims, allContacts, openSupport] = await Promise.all([
    fetchAll<{ id: string; role: string; created_at: string }>(db, "profiles", "id, role, created_at"),
    fetchAll<{ created_at: string; confirmed_at: string | null; unsubscribed_at: string | null }>(db, "waitlist", "created_at, confirmed_at, unsubscribed_at"),
    fetchAll<{ id: string; claimed: boolean; owner_id: string | null; created_at: string }>(db, "employers", "id, claimed, owner_id, created_at"),
    fetchAll<JobRow & { id: string; filled_via: string | null; filled_application_id: string | null }>(db, "jobs", "id, employer_id, status, posted_at, province, created_at, filled_via, filled_application_id"),
    fetchAll<{ job_id: string; candidate_id: string; created_at: string }>(db, "applications", "job_id, candidate_id, created_at"),
    fetchAll<{ user_id: string; cv_path: string | null; profession: string | null; home_city: string | null; home_province: string | null }>(db, "candidate_profiles", "user_id, cv_path, profession, home_city, home_province"),
    head(db, "jobs", (q) => (q as { eq: (a: string, b: string) => unknown }).eq("status", "in_review")),
    head(db, "job_reports", (q) => (q as { eq: (a: string, b: string) => unknown }).eq("status", "open")),
    head(db, "listing_claims", (q) => (q as { eq: (a: string, b: string) => unknown }).eq("status", "pending_review")),
    fetchAll<{ employer_id: string; employee_band: string | null }>(db, "employer_contacts", "employer_id, employee_band"),
    head(db, "support_requests", (q) => (q as { eq: (a: string, b: string) => unknown }).eq("status", "open")),
  ]);

  // The demo and test accounts are left out of every candidate number (Steve, 19th November 2026).
  const demo = demoAccountIds(await loadAccountEmails(db));
  const profiles = allProfiles.filter((p) => !demo.has(p.id));
  // A demo clinic, its jobs, its contacts and the applications to them are left out too.
  const demoEmployers = new Set(allEmployers.filter((e) => e.owner_id && demo.has(e.owner_id)).map((e) => e.id));
  const employers = allEmployers.filter((e) => !demoEmployers.has(e.id));
  const jobs = allJobs.filter((j) => !demoEmployers.has(j.employer_id));
  const contacts = allContacts.filter((c) => !demoEmployers.has(c.employer_id));
  const liveJobIds = new Set(jobs.map((j) => j.id));
  const applications = allApplications.filter((a) => !demo.has(a.candidate_id) && liveJobIds.has(a.job_id));
  // Candidates planning to move to Canada only need a province to be ready (migration 0066). Read apart, so nothing breaks before the SQL is run.
  const movers = new Set((await fetchAll<{ user_id: string; moving_to_canada: boolean | null }>(db, "candidate_profiles", "user_id, moving_to_canada")).filter((m) => m.moving_to_canada).map((m) => m.user_id));
  const candidateProfiles = allCandidateProfiles.filter((c) => !demo.has(c.user_id)).map((c) => ({ ...c, moving_to_canada: movers.has(c.user_id) }));
  const candidates = profiles.filter((p) => p.role === "candidate");
  const clinicAccounts = profiles.filter((p) => p.role === "clinic");
  const live = jobs.filter((j) => j.status === "live");
  const published = jobs.map((j) => j.posted_at);
  const employerOfJob = new Map<string, string>();
  jobs.forEach((j) => employerOfJob.set(j.id, j.employer_id));

  const publishedNow = countIn(published, range.start, range.end);
  const publishedBefore = countIn(published, range.previousStart, range.previousEnd);
  const candidatesNow = countIn(candidates.map((c) => c.created_at), range.start, range.end);
  const candidatesBefore = countIn(candidates.map((c) => c.created_at), range.previousStart, range.previousEnd);
  const applicationsNow = countIn(applications.map((a) => a.created_at), range.start, range.end);
  const applicationsBefore = countIn(applications.map((a) => a.created_at), range.previousStart, range.previousEnd);
  const waitlistNow = countIn(waitlist.map((w) => w.created_at), range.start, range.end);
  const waitlistBefore = countIn(waitlist.map((w) => w.created_at), range.previousStart, range.previousEnd);

  const owned = employers.filter((e) => e.owner_id);
  const submitted = new Set(jobs.filter((j) => j.status !== "draft").map((j) => j.employer_id));
  const wentLive = new Set(jobs.filter((j) => j.posted_at).map((j) => j.employer_id));
  const gotApplication = new Set(applications.map((a) => employerOfJob.get(a.job_id)).filter(Boolean) as string[]);
  const ready = candidateProfiles.filter((c) => readyToApply(c)).length;
  const applicants = new Set(applications.map((a) => a.candidate_id));

  return {
    period,
    asOf: new Date().toISOString(),
    liveJobs: live.length,
    publishedNow, publishedBefore,
    employers: employers.length,
    claimedEmployers: employers.filter((e) => e.claimed).length,
    foundEmployers: employers.filter((e) => !e.claimed).length,
    // How many people clinics say work for them. Private: Admin only, and it changes no rule.
    clinicSizes: bandCounts(contacts.map((c) => c.employee_band)),
    candidateAccounts: candidates.length, candidatesNow, candidatesBefore,
    clinicAccounts: clinicAccounts.length,
    applicationsTotal: applications.length, applicationsNow, applicationsBefore,
    applicationsPerJob: ratio(applications.length, jobs.filter((j) => j.posted_at).length),
    waitlistTotal: waitlist.length,
    waitlistConfirmed: waitlist.filter((w) => w.confirmed_at && !w.unsubscribed_at).length,
    waitlistNow, waitlistBefore,
    weekly: weeklyCounts(published, 12),
    byProvince: topCounts(live.map((j) => j.province), 4),
    clinicFunnel: [
      { label: "Clinic accounts", count: clinicAccounts.length },
      { label: "Set up a clinic profile", count: owned.length },
      { label: "Submitted a job", count: [...submitted].filter((id) => owned.some((e) => e.id === id)).length },
      { label: "Had a job go live", count: [...wentLive].filter((id) => owned.some((e) => e.id === id)).length },
      { label: "Received an application", count: [...gotApplication].filter((id) => owned.some((e) => e.id === id)).length },
    ],
    candidateFunnel: [
      { label: "Candidate accounts", count: candidates.length },
      { label: "Profile ready to apply (role, resume, town and province)", count: ready },
      { label: "Sent an application", count: applicants.size },
    ],
    investor: investorNumbers(jobs, applications.length),
    gateC: gateC(live.length, new Set(live.map((j) => j.province).filter(Boolean)).size),
    repeat60: repeatWithin(jobs, 60),
    hires: hiresSummary(jobs),
    jobsInReview: inReview ?? 0,
    openReports: openReports ?? 0,
    pendingClaims: pendingClaims ?? 0,
    openSupport: openSupport ?? 0,
    claimedShare: percent(employers.filter((e) => e.claimed).length, employers.length),
  };
}
