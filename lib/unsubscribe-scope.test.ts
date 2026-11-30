// Run with: npm test
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { scopeFrom } from "./unsubscribe-link.ts";

test("only alerts and news narrow a link, anything else stops everything as before", () => {
  assert.equal(scopeFrom("alerts"), "alerts");
  assert.equal(scopeFrom("news"), "news");
  for (const odd of [undefined, null, "", "all", "ALERTS", "everything"]) assert.equal(scopeFrom(odd as string | null | undefined), "all");
});

test("a job alert link stops alerts only: not the waitlist, not news, and not the do not email list", () => {
  const core = readFileSync("lib/unsubscribe-core.ts", "utf8");
  assert.match(core, /scope === "alerts" \? \{ data: null \} : await db\.from\("waitlist"\)/);
  assert.match(core, /scope === "alerts" \? \{ alerts_unsubscribed_at: now \}/);
  assert.match(core, /if \(scope !== "alerts"\) \{\s*const \{ data: user \}/);
});

test("a news link and the first week emails stop news only, and the account page has a separate switch for alerts", () => {
  assert.match(readFileSync("lib/onboarding-run.ts", "utf8"), /unsubscribeIdUrl\(p\.id, "news"\)/);
  const form = readFileSync("components/AccountForms.tsx", "utf8");
  assert.match(form, /name="alerts"/);
  assert.doesNotMatch(form, /Turning this off also stops your job alert emails/);
  assert.match(readFileSync("lib/account-settings-actions.ts", "utf8"), /alerts_unsubscribed_at/);
});

test("the unsubscribe page offers to stop everything from a narrower link", () => {
  assert.match(readFileSync("app/unsubscribe/[id]/page.tsx", "utf8"), /Stop all Kestrel emails instead/);
});
