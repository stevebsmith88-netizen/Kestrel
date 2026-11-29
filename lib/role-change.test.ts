// Run with: npm test
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { planRoleChange } from "./role-change.ts";

const base = { from: "Optometric assistant or technician", to: "Optometrist", paymentStatus: "card_saved", payPeriod: "year", payPercentMin: null };

test("a role that costs more goes back to the clinic with a plain note, before any charge", () => {
  const p = planRoleChange(base);
  assert.equal(p.ok && p.outcome, "send_back");
  assert.ok(p.ok && p.oldCents === 5900 && p.newCents === 9900);
  assert.ok(p.ok && /\$99/.test(p.note) && /\$59/.test(p.note) && /not charged/.test(p.note));
});

test("the same price or a lower one is changed in place, and a lower price says so", () => {
  const same = planRoleChange({ ...base, from: "Optician", to: "Practice or clinic manager" });
  assert.equal(same.ok && same.outcome, "in_place");
  const lower = planRoleChange({ ...base, from: "Optometrist", to: "Optician" });
  assert.equal(lower.ok && lower.outcome, "in_place");
  assert.ok(lower.ok && /\$79/.test(lower.note));
});

test("nothing is due during the free launch or with no payment record, so a higher band changes in place", () => {
  assert.equal(planRoleChange({ ...base, paymentStatus: "free_launch" }).ok && (planRoleChange({ ...base, paymentStatus: "free_launch" }) as { outcome: string }).outcome, "in_place");
  assert.equal((planRoleChange({ ...base, paymentStatus: null }) as { outcome: string }).outcome, "in_place");
});

test("a pass that covered the job goes back if the new role costs more", () => {
  assert.equal((planRoleChange({ ...base, paymentStatus: "covered_by_pass" }) as { outcome: string }).outcome, "send_back");
});

test("refuses a role that is not on the list, no change, a job already charged, and optometrist only pay moving to another role", () => {
  assert.equal(planRoleChange({ ...base, to: "Wizard" }).ok, false);
  assert.equal(planRoleChange({ ...base, to: base.from }).ok, false);
  assert.equal(planRoleChange({ ...base, paymentStatus: "charged" }).ok, false);
  assert.equal(planRoleChange({ ...base, from: "Optometrist", to: "Optician", payPercentMin: 40 }).ok, false);
  assert.equal(planRoleChange({ ...base, from: "Optometrist", to: "Optician", payPeriod: "day" }).ok, false);
});

test("only an admin can change a role, and it uses the same path that checks the job is still waiting", () => {
  const actions = readFileSync("lib/admin-actions.ts", "utf8");
  const body = actions.slice(actions.indexOf("export async function changeJobRoleQuiet"), actions.indexOf("export async function rejectJobQuiet"));
  assert.match(body, /requireRole\("admin"\)/);
  const approval = readFileSync("lib/job-approval.ts", "utf8");
  assert.match(approval.slice(approval.indexOf("export async function changeRoleNow")), /eq\("status", "in_review"\)/);
});

test("a change between a clinic role and a field or supplier role is refused, field to field is allowed (audit PC-10)", () => {
  assert.equal(planRoleChange({ ...base, from: "Optician", to: "Sales or territory representative" }).ok, false);
  assert.equal(planRoleChange({ ...base, from: "Trainer or clinical educator", to: "Optician" }).ok, false);
  assert.equal(planRoleChange({ ...base, from: "Trainer or clinical educator", to: "Sales or territory representative", paymentStatus: "free_launch" }).ok, true);
});

test("the reviewer's role change keeps the clinic's level word in the title", () => {
  const approval = readFileSync("lib/job-approval.ts", "utf8");
  assert.match(approval.slice(approval.indexOf("export async function changeRoleNow")), /level: keepLevel/);
});
