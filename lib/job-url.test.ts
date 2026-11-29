// Run with: npm test
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { jobIdFromParam, jobPath, jobSlug } from "./job-url.ts";

const id = "5a0b7d4e-1111-4222-8333-444455556666";
const job = { id, title: "Optician", city: "Victoria", province: "British Columbia", employers: { clinic_name: "Harbourside Optical" } };

test("the address has words then the id, in lowercase, with the province as a short code", () => {
  assert.equal(jobSlug(job), `optician-victoria-bc-harbourside-optical-${id}`);
  assert.equal(jobPath(job), `/jobs/optician-victoria-bc-harbourside-optical-${id}`);
});

test("accents and symbols are cleaned up, and a long name is cut at a word", () => {
  const s = jobSlug({ ...job, title: "Optométriste & Contact lens fitter", employers: { clinic_name: "L\u2019Oeil du Nord Eye Care and Vision Centre of the Greater Toronto and Surrounding Region" } });
  assert.match(s, /^optometriste-and-contact-lens-fitter-victoria-bc-loeil-du-nord/);
  assert.ok(s.length <= 90 + 1 + 36);
  assert.ok(s.endsWith(id));
  assert.doesNotMatch(s, /--/);
});

test("a job with no clinic name or place still gets an address", () => {
  assert.equal(jobSlug({ id, title: "Optician" }), `optician-${id}`);
  assert.equal(jobSlug({ id, title: "" }), id);
});

test("the id is found in the old address and in the new one, and nothing else gets through", () => {
  assert.equal(jobIdFromParam(id), id);
  assert.equal(jobIdFromParam(`optician-victoria-bc-harbourside-optical-${id}`), id);
  assert.equal(jobIdFromParam(`OPTICIAN-${id.toUpperCase()}`), id);
  for (const bad of ["", undefined, null, "optician", "not-a-uuid", `${id}-extra`, "../../etc/passwd"]) assert.equal(jobIdFromParam(bad as string | null | undefined), null);
});

test("the job page sends the old address and out of date words to the right address, and the sitemap, cards and Google data use it", () => {
  assert.match(readFileSync("app/jobs/[id]/page.tsx", "utf8"), /id !== jobSlug\(job\)\) permanentRedirect\(jobPath\(job\)\)/);
  assert.match(readFileSync("lib/sitemap-entries.ts", "utf8"), /jobPath\(j\)/);
  assert.match(readFileSync("components/JobCard.tsx", "utf8"), /href=\{jobPath\(j\)\}/);
  assert.match(readFileSync("lib/jobs.ts", "utf8"), /url: `\$\{siteUrl\}\$\{jobPath\(\{ \.\.\.\(job as/);
  assert.match(readFileSync("lib/jobs.ts", "utf8"), /employers: \{ clinic_name: clinic\.clinic_name \}/, "the Google data names the clinic, so its address matches the page");
});
