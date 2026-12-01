import { timingSafeEqual } from "node:crypto";
import { SITE_URL, deliverEmail, emailLayout, type SendResult } from "@/lib/email";
import { emailsSentToday } from "@/lib/email-count";
import { REMINDER_KIND, candidateReminder, clinicReminder, reminderDue } from "@/lib/interview-reminder";
import { maintenanceApiResponse } from "@/lib/maintenance";
import { notify } from "@/lib/notifications";
import { notifyAdmin } from "@/lib/notify-admin";
import { candidateRecipient } from "@/lib/recipient";
import { budgetAfterClicks, dailyBudget, makeBudget } from "@/lib/send-budget";
import { supabaseAdmin } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const TIME_LIMIT = 50_000;
// An interview booked in the last 3 hours is not reminded: the person has just been told about it.
const JUST_BOOKED_HOURS = 3;

// Interview reminders (Steve, 1st December 2026), kept apart from the daily housekeeping job so a busy day there can never hold them up, and so
// they can run every hour. An interview that starts in the next 24 hours gets an inbox message and an email for the candidate (unless they turned
// application emails off) and for the clinic's owner (unless they turned reminders off). Run every hour, each person is reminded about 24 hours
// before; run once a day (Vercel Hobby), within 24 hours before. The inbox message is saved first and doubles as the "already reminded" record, so
// running it twice never sends twice. Vercel sends CRON_SECRET in the Authorization header, so nobody else can trigger it.
export async function GET(request: Request) {
  const stopped = maintenanceApiResponse();
  if (stopped) return stopped;
  try {
    return await run(request);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("Interview reminders crashed:", message);
    await notifyAdmin("The interview reminder job failed", ["It stopped with this error:", message.slice(0, 300)]);
    return new Response("Failed", { status: 500 });
  }
}

async function run(request: Request) {
  const secret = process.env.CRON_SECRET;
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret ?? ""}`);
  if (!secret || given.length !== expected.length || !timingSafeEqual(given, expected)) return new Response("Unauthorized", { status: 401 });
  const admin = supabaseAdmin();
  if (!admin) return new Response("Not available", { status: 503 });

  const started = Date.now();
  const outOfTime = () => Date.now() - started > TIME_LIMIT;
  const now = new Date();
  const problems: string[] = [];
  const summary = { reminded: 0, emailsFailed: 0, emailsHeldBack: 0 };

  // Only one run at a time. A missing lock function (migration 0020 not run) is only reported.
  const { data: gotLock, error: lockError } = await admin.rpc("claim_job_run", { p_name: "interview-reminders", p_minutes: 10 });
  if (lockError) problems.push(`Run lock unavailable (has migration 0020 been run?): ${lockError.message}`);
  else if (gotLock === false) return Response.json({ ok: true, skipped: "another run is already going" });

  // The same shared email budget as the daily job: what clicks and other jobs sent today comes off it first (audit P1-24).
  const budget = makeBudget(budgetAfterClicks(dailyBudget(), await emailsSentToday(admin)));
  const note = (result: SendResult) => {
    if (result === "failed") summary.emailsFailed += 1;
    if (result === "skipped") budget.refund();
    return result === "sent";
  };

  const { data: booked, error: bookedError } = await admin
    .from("applications")
    .select("id, job_id, candidate_id, job_title, clinic_name, clinic_message, applicant, status_changed_at")
    .eq("status", "interview")
    .not("job_id", "is", null)
    .limit(2000);
  if (bookedError) problems.push(`Reading interviews for reminders: ${bookedError.message}`);

  const justBooked = new Date(now.getTime() - JUST_BOOKED_HOURS * HOUR).getTime();
  for (const a of (booked ?? []).filter((row) => reminderDue(row.clinic_message, now) && !(row.status_changed_at && new Date(row.status_changed_at as string).getTime() > justBooked))) {
    if (outOfTime()) break;
    const candidateName = (a.applicant as { name?: string } | null)?.name ?? null;
    const base = { jobTitle: a.job_title as string, clinicName: (a.clinic_name as string) ?? "the clinic", applicationId: a.id as string, message: a.clinic_message as string, candidateName };
    // Has this person already been reminded about this application in the last 2 days? If the check cannot be made, nothing is sent.
    const already = async (userId: string, href: string) => {
      const { data, error } = await admin.from("notifications").select("id").eq("user_id", userId).eq("kind", REMINDER_KIND).eq("href", href).gte("created_at", new Date(now.getTime() - 2 * DAY).toISOString()).limit(1);
      if (error) {
        problems.push(`Checking interview reminders (has migration 0038 been run?): ${error.message}`);
        return true;
      }
      return (data?.length ?? 0) > 0;
    };

    // The candidate.
    const forCandidate = candidateReminder(base);
    if (a.candidate_id && !(await already(a.candidate_id as string, forCandidate.href))) {
      await notify(admin, a.candidate_id as string, forCandidate.notice);
      const { email, wants } = await candidateRecipient(admin, a.candidate_id as string, (a.applicant as { email?: string } | null)?.email);
      if (email && wants && budget.take()) {
        const mail = emailLayout({ heading: "Your interview is coming up", paragraphs: forCandidate.paragraphs, buttonText: forCandidate.buttonText, buttonUrl: `${SITE_URL}${forCandidate.href}` });
        note(await deliverEmail({ to: email, subject: forCandidate.subject, ...mail }));
      } else if (email && wants) summary.emailsHeldBack += 1;
      summary.reminded += 1;
    }

    // The clinic: the owner of the job's clinic.
    const { data: job } = await admin.from("jobs").select("employer_id").eq("id", a.job_id).maybeSingle();
    const { data: employer } = job?.employer_id ? await admin.from("employers").select("owner_user_id").eq("id", job.employer_id).maybeSingle() : { data: null };
    const ownerId = employer?.owner_user_id as string | undefined;
    const forClinic = clinicReminder(base);
    if (ownerId && !(await already(ownerId, forClinic.href))) {
      await notify(admin, ownerId, forClinic.notice);
      const { data: contact } = await admin.from("employer_contacts").select("notify_email, notify_reminders").eq("employer_id", job?.employer_id).maybeSingle();
      if (contact?.notify_email && contact.notify_reminders !== false && budget.take()) {
        const mail = emailLayout({ heading: "You have an interview coming up", paragraphs: forClinic.paragraphs, buttonText: forClinic.buttonText, buttonUrl: `${SITE_URL}${forClinic.href}` });
        note(await deliverEmail({ to: contact.notify_email, subject: forClinic.subject, ...mail }));
      } else if (contact?.notify_email && contact.notify_reminders !== false) summary.emailsHeldBack += 1;
      summary.reminded += 1;
    }
  }

  const finished = new Date().toISOString();
  const { error: recordError } = await admin.from("job_runs").upsert(
    { name: "interview-reminders", locked_until: null, last_finished_at: finished, ...(problems.length === 0 ? { last_ok_at: finished } : {}), last_result: { ...summary, problems: problems.length } },
    { onConflict: "name" },
  );
  if (recordError) problems.push(`Recording the run: ${recordError.message}`);
  if (problems.length) await notifyAdmin("The interview reminder job had problems", problems.map((p) => p.slice(0, 300)));
  if (summary.emailsHeldBack > 0) await notifyAdmin("Some interview reminder emails were held back", [`${summary.emailsHeldBack} were held back to stay within today's send budget. Their inbox messages were still sent. If this keeps happening, raise DAILY_EMAIL_BUDGET and check the Resend plan.`]);
  return Response.json({ ok: problems.length === 0, ...summary, problems: problems.length });
}
