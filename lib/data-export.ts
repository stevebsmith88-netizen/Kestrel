// The parts of a candidate's data download that live in columns and tables added by later migrations (0031, 0037, 0039).
// Each is read on its own and an error is tolerated, so the download still works on a database that has not had that SQL yet.

import { candidateHistory, candidateStatus } from "./applications.ts";

type Result = { data: unknown; error: { message: string } | null };
type Chain = PromiseLike<Result> & { eq(c: string, v: string): Chain; in(c: string, v: string[]): Chain; order(c: string, o?: object): Chain; maybeSingle(): PromiseLike<Result> };
// Adds the newer job columns to each job by its id, then drops the id (a download never shows an internal id).
export function withJobExtras(jobs: Record<string, unknown>[], extras: Record<string, unknown>[]): Record<string, unknown>[] {
  const byId = new Map(extras.map((e) => [String(e.id), e]));
  return jobs.map((j) => {
    const { id, ...rest } = j;
    const e = byId.get(String(id));
    return e ? { ...rest, headline: e.headline ?? null, openings: e.openings ?? null, must_haves: e.must_haves ?? [] } : rest;
  });
}

export type ExportDb = { from(table: string): { select(columns: string): Chain } };

const PREFS = "home_city, home_province, pref_radius_km, pref_provinces, pref_employment_types, pref_other_roles, pref_min_pay, pref_pay_period, pref_practice";

async function ok(q: PromiseLike<Result>): Promise<unknown> {
  try {
    const r = await q;
    return r.error ? null : r.data;
  } catch {
    return null;
  }
}

export async function candidateExtras(db: ExportDb, userId: string) {
  const [prefs, stage, nameDate, hides] = await Promise.all([
    ok(db.from("candidate_profiles").select(PREFS).eq("user_id", userId).maybeSingle()),
    ok(db.from("candidate_profiles").select("career_stage").eq("user_id", userId).maybeSingle()),
    ok(db.from("profiles").select("name_changed_at").eq("id", userId).maybeSingle()),
    ok(db.from("candidate_job_hides").select("job_id, created_at").eq("user_id", userId).order("created_at", { ascending: false })),
  ]);
  const hideRows = Array.isArray(hides) ? (hides as { job_id: string; created_at: string }[]) : [];
  const jobs = hideRows.length ? ok(db.from("jobs").select("id, title").in("id", hideRows.map((h) => h.job_id))) : Promise.resolve(null);
  const titles = new Map((Array.isArray(await jobs) ? ((await jobs) as { id: string; title: string }[]) : []).map((j) => [j.id, j.title]));
  return {
    preferences: prefs ?? null,
    careerStage: (stage as { career_stage?: string | null } | null)?.career_stage ?? null,
    nameLastChangedAt: (nameDate as { name_changed_at?: string | null } | null)?.name_changed_at ?? null,
    jobsMarkedNotInterested: hideRows.map((h) => ({ job_title: titles.get(h.job_id) ?? null, marked_at: h.created_at })),
  };
}

type ApplicationRow = { id: string; status: string; clinic_message: string | null; status_changed_at: string | null; [column: string]: unknown };
type EventRow = { application_id: string; status: string; note: string | null; created_at: string };

// A candidate's applications as they appear in the download. A shortlist is the clinic's own working list, so it shows as Viewed, with no
// message and no "status changed" date (that date moves the moment a clinic shortlists, audit P1-31), and the history shows it as Viewed too.
export function exportApplications(apps: readonly ApplicationRow[], events: readonly EventRow[]) {
  return apps.map(({ id, ...a }) => {
    const shortlisted = a.status === "shortlisted";
    return {
      ...a,
      status: candidateStatus(a.status),
      clinic_message: shortlisted ? null : a.clinic_message,
      status_changed_at: shortlisted ? null : a.status_changed_at,
      history: candidateHistory(events.filter((e) => e.application_id === id)).map(({ status, note, created_at }) => ({ status, note, at: created_at })),
    };
  });
}

const list = <T,>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : []);
type Row = Record<string, unknown>;

