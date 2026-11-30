// Run with: npm test
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { EQUIPMENT_TAGS, SPECIALTY_TAGS } from "./job-tags.ts";
import { ALL_SKILLS, MAX_SKILLS, cleanSkills, sharedSkillsFrom, skillsCount } from "./skills.ts";
import { skillsSentValue } from "./application-details.ts";

test("only names on the lists get through, once each, in list order", () => {
  assert.deepEqual(cleanSkills(["French", "OCT", "French", "<script>", "Hacker"]), ["OCT", "French"]);
  assert.deepEqual(cleanSkills("OCT"), ["OCT"]);
  assert.deepEqual(cleanSkills(undefined), []);
  assert.ok(cleanSkills(ALL_SKILLS).length <= MAX_SKILLS);
});

test("names shared with job posts are spelled the same, so they can be matched later", () => {
  for (const n of EQUIPMENT_TAGS) assert.ok(ALL_SKILLS.includes(n), `${n} should be on the skills list`);
  for (const n of [SPECIALTY_TAGS[0], SPECIALTY_TAGS[1]]) assert.ok(ALL_SKILLS.includes(n), `${n} should be on the skills list`);
  assert.equal(new Set(ALL_SKILLS).size, ALL_SKILLS.length, "no name appears twice");
});

test("a clinic sees nothing unless the candidate switched sharing on", () => {
  const profile = { skills: ["OCT", "French"], software_skills: ["Wink"] };
  assert.equal(sharedSkillsFrom({ ...profile, share_skills: false }), null);
  assert.equal(sharedSkillsFrom({ ...profile }), null);
  assert.equal(sharedSkillsFrom(null), null);
  const shared = sharedSkillsFrom({ ...profile, share_skills: true });
  assert.deepEqual(shared?.software, ["Wink"]);
  assert.deepEqual(shared?.groups.map((g) => g.names), [["OCT"], ["French"]]);
  assert.equal(skillsCount(shared), 3);
  assert.deepEqual(sharedSkillsFrom({ share_skills: true, skills: [], software_skills: [] }), { software: [], groups: [] }, "sharing on with nothing ticked is told apart from not sharing");
  assert.equal(skillsCount(sharedSkillsFrom({ share_skills: true, skills: [], software_skills: [] })), 0);
});

test("an unknown name saved in the database is never shown", () => {
  assert.equal(skillsCount(sharedSkillsFrom({ share_skills: true, skills: ["Made up"], software_skills: ["Nope"] })), 0);
});

test("the apply page says what the clinic will see of the skills", () => {
  assert.match(skillsSentValue(0, true), /Sharing is on, but you have not listed any/);
  assert.match(skillsSentValue(0, false), /Not shared/);
  assert.match(skillsSentValue(4, false), /Not shared/);
  assert.match(skillsSentValue(4, true), /4 listed.*not verified/);
});

test("skills are read when the clinic looks, never copied into the application", () => {
  const snapshot = readFileSync("lib/application-details.ts", "utf8");
  assert.doesNotMatch(snapshot.slice(snapshot.indexOf("export function applicantSnapshot"), snapshot.indexOf("export const MOVING_NOTE")), /skills/i);
  const loader = readFileSync("lib/applicant-skills.ts", "utf8");
  assert.match(loader, /sharedSkillsFrom/);
  assert.match(readFileSync("app/clinic/applications/[id]/page.tsx", "utf8"), /loadSharedSkills\(id\)/);
});
