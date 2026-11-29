// Whether an email may go to an address, given what the do not email list says about it (P1-23).
// `reasons` is every reason the list holds for the address or its domain, or null if the list could not be read.
// `marketing` is true for an email that carries an unsubscribe link (news, alerts, first week emails, the waitlist).

// An address that bounced or complained is never emailed again, whatever the email: repeated sends to dead or
// complaining addresses are what damage a sending domain's standing.
export const ALWAYS_SKIP = ["bounced", "complaint"];

// `ignore` lists reasons that do not apply to this kind of email. A job alert email ignores "unsubscribed", because that reason means the person
// turned off news, tips and offers, which is not the same as turning off their job alerts (those have their own switch, migration 0071).
export function emailGate(reasons: string[] | null, { marketing, ignore = [] }: { marketing: boolean; ignore?: string[] }): "send" | "skip" {
  // If the list cannot be read, holding back marketing is the safe choice. An account email (an application update,
  // a new applicant) still goes, because the person is waiting for it.
  if (reasons === null) return marketing ? "skip" : "send";
  if (reasons.some((r) => ALWAYS_SKIP.includes(r))) return "skip";
  // Anyone else on the list (unsubscribed, asked to stop, added by an admin) gets no marketing, but still gets account emails.
  if (marketing && reasons.some((r) => !ignore.includes(r))) return "skip";
  return "send";
}
