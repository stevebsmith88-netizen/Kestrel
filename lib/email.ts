import "server-only";

import { SITE_URL } from "./email-layout.ts";
import { demoMode } from "@/lib/demo";
import { emailGate } from "./email-gate.ts";
import { unsubscribeHeaders } from "./unsubscribe-headers.ts";
import { suppressionReasons } from "@/lib/suppression";
import { countSend } from "@/lib/email-count";

export { SITE_URL, emailLayout } from "./email-layout.ts";
const FROM = process.env.EMAIL_FROM || "Kestrel Eye Care Jobs <hello@mail.eyecarejobs.ca>";
// Replies go to a mailbox someone reads. The sending address cannot receive mail.
const REPLY_TO = () => process.env.EMAIL_REPLY_TO || "support@eyecarejobs.ca";

export type SendResult = "sent" | "skipped" | "failed";

// Sends one email through Resend. Never throws: a failed email must not break the page.
// Until RESEND_API_KEY is set, it does nothing but note that it skipped.
export async function sendEmail(message: EmailMessage) {
  return (await deliverEmail(message)) === "sent";
}

type EmailMessage = { to: string; subject: string; html: string; text: string; unsubscribeUrl?: string; kind?: "alerts"; replyTo?: string; attachments?: { filename: string; content: string; contentType: string }[] };

// The same, but says whether the email was sent, deliberately skipped (do not email list, no key) or failed.
export async function deliverEmail({ to, subject, html, text, unsubscribeUrl, kind, replyTo, attachments }: EmailMessage): Promise<SendResult> {
  // The demo site never sends email to anyone, whatever keys are set.
  if (demoMode()) {
    console.log("Email skipped, this is the demo site:", subject);
    return "skipped";
  }
  // The do not email list is checked for every email (P1-23). An address that bounced or complained is never emailed.
  // Anything with an unsubscribe link is a marketing message, and is never sent to any address on the list.
  // Password and sign in emails do not come through here: Supabase sends those itself.
  if (emailGate(await suppressionReasons(to), { marketing: Boolean(unsubscribeUrl), ignore: kind === "alerts" ? ["unsubscribed"] : [] }) === "skip") {
    console.log("Email skipped, address is on the do not email list:", subject);
    return "skipped";
  }
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.log("Email skipped, no RESEND_API_KEY set:", subject);
    return "skipped";
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, to: [to], subject, html, text, reply_to: replyTo ?? REPLY_TO(), ...(attachments?.length ? { attachments: attachments.map((a) => ({ filename: a.filename, content: a.content, content_type: a.contentType })) } : {}), ...(unsubscribeUrl ? { headers: unsubscribeHeaders(unsubscribeUrl, SITE_URL) } : {}) }),
    });
    if (!res.ok) {
      console.error("Email failed:", res.status, (await res.text()).slice(0, 200));
      return "failed";
    }
    // Added to the day's shared count, which the daily job reads, and which warns Steve at 80% of the budget (P1-24).
    await countSend();
    return "sent";
  } catch (error) {
    console.error("Email failed:", error instanceof Error ? error.message : error);
    return "failed";
  }
}
