import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cardRefusedEmail, jobLiveEmail, jobNeedsChangeEmail } from "@/lib/clinic-emails";
import { sendEmail } from "@/lib/email";
import { logJobActivity } from "@/lib/job-activity";
import { claimFoundingPlace } from "@/lib/founding-flow";
import { notifySlack } from "@/lib/notify-slack";
import { refreshJobPages } from "@/lib/job-cache";
import { cancelPaymentForJob, chargeForJob } from "@/lib/job-payment-flow";
import { expiryFrom, isQuebecJob, longDate } from "@/lib/jobs";
import { postDaysFor } from "@/lib/stripe-catalog";
import { notify } from "@/lib/notifications";
import { roleChanged } from "@/lib/notify-text";
import { planRoleChange } from "@/lib/role-change";
import { levelsForRole, suggestTitle } from "@/lib/job-title";
import { cardRefused, jobApproved, jobNeedsChange } from "@/lib/notify-text";
import { supabaseAdmin } from "@/lib/supabase-server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Approving and sending back a job, in one place. The admin's buttons call these (lib/admin-actions.ts, after checking the person is an admin),
// and so does a clinic saving a new card for a job that was approved but could not be charged (lib/job-payment-flow.ts, as the system).
// Publishing always goes through the server: no browser can publish a job by itself.

// Tells the clinic what happened to their job. Never stops the approval if the email fails.
export async function emailClinic(db: SupabaseClient, jobId: string, kind: "live" | "needs-change", extra: { wasEdit?: boolean; note?: string } = {}) {
  const { data: job } = await db.from("jobs").select("title, employer_id, expires_at").eq("id", jobId).maybeSingle();
  if (!job) return;
  const { data: owner } = await db.from("employers").select("owner_id").eq("id", job.employer_id).maybeSingle();
  await notify(db, owner?.owner_id, kind === "live" ? jobApproved({ jobTitle: job.title, jobId, wasEdit: Boolean(extra.wasEdit) }) : jobNeedsChange({ jobTitle: job.title, jobId, note: extra.note ?? "" }));
  const { data: contact } = await db.from("employer_contacts").select("notify_email").eq("employer_id", job.employer_id).maybeSingle();
  if (!contact?.notify_email) return;
  const mail =
    kind === "live"
      ? jobLiveEmail({ title: job.title, jobId, expiresLabel: job.expires_at ? longDate(job.expires_at) : null, wasEdit: Boolean(extra.wasEdit) })
      : jobNeedsChangeEmail({ title: job.title, jobId, note: extra.note ?? "" });
  await sendEmail({ to: contact.notify_email, ...mail });
}

// The result: the key of the message to show (lib/review-notices.ts) and, for a payment problem, a short plain reason.
export type ApprovalResult = { key: string; why?: string };

// `via` says where an admin approval came from, so the job's Activity notes it (for example "from Slack").
export async function approveJobNow(id: string, actor: "admin" | "system", via?: string): Promise<ApprovalResult> {
  const db = supabaseAdmin();
  if (!UUID.test(id) || !db) return { key: "error" };
  const now = new Date();
  // A job that was live before (it was edited and sent back) keeps its original run (30 days, or 60 in the free launch). Otherwise editing
  // would be a way to keep a job live for ever.
  const { data: before } = await db.from("jobs").select("posted_at, expires_at, province").eq("id", id).eq("status", "in_review").maybeSingle();
  // The form refuses Quebec, so a Quebec job here reached the queue another way. It is never made live (the database refuses it too).
  if (before && isQuebecJob(before)) return { key: "quebec" };
  // The card saved when the clinic sent the job is charged now, for the price of the role. A job with nothing to charge goes straight through.
  // If the card is refused the job stays in the queue, the clinic is asked for a new card, and nothing is published.
  if (before) {
    if (actor === "admin") await logJobActivity(db, id, via ? `Approved by Kestrel, ${via}` : "Approved by Kestrel", { actor: "admin" });
    else await logJobActivity(db, id, "Approved again automatically after the clinic saved a new card");
    const charge = await chargeForJob(id);
    if (!charge.ok) {
      // Only a refused card is the clinic's to fix. Any other problem is for Kestrel, so the clinic is not emailed.
      if (charge.cardRefused) {
        const { data: job } = await db.from("jobs").select("title, employer_id").eq("id", id).maybeSingle();
        if (job) {
          const { data: owner } = await db.from("employers").select("owner_id").eq("id", job.employer_id).maybeSingle();
          await notify(db, owner?.owner_id, cardRefused({ jobTitle: job.title, jobId: id }));
          const { data: contact } = await db.from("employer_contacts").select("notify_email").eq("employer_id", job.employer_id).maybeSingle();
          if (contact?.notify_email) await sendEmail({ to: contact.notify_email, ...cardRefusedEmail({ title: job.title, jobId: id }) });
          await logJobActivity(db, id, `Asked the clinic for a new card (${charge.message})`);
        }
      }
      if (charge.busy) return { key: "payment-busy" };
      return { key: charge.cardRefused ? "payment-failed" : "payment-error", why: charge.message.slice(0, 200) };
    }
  }
  const dates = before?.posted_at && before?.expires_at ? {} : { posted_at: now.toISOString(), expires_at: expiryFrom(now, postDaysFor(now)).toISOString() };
  const { data, error } = await db
    .from("jobs")
    .update({ status: "live", ...dates, review_note: null })
    .eq("id", id)
    .eq("status", "in_review")
    .select("id, expires_at");
  if (error || !data?.length) {
    console.error("Approve failed:", error?.code, error?.message);
    return { key: "error" };
  }
  await logJobActivity(db, id, `Went live${data[0].expires_at ? `, runs until ${longDate(data[0].expires_at)}` : ""}`);
  await emailClinic(db, id, "live", { wasEdit: Boolean(before?.posted_at) });
  const { data: liveJob } = await db.from("jobs").select("title, city, province, employer_id, employers(clinic_name)").eq("id", id).maybeSingle();
  // The first 50 clinic locations to have a job approved during the free launch become Founding clinics (migration 0052).
  if (liveJob?.employer_id) await claimFoundingPlace(db, liveJob.employer_id as string);
  if (liveJob) await notifySlack("A job is live", [liveJob.title, `${(liveJob.employers as unknown as { clinic_name: string } | null)?.clinic_name ?? "A clinic"}, ${liveJob.city}, ${liveJob.province}`], { path: `/jobs/${id}`, text: "View the job" }, "jobs");
  refreshJobPages();
  return { key: "approved" };
}

