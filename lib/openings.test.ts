// Run with: npm test
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { cleanJob, cleanOpenings, jobPostingJsonLd, openingsNumber, validateJob } from "./jobs.ts";
import { payAndTagValues } from "./job-form.ts";

test("nothing typed means 1 person", () => {
  assert.equal(cleanOpenings(""), "1");
  assert.equal(cleanOpenings(undefined), "1");
  assert.equal(cleanOpenings("3"), "3");
});

test("only 1 to 5 is accepted, and anything else is explained", () => {
  for (const ok of ["1", "2", "5"]) assert.equal(validateJob(cleanJob({ openings: ok }), false).openings, undefined);
  for (const bad of ["0", "6", "12", "two", "-1", "1.5"]) assert.match(validateJob(cleanJob({ openings: bad }), false).openings ?? "", /1 to 5/, `${bad} should be refused`);
  assert.equal(openingsNumber("4"), 4);
  assert.equal(openingsNumber("9"), 1);
});

test("Google is told how many openings only when there is more than 1, matching the Hiring chip on the page", () => {
  const job = { id: "j", title: "Optician", description: "A real description of the job, long enough.", employment_type: "Full time", province: "Ontario", city: "Guelph", apply_method: "kestrel", apply_url: null, posted_at: "2026-11-01T00:00:00Z", expires_at: "2026-12-01T00:00:00Z", pay_period: "year", pay_min: 50000, pay_max: 60000 } as unknown as Parameters<typeof jobPostingJsonLd>[0];
  const clinic = { clinic_name: "Clinic", website: null } as unknown as Parameters<typeof jobPostingJsonLd>[1];
  assert.equal("totalJobOpenings" in jobPostingJsonLd({ ...job, openings: 1 }, clinic, "https://x.ca"), false);
  assert.equal(jobPostingJsonLd({ ...job, openings: 3 }, clinic, "https://x.ca").totalJobOpenings, 3);
  assert.match(readFileSync("components/JobCard.tsx", "utf8"), /Hiring \{j\.openings\}/);
  assert.match(readFileSync("app/jobs/[id]/page.tsx", "utf8"), /Hiring \{job\.openings\}/);
});

test("an edit form starts from the saved number", () => {
  assert.equal(payAndTagValues({ openings: 3 } as never).openings, "3");
  assert.equal(payAndTagValues(null).openings, "1");
});

test("marking 1 filled only works on a live job with 2 or more openings, and never tells anyone", () => {
  const source = readFileSync("lib/applicant-actions.ts", "utf8");
  const body = source.slice(source.indexOf("export async function fillOneOpening("), source.indexOf("export async function setApplicationStatus("));
  assert.match(body, /left < 2/);
  assert.match(body, /status !== "live"/);
  assert.doesNotMatch(body, /notify\(|sendEmail\(|closeWaiting|closeInTalks/);
});
