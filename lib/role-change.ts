// The reviewer corrects a job's role (CLAUDE.md item 11 and build list C5, Steve, 14th November 2026): a clinic chose Optical assistant ($59) for what
// is really an optometrist job ($99). The price follows the role, and the card is charged only when Kestrel approves, so nothing has moved yet.
// The rule that keeps this fair: if the corrected role costs MORE than what the clinic agreed to, the job goes back to the clinic with a plain note,
// so it agrees to the new price before any money moves. If it costs the same or less, or nothing is due, the role is changed in place.
// Pure, so it can be tested (lib/role-change.test.ts).
import { bandForRole, dollars, jobPriceCents } from "./checkout-mode.ts";
import { FIELD_ROLES, ROLE_CATEGORIES } from "./jobs.ts";

export type RoleChangeInput = {
  from: string | null;
  to: string;
  paymentStatus: string | null; // the job's latest payment record: free_launch, covered_by_pass, awaiting_card, card_saved, failed, charged, cancelled
  payPeriod: string | null;
  payPercentMin: number | string | null;
};

export type RoleChangePlan =
  | { ok: false; message: string }
  | { ok: true; outcome: "in_place" | "send_back"; oldCents: number; newCents: number; note: string };

// A status in which the clinic has agreed to, or is about to be charged, a price.
const PRICED = ["awaiting_card", "card_saved", "failed", "covered_by_pass"];

export function planRoleChange(i: RoleChangeInput): RoleChangePlan {
  if (!(ROLE_CATEGORIES as readonly string[]).includes(i.to)) return { ok: false, message: "Choose one of the roles in the list." };
  if (i.from === i.to) return { ok: false, message: "That is already the role on this job." };
  if (i.paymentStatus === "charged") return { ok: false, message: "This job has already been charged. Do not change its role." };
  // Percentage pay and a daily rate are for optometrist jobs only (lib/job-pay.ts), so a job using them cannot simply become another role.
  if (i.from === "Optometrist" && i.to !== "Optometrist" && (i.payPeriod === "day" || (i.payPercentMin !== null && i.payPercentMin !== ""))) {
    return { ok: false, message: "This job uses pay that only optometrist jobs may use (a percentage or a daily rate). Send it back and ask the clinic to check the role and the pay." };
  }
  // A field or supplier job (sales, training, field service, account management) has a territory and its own kind of ad, so it cannot simply
  // become a clinic role, or the other way round (audit PC-10).
  const isField = (role: string | null) => (FIELD_ROLES as readonly string[]).includes(role ?? "");
  if (isField(i.from) !== isField(i.to)) {
    return { ok: false, message: "This changes between a clinic role and a field or supplier role, which have different ads and areas. Send it back and ask the clinic to check the role." };
  }
  const oldCents = jobPriceCents(i.from);
  const newCents = jobPriceCents(i.to);
  const priced = i.paymentStatus !== null && PRICED.includes(i.paymentStatus);
  const sendBack = priced && newCents > oldCents;
  const fromLabel = i.from ?? "no role";
  const note = sendBack
    ? `We checked your post and it looks like a ${i.to} job, not ${fromLabel}. ${i.to} jobs are in the ${bandForRole(i.to) === "optometrists" ? "optometrist" : "higher"} price band, ${dollars(newCents)} plus HST instead of ${dollars(oldCents)}. We have changed the role on your draft. Please check it, and send it for review again if you agree to the new price. You are not charged until we approve it. If the role is right as you first chose it, reply to this message and tell us why.`
    : `We changed the role on your post from ${fromLabel} to ${i.to}, because that is what the job described.${newCents < oldCents ? ` The price is now ${dollars(newCents)} plus HST.` : ""}`;
  return { ok: true, outcome: sendBack ? "send_back" : "in_place", oldCents, newCents, note };
}
