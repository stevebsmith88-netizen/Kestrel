// Run with: npm test
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { applicantSnapshot, sentDetails } from "./application-details.ts";

const date = (iso: string) => `date:${iso}`;
const who = { name: "Sam Lee", email: "sam@example.com" };

test("the apply page lists all 9 things that are sent (P1-32)", () => {
  const a = applicantSnapshot(who, { profession: "Dental hygienist", phone: "416 555 0101", licensed_provinces: ["Ontario", "Alberta"], years_experience: "5 to 10 years", available_from: "2027-01-04", linkedin_url: "https://www.linkedin.com/in/sam-lee" });
  const rows = sentDetails(a, "sam-resume.pdf", date);
  assert.deepEqual(rows.map((r) => r.label), ["Name", "Email", "Phone", "Role", "Registered in", "Years of experience", "Available from", "LinkedIn", "Resume"]);
  assert.deepEqual(rows.map((r) => r.value), ["Sam Lee", "sam@example.com", "416 555 0101", "Dental hygienist", "Ontario, Alberta", "5 to 10 years", "date:2027-01-04", "https://www.linkedin.com/in/sam-lee", "sam-resume.pdf"]);
});

test("an optician or optometrist also sends the registration number they entered, and the apply page lists it (Steve, 19th November 2026)", () => {
  const a = applicantSnapshot(who, { profession: "Optician", licence_province: "Alberta", licence_number: "02723", licence_does: ["eyeglasses", "contact_lenses", "junk"], licence_not_yet: false });
  assert.deepEqual(a.licence, { province: "Alberta", number: "02723", does: ["eyeglasses", "contact_lenses"], notYet: false });
  const rows = sentDetails(a, "r.pdf", date);
  assert.equal(rows.find((r) => r.label === "Registration number")?.value, "02723, Alberta (College of Opticians of Alberta)");
  assert.equal(rows.find((r) => r.label === "Registered for")?.value, "Eyeglasses and Contact lenses");
  assert.equal(sentDetails(applicantSnapshot(who, { profession: "Optometrist" }), null, date).find((r) => r.label === "Registration number")?.value, "Not given");
  assert.equal(applicantSnapshot(who, { profession: "Optometric assistant or technician", licence_number: "1234" }).licence, undefined, "only these 2 roles send a number");
  assert.equal(applicantSnapshot(who, { profession: "Optician", licence_not_yet: true }).licence?.notYet, true);
});

test("empty details show Not given", () => {
  const rows = sentDetails(applicantSnapshot(who, { profession: "Optician" }), null, date);
  assert.deepEqual(rows.filter((r) => r.value === "Not given").map((r) => r.label), ["Phone", "Registered in", "Registration number", "Years of experience", "Available from", "LinkedIn", "Resume"]);
  assert.equal(sentDetails(applicantSnapshot(who, { licensed_provinces: [] }), "x.pdf", date).find((r) => r.label === "Registered in")?.value, "Not given");
});

test("every field that is sent is shown, and the real application is built from the same function", () => {
  const sent = Object.keys(applicantSnapshot(who, {})).sort();
  assert.deepEqual(sent, ["available_from", "email", "licensed_provinces", "linkedin_url", "name", "phone", "profession", "years_experience"]);
  assert.equal(sentDetails(applicantSnapshot(who, {}), null, date).length, sent.length + 1); // plus the resume file
  assert.match(readFileSync("lib/candidate-actions.ts", "utf8"), /applicant: applicantSnapshot\(/);
});

test("a candidate who ticked planning to move to Canada sends that line, with the province and the factual note, and nobody else does", () => {
  const a = applicantSnapshot(who, { profession: "Optician", moving_to_canada: true, home_province: "Alberta", available_from: "2027-03-01" });
  assert.equal(a.moving_to, "Alberta");
  const row = sentDetails(a, null, date).find((r) => r.label === "Moving to Canada");
  assert.equal(row?.value, "Planning to move to Canada, to Alberta. Kestrel does not check work status, visas or registration.");
  const not = applicantSnapshot(who, { profession: "Optician", moving_to_canada: false, home_province: "Alberta" });
  assert.equal(not.moving_to, undefined);
  assert.equal(sentDetails(not, null, date).some((r) => r.label === "Moving to Canada"), false);
});
