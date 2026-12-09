"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { NOT_CONNECTED } from "@/lib/auth-copy";
import { featuredColumnReady } from "@/lib/expected-columns";
import { BOOST_DAYS, MAX_FEATURED, boostEnd, boostRoom, isFeatured, parseBoostDays } from "@/lib/featured";
import { logJobActivity } from "@/lib/job-activity";
import { refreshJobPages } from "@/lib/job-cache";
import type { JobFormState } from "@/lib/jobs";
import { longDate } from "@/lib/jobs";
import { supabaseAdmin } from "@/lib/supabase-server";

// Admin, Jobs: Kestrel features a job by hand (Steve, 7th December 2026; plan in docs/plans/home-page-sponsor-spots.md). A featured job is shown
// first on Newest with a "Featured" label until its end date. Every boost asks why and is saved in the admin record and in the job's notes. It
// never changes what the job says, and a job that is not live cannot be boosted. A paid boost later reuses the same column.
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const reasonOf = (form: FormData) => String(form.get("reason") ?? "").replace(/\s+/g, " ").trim().slice(0, 500);

export async function adminBoostJob(_prev: JobFormState, form: FormData): Promise<JobFormState> {
  const session = await requireRole("admin");
  const admin = supabaseAdmin();
  if (!admin) return { error: NOT_CONNECTED };
  const jobId = String(form.get("jobId") ?? "");
  const days = parseBoostDays(form.get("days"));
  const reason = reasonOf(form);
  if (!UUID.test(jobId)) return { error: "That didn't work. Please refresh and try again." };
  if (!days) return { error: `Choose how long: ${BOOST_DAYS.join(", ")} days.` };
  if (reason.length < 5) return { error: "Say briefly why you are featuring this job." };
  if (!(await featuredColumnReady())) return { error: "Featured jobs need the latest database update (0072). Run it first." };

  const { data: job } = await admin.from("jobs").select("id, title, status, expires_at, employer_id, featured_until").eq("id", jobId).maybeSingle();
  if (!job) return { error: "We couldn't find that job." };
  if (job.status !== "live" || !job.expires_at || Date.parse(job.expires_at) <= Date.now()) return { error: "Only a live job can be featured." };

  const nowIso = new Date().toISOString();
  const { count } = await admin.from("jobs").select("id", { count: "exact", head: true }).eq("status", "live").gt("expires_at", nowIso).gt("featured_until", nowIso);
  if (!boostRoom(count ?? 0, isFeatured(job))) return { error: `${MAX_FEATURED} jobs are featured already. End one first, so the top of the list stays about the jobs.` };

  // The boost cannot outlast the job itself.
  const end = new Date(Math.min(boostEnd(days).getTime(), Date.parse(job.expires_at)));
  const { error } = await admin.from("jobs").update({ featured_until: end.toISOString() }).eq("id", jobId);
  if (error) return { error: "We couldn't feature the job. Please try again." };
  const until = longDate(end.toISOString());
  const { error: logError } = await admin.from("admin_actions").insert({ admin_id: session.userId, employer_id: job.employer_id, action: "Featured a job", detail: `${job.title} until ${until}`.slice(0, 1000), reason });
  if (logError) console.error("Admin action not recorded:", logError.code, logError.message);
  await logJobActivity(admin, jobId, `Featured until ${until}`, { actor: "admin", detail: reason });
  refreshJobPages();
  revalidatePath("/admin/jobs");
  return { message: `Featured until ${until}.` };
}

export async function adminUnboostJob(_prev: JobFormState, form: FormData): Promise<JobFormState> {
  const session = await requireRole("admin");
  const admin = supabaseAdmin();
  if (!admin) return { error: NOT_CONNECTED };
  const jobId = String(form.get("jobId") ?? "");
  if (!UUID.test(jobId)) return { error: "That didn't work. Please refresh and try again." };
  if (!(await featuredColumnReady())) return { error: "Featured jobs need the latest database update (0072). Run it first." };
  const { data: job } = await admin.from("jobs").select("id, title, employer_id").eq("id", jobId).maybeSingle();
  if (!job) return { error: "We couldn't find that job." };
  const { error } = await admin.from("jobs").update({ featured_until: null }).eq("id", jobId);
  if (error) return { error: "We couldn't end the feature. Please try again." };
  await admin.from("admin_actions").insert({ admin_id: session.userId, employer_id: job.employer_id, action: "Ended a featured job", detail: job.title.slice(0, 1000), reason: null });
  await logJobActivity(admin, jobId, "Feature ended", { actor: "admin" });
  refreshJobPages();
  revalidatePath("/admin/jobs");
  return { message: "No longer featured." };
}
