// Interview reminders (Steve, 1st December 2026). The daily job reminds the candidate and the clinic about an interview that starts in the next
// 24 hours. The date and time live in the last lines of the message saved with the application (lib/interview-details.ts), so there is nothing
// new to store. Plain wording, no personal details beyond a first name already on the application. Kept free of app imports so it can be tested
// on its own (lib/interview-reminder.test.ts).

import { localToUtc, splitInterview, whenText } from "./interview-details.ts";
import type { NotifyMessage } from "./notify-text.ts";

export const REMINDER_KIND = "interview_reminder";
export const REMINDER_HOURS = 24;

// When the interview starts, or null when the message has no date and time (an interview by phone with no time set gets no reminder).
export function interviewStart(message: string | null | undefined): Date | null {
  const { interview } = splitInterview(message);
  if (!interview?.date || !interview.time || !interview.zone) return null;
  return localToUtc(interview.date, interview.time, interview.zone);
}

// True when the interview starts after now and within the next 24 hours. The job runs once a day, so each interview falls in exactly 1 window.
export function reminderDue(message: string | null | undefined, now: Date, hours = REMINDER_HOURS): boolean {
  const start = interviewStart(message);
  if (!start) return false;
  const ms = start.getTime() - now.getTime();
  return ms > 0 && ms <= hours * 60 * 60 * 1000;
}

export type ReminderFor = { jobTitle: string; clinicName: string; applicationId: string; message: string | null | undefined; candidateName?: string | null };

const whenOf = (message: string | null | undefined) => {
  const { interview } = splitInterview(message);
  return interview ? whenText(interview) : "";
};

export function candidateReminder(a: ReminderFor): { notice: NotifyMessage; subject: string; paragraphs: string[]; buttonText: string; href: string } {
  const when = whenOf(a.message);
  const { interview, link } = splitInterview(a.message);
  const how = interview?.format === "in_person" ? ` It is in person${interview.place ? ` at ${interview.place}` : ""}.` : interview?.format === "phone" ? " The clinic will call you." : link ? " Open your application for the Join the meeting button." : "";
  const href = `/candidate/applications/${a.applicationId}`;
  return {
    notice: { kind: REMINDER_KIND, title: `Interview soon: ${a.jobTitle}`.slice(0, 150), body: `Your interview with ${a.clinicName} is ${when}.${how}`.slice(0, 480), href },
    subject: `Reminder: your interview with ${a.clinicName}`,
    paragraphs: [`This is a reminder that your interview for ${a.jobTitle} with ${a.clinicName} is ${when}.${how}`, "You can add it to your calendar from your application page. Good luck."],
    buttonText: "Open interview details",
    href,
  };
}

export function clinicReminder(a: ReminderFor): { notice: NotifyMessage; subject: string; paragraphs: string[]; buttonText: string; href: string } {
  const when = whenOf(a.message);
  const who = a.candidateName?.trim() || "a candidate";
  const { interview } = splitInterview(a.message);
  const how = interview?.format === "phone" ? " You will call the candidate." : "";
  const href = `/clinic/applications/${a.applicationId}`;
  return {
    notice: { kind: REMINDER_KIND, title: `Interview soon: ${who}, ${a.jobTitle}`.slice(0, 150), body: `Your interview with ${who} for ${a.jobTitle} is ${when}.${how}`.slice(0, 480), href },
    subject: `Reminder: interview with ${who}`,
    paragraphs: [`This is a reminder that your interview with ${who} for ${a.jobTitle} is ${when}.${how}`, "The meeting link and an add to calendar button are on the applicant page."],
    buttonText: "Open the applicant",
    href,
  };
}