// `via` says where the decision came from, so the job's Activity notes it (for example "from Slack").
export async function rejectJobNow(id: string, note: string, via?: string): Promise<ApprovalResult> {
  const db = supabaseAdmin();
  if (!UUID.test(id) || !db) return { key: "error" };
  if (!note) return { key: "need-note" };
  const { data, error } = await db.from("jobs").update({ status: "rejected", review_note: note }).eq("id", id).eq("status", "in_review").select("id");
  if (error || !data?.length) {
    console.error("Reject failed:", error?.code, error?.message);
    return { key: "error" };
  }
  // The job was not approved, so a card saved for it is never charged.
  await cancelPaymentForJob(db, id);
  await logJobActivity(db, id, `Sent back to the clinic${via ? ` (${via})` : ""}: ${note.slice(0, 200)}`, { actor: "admin" });
  await emailClinic(db, id, "needs-change", { note });
  refreshJobPages();
  return { key: "rejected" };
}

// The reviewer corrects the role on a job waiting for review (build list C5). The title follows the role, and so does the price. If the new role
// costs more than the clinic agreed to, the job goes back to the clinic with a plain note and no card is charged (lib/role-change.ts). Otherwise the
// role is changed in place, the clinic is told in its inbox, and the job stays in the queue to be approved.
export async function changeRoleNow(id: string, toRole: string): Promise<ApprovalResult> {
  const db = supabaseAdmin();
  if (!UUID.test(id) || !db) return { key: "error" };
  const { data: job } = await db
    .from("jobs")
    .select("title, role_category, employment_type, tags_specialties, pay_period, pay_percent_min, employer_id, status")
    .eq("id", id)
    .maybeSingle();
  if (!job || job.status !== "in_review") return { key: "error", why: "This job is not waiting for review any more." };
  const { data: payment } = await db.from("job_payments").select("status").eq("job_id", id).order("created_at", { ascending: false }).limit(1).maybeSingle();
  const plan = planRoleChange({ from: job.role_category, to: toRole, paymentStatus: (payment as { status?: string } | null)?.status ?? null, payPeriod: job.pay_period, payPercentMin: job.pay_percent_min });
  if (!plan.ok) return { key: "error", why: plan.message };
  // The clinic's own level word (Lead, Senior, Associate) is kept when the new role has it (audit PC-10).
  const keepLevel = (levelsForRole(toRole) as readonly string[]).find((l) => new RegExp(`^${l}\\b`, "i").test(String(job.title ?? ""))) ?? "";
  const title = suggestTitle({ role: toRole, employmentType: job.employment_type ?? "", specialties: (job.tags_specialties as string[] | null) ?? [], level: keepLevel });
  const { data: changed, error } = await db.from("jobs").update({ role_category: toRole, title }).eq("id", id).eq("status", "in_review").select("id");
  if (error || !changed?.length) {
    console.error("Role change failed:", error?.code, error?.message);
    return { key: "error" };
  }
  await logJobActivity(db, id, `Role changed from ${job.role_category ?? "none"} to ${toRole} by Kestrel (price ${plan.oldCents / 100} to ${plan.newCents / 100} before HST)`, { actor: "admin" });
  refreshJobPages();
  if (plan.outcome === "send_back") {
    const sent = await rejectJobNow(id, plan.note, "role changed");
    return sent.key === "rejected" ? { key: "role-sent-back" } : sent;
  }
  const { data: owner } = await db.from("employers").select("owner_id").eq("id", job.employer_id).maybeSingle();
  await notify(db, owner?.owner_id, roleChanged({ jobTitle: title, note: plan.note }));
  return { key: "role-changed" };
}