// Everything the download holds about 1 account, looked up by that account's own id. The route checks who is asking (and the password) first.
// A clinic's download covers its own profile and jobs, never other people's applications (audit P1-19, tested in lib/data-export.test.ts).
export async function buildDataExport(db: ExportDb, who: { userId: string; email: string; role: string }) {
  const { userId: id, email } = who;
  // The job alert email switch (migration 0071) is read apart, so the download still works before that SQL is run.
  const alertSwitch = await db.from("profiles").select("alerts_unsubscribed_at").eq("id", id).maybeSingle();
  const [profile, alerts] = await Promise.all([
    db.from("profiles").select("role, first_name, last_name, full_name, marketing_consent, marketing_consent_text, marketing_consent_at, unsubscribed_at, created_at").eq("id", id).maybeSingle(),
    db.from("job_alerts").select("role_category, province, practice_type, frequency, created_at").eq("user_id", id),
  ]);

  const data: Record<string, unknown> = {
    exportedAt: new Date().toISOString(),
    note: "This is the personal information Kestrel Eye Care Jobs holds about your account. Your resume file can be downloaded from your profile page.",
    account: { email: email, ...(profile.data ?? {}), ...(alertSwitch.error ? {} : (alertSwitch.data ?? {})) },
    jobAlerts: alerts.data ?? [],
    inbox: (await db.from("notifications").select("kind, title, body, href, read_at, created_at").eq("user_id", id).order("created_at", { ascending: false })).data ?? [],
  };
  // Help requests and feedback the person sent, in their own words (migration 0046, audit P2-04). Empty before the SQL is run.
  const support = await db.from("support_requests").select("kind, reason, message, page, status, access_until, created_at, closed_at").eq("user_id", id).order("created_at", { ascending: false });
  data.helpRequestsAndFeedback = support.error ? [] : list<Row>(support.data);

  if (who.role === "candidate") {
    const [cp, apps] = await Promise.all([
      db.from("candidate_profiles").select("profession, licensed_provinces, software_skills, years_experience, available_from, phone, cv_filename, cv_uploaded_at, created_at, updated_at").eq("user_id", id).maybeSingle(),
      db.from("applications").select("id, job_title, clinic_name, job_location, status, cover_letter, keep_details, applicant, cv_filename, clinic_message, viewed_at, status_changed_at, created_at").eq("candidate_id", id).order("created_at", { ascending: false }),
    ]);
    const [letters, drafts] = await Promise.all([
      db.from("cover_letter_templates").select("name, body, created_at, updated_at").eq("user_id", id),
      db.from("application_drafts").select("cover_letter, updated_at").eq("user_id", id),
    ]);
    data.savedCoverLetters = letters.data ?? [];
    data.applicationDrafts = drafts.data ?? [];
    const appRows = list<ApplicationRow>(apps.data);
    const appIds = appRows.map((a) => a.id);
    const events = appIds.length ? await db.from("application_events").select("application_id, status, note, created_at").in("application_id", appIds).order("created_at") : { data: [] };
    const li = await db.from("candidate_profiles").select("linkedin_url").eq("user_id", id).maybeSingle();
    // The registration number (migration 0056) is read apart too, so the download works before the SQL is run.
    const lic = await db.from("candidate_profiles").select("licence_province, licence_number, licence_does, licence_not_yet").eq("user_id", id).maybeSingle();
    // The planning to move to Canada tick (migration 0066) too.
    const mv = await db.from("candidate_profiles").select("moving_to_canada").eq("user_id", id).maybeSingle();
    // The skills list and sharing switch (migration 0068).
    const sk = await db.from("candidate_profiles").select("skills, share_skills").eq("user_id", id).maybeSingle();
    data.candidateProfile = cp.data ? { ...cp.data, ...(li.error ? {} : { linkedin_url: (li.data as { linkedin_url?: string | null } | null)?.linkedin_url ?? null }), ...(lic.error ? {} : (lic.data ?? {})), ...(mv.error ? {} : (mv.data ?? {})), ...(sk.error ? {} : (sk.data ?? {})) } : null;
    // What the candidate chose for "Recommended for you", the career stage answer, hidden jobs and the name change date. All private to them.
    const extras = await candidateExtras(db, id);
    data.preferences = extras.preferences;
    data.careerStage = extras.careerStage;
    data.jobsMarkedNotInterested = extras.jobsMarkedNotInterested;
    (data.account as Record<string, unknown>).name_last_changed_at = extras.nameLastChangedAt;
    data.applications = exportApplications(appRows, list<EventRow>(events.data));
    // Clinics and companies not on Kestrel that the candidate said they would like to work for (migration 0055). Empty before the SQL is run.
    const interest = await db.from("employer_interest").select("clinic_name, town, province, website, created_at").eq("candidate_id", id).order("created_at", { ascending: false });
    data.placesIWouldLikeToWorkAt = interest.error ? [] : interest.data ?? [];
    // Clinics and companies the candidate follows (migration 0057), by name. Empty before the SQL is run.
    const follows = await db.from("employer_follows").select("created_at, employers(clinic_name, city, province)").eq("user_id", id).order("created_at", { ascending: false });
    // Jobs the candidate saved to apply for later (migration 0059). Empty before the SQL is run.
    const saved = await db.from("saved_jobs").select("created_at, jobs(title, city, province)").eq("user_id", id).order("created_at", { ascending: false });
    data.savedJobs = saved.error ? [] : list<{ created_at: string; jobs: object | null }>(saved.data).map((s) => ({ savedOn: s.created_at, ...(s.jobs ?? {}) }));
    data.clinicsAndCompaniesIFollow = follows.error ? [] : list<{ created_at: string; employers: object | null }>(follows.data).map((f) => ({ followedOn: f.created_at, ...(f.employers ?? {}) }));
  } else {
    // Every location this account owns (migration 0047). The first is "clinic", as before; any others are under "otherLocations".
    const owned = await db.from("employers").select("id, clinic_name, practice_type, website, province, city, about, direct_hire_confirmed_at, created_at").eq("owner_id", id).order("created_at");
    const locations = (Array.isArray(owned.data) ? owned.data : owned.data ? [owned.data] : []) as ({ id: string } & Record<string, unknown>)[];
    const one = async (employer: { id: string } & Record<string, unknown>) => {
      const contact = await db.from("employer_contacts").select("notify_email, employee_band").eq("employer_id", employer.id).maybeSingle();
      const contactRow = contact.data as { notify_email?: string | null; employee_band?: string | null } | null;
      const jobs = await db.from("jobs").select("id, title, role_category, employment_type, province, city, pay_period, pay_min, pay_max, pay_is_minimum, pay_days_per_week, pay_percent_min, pay_percent_max, pay_percent_of, tags_software, tags_equipment, tags_specialties, pay_extras, is_existing_vacancy, uses_ai_screening, description, apply_method, apply_url, status, posted_at, expires_at, created_at").eq("employer_id", employer.id).order("created_at", { ascending: false });
      // The headline, hiring number and must-haves (migrations 0053, 0065, 0069) are read apart, so the download still works before that SQL is run.
      const extras = await db.from("jobs").select("id, headline, openings, must_haves").eq("employer_id", employer.id);
      const templates = await db.from("job_templates").select("name, title, role_category, employment_type, province, city, pay_period, pay_min, pay_max, pay_is_minimum, pay_days_per_week, pay_percent_min, pay_percent_max, pay_percent_of, tags_software, tags_equipment, tags_specialties, description, apply_method, apply_url, work_arrangement, territory, pay_extras, updated_at").eq("employer_id", employer.id);
      // The location's payments and passes (migrations 0048 and 0051, audit P2-04): what was paid and when, never a Stripe id. Empty before the SQL is run.
      const payments = await db.from("job_payments").select("job_title, band, amount_cents, currency, status, created_at, charged_at").eq("employer_id", employer.id).order("created_at", { ascending: false });
      const passes = await db.from("location_passes").select("plan, billing_interval, status, current_period_end, cancel_at_period_end, created_at, canceled_at").eq("employer_id", employer.id).order("created_at", { ascending: false });
      return {
        clinic: { ...employer, id: undefined, alertEmail: contactRow?.notify_email ?? null, employeeCount: contactRow?.employee_band ?? null },
        jobs: withJobExtras((jobs.data ?? []) as Record<string, unknown>[], extras.error ? [] : ((extras.data ?? []) as Record<string, unknown>[])),
        jobTemplates: (templates.data ?? []) as unknown[],
        payments: payments.error ? [] : list<Row>(payments.data),
        passes: passes.error ? [] : list<Row>(passes.data),
      };
    };
    const all = await Promise.all(locations.map(one));
    data.clinic = all[0]?.clinic ?? null;
    data.jobs = all[0]?.jobs ?? [];
    data.jobTemplates = all[0]?.jobTemplates ?? [];
    data.payments = all[0]?.payments ?? [];
    data.passes = all[0]?.passes ?? [];
    if (all.length > 1) data.otherLocations = all.slice(1);
    // The clinic teams this person is on, and at what level (migrations 0045 and 0047, audit P2-04). Empty before the SQL is run.
    const teams = await db.from("employer_members").select("level, created_at, employers(clinic_name, city, province)").eq("user_id", id).order("created_at");
    data.clinicTeamsIAmOn = teams.error ? [] : list<{ level: string; created_at: string; employers: object | null }>(teams.data).map((t) => ({ level: t.level === "edit" ? "Can view and edit" : "View only, with notes", joinedOn: t.created_at, ...(t.employers ?? {}) }));
  }
  return data;
}
