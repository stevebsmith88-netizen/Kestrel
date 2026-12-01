import assert from "node:assert/strict";
import { test } from "node:test";
import { withInterview } from "./interview-details.ts";
import { candidateReminder, clinicReminder, interviewStart, reminderDue } from "./interview-reminder.ts";

const iv = { format: "online" as const, date: "2026-12-10", time: "14:00", zone: "America/Toronto", minutes: 30 };
const message = withInterview("See you then.", iv, "https://zoom.us/j/123456789");
// 2:00 pm Eastern on 10th December 2026 is 19:00 UTC.

test("the start is read from the saved message", () => {
  assert.equal(interviewStart(message)?.toISOString(), "2026-12-10T19:00:00.000Z");
  assert.equal(interviewStart("Just a note"), null);
  assert.equal(interviewStart(withInterview("", { format: "phone" }, "")), null);
});

test("a reminder is due only in the 24 hours before the start", () => {
  assert.equal(reminderDue(message, new Date("2026-12-09T14:00:00Z")), false); // 29 hours away
  assert.equal(reminderDue(message, new Date("2026-12-09T19:00:00Z")), true); // exactly 24 hours away
  assert.equal(reminderDue(message, new Date("2026-12-10T14:00:00Z")), true); // 5 hours away
  assert.equal(reminderDue(message, new Date("2026-12-10T19:00:00Z")), false); // already started
  assert.equal(reminderDue("no details", new Date("2026-12-10T14:00:00Z")), false);
});

test("the wording speaks to each side and carries no more than the application already holds", () => {
  const base = { jobTitle: "Optician", clinicName: "Brightview", applicationId: "abc", message, candidateName: "Sam Lee" };
  const c = candidateReminder(base);
  assert.equal(c.href, "/candidate/applications/abc");
  assert.match(c.notice.body ?? "", /Your interview with Brightview is Thursday 10th December 2026 at 2:00 pm \(Eastern time\)\./);
  assert.match(c.paragraphs[0], /Join the meeting/);
  const k = clinicReminder(base);
  assert.equal(k.href, "/clinic/applications/abc");
  assert.match(k.subject, /Sam Lee/);
  assert.match(clinicReminder({ ...base, message: withInterview("", { ...iv, format: "phone" }, "") }).notice.body ?? "", /You will call the candidate/);
  for (const t of [c.notice.title, c.notice.body ?? "", ...c.paragraphs, k.notice.title, ...k.paragraphs]) assert.doesNotMatch(t, /[\u2013\u2014]/);
});

test("the reminder job is its own scheduled route, guarded like the daily job", async () => {
  const { readFileSync } = await import("node:fs");
  const vercel = JSON.parse(readFileSync("vercel.json", "utf8")) as { crons: { path: string }[] };
  assert.ok(vercel.crons.some((c) => c.path === "/api/cron/interview-reminders"));
  const route = readFileSync("app/api/cron/interview-reminders/route.ts", "utf8");
  assert.match(route, /maintenanceApiResponse/);
  assert.match(route, /CRON_SECRET/);
  assert.doesNotMatch(readFileSync("app/api/cron/daily/route.ts", "utf8"), /interview-reminder/);
});
