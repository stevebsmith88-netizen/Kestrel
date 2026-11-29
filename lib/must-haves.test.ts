// Run with: npm test
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { cleanJob, validateJob } from "./jobs.ts";
import { MAX_MUST_HAVES, MUST_HAVE_OPTIONS, cleanMustHaves, matchMustHaves, matchText } from "./must-haves.ts";
import { sharedSkillsFrom } from "./skills.ts";

test("only names on the list get through, once each, and languages are not on it", () => {
  assert.deepEqual(cleanMustHaves(["Wink", "OCT", "Wink", "Hacker", "French"]), ["Wink", "OCT"]);
  assert.equal(MUST_HAVE_OPTIONS.includes("French"), false);
  assert.equal(MAX_MUST_HAVES, 5);
});

test("more than 5 is refused with a plain message, never quietly cut", () => {
  const job = cleanJob({ mustHaves: ["Wink", "OCT", "Optos", "Tonometry", "Pachymetry", "Visual Eyes"] });
  assert.equal(job.mustHaves.length, 6);
  assert.match(validateJob(job, false).mustHaves ?? "", /up to 5/);
  assert.equal(validateJob(cleanJob({ mustHaves: ["Wink", "OCT"] }), false).mustHaves, undefined);
});

test("a job with no must-haves shows nothing on an application", () => {
  assert.equal(matchMustHaves([], null), null);
  assert.equal(matchMustHaves(undefined, null), null);
  assert.equal(matchText(null), "");
});

test("counts what a candidate listed, and says plainly when skills are not shared instead of showing 0", () => {
  const shared = sharedSkillsFrom({ share_skills: true, skills: ["OCT", "Optos"], software_skills: ["Wink"] });
  const m = matchMustHaves(["Wink", "OCT", "Tonometry", "Visual Eyes", "Pachymetry"], shared);
  assert.deepEqual([m?.listed, m?.total, m?.shared], [2, 5, true]);
  assert.deepEqual(m?.names, ["Wink", "OCT"]);
  assert.equal(matchText(m), "2 of 5 must-haves listed");
  const none = matchMustHaves(["Wink"], null);
  assert.equal(none?.shared, false);
  assert.equal(matchText(none), "Skills not shared");
  assert.equal(matchText(matchMustHaves(["Wink"], sharedSkillsFrom({ share_skills: false, skills: ["OCT"], software_skills: ["Wink"] }))), "Skills not shared");
  // Sharing is on but nothing is listed: said as that, not as "0 of 1" and not as "not shared" (audit PC-08).
  assert.equal(matchText(matchMustHaves(["Wink"], sharedSkillsFrom({ share_skills: true, skills: [], software_skills: [] }))), "No skills listed");
});

test("the applicant list is never sorted or filtered by the match", () => {
  const loader = readFileSync("lib/applicant-list.ts", "utf8");
  assert.doesNotMatch(loader, /must|match/i);
  const page = readFileSync("app/clinic/jobs/[id]/applicants/page.tsx", "utf8");
  assert.doesNotMatch(page, /matches\[[^\]]*\][^\n]*(sort|filter)/);
  assert.doesNotMatch(page, /\.sort\(/);
  assert.match(page, /loadMustHaveMatches\(job\.must_haves, shown\.map/);
});
