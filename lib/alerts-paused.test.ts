// Run with: npm test
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { ALERTS_PAUSED_NOTE, alertsPaused } from "./alerts-paused.ts";

// P1-51 and outside review finding TR-03: job alert emails have their own switch (profiles.alerts_unsubscribed_at, migration 0071). Turning off news no
// longer stops them. The alerts page says so when they are off, with a way to turn them back on.

test("the note shows only for a person who turned job alert emails off", () => {
  assert.equal(alertsPaused({ alerts_unsubscribed_at: "2026-11-10T09:00:00Z" }), true);
  assert.equal(alertsPaused({ unsubscribed_at: "2026-11-10T09:00:00Z", alerts_unsubscribed_at: null }), false, "turning off news no longer pauses alerts");
  assert.equal(alertsPaused({ alerts_unsubscribed_at: null }), false);
  assert.equal(alertsPaused(null), false);
});

test("before the SQL is run, the older all in one stop still pauses alerts", () => {
  assert.equal(alertsPaused({ unsubscribed_at: "2026-11-10T09:00:00Z" }, false), true);
  assert.equal(alertsPaused({ unsubscribed_at: null }, false), false);
});

test("the note says the alerts are kept but not emailed", () => {
  assert.match(ALERTS_PAUSED_NOTE, /turned off job alert emails/);
  assert.match(ALERTS_PAUSED_NOTE, /not emailing/);
  assert.match(ALERTS_PAUSED_NOTE, /kept/);
});

test("the daily job asks the alert switch, not the news switch", () => {
  const cron = readFileSync(new URL("../app/api/cron/daily/route.ts", import.meta.url), "utf8");
  assert.match(cron, /alertEmailsAreOff\(admin, userId\)\) !== "on"\) continue;/);
  assert.match(cron, /unsubscribeIdUrl\(userId, "alerts"\)/);
  assert.match(cron, /kind: "alerts"/);
});

test("the alerts page shows the note and links to Email choices", () => {
  const page = readFileSync(new URL("../app/candidate/alerts/page.tsx", import.meta.url), "utf8");
  assert.match(page, /alertEmailsAreOff\(/);
  assert.match(page, /\{ALERTS_PAUSED_NOTE\}/);
  assert.match(page, /href="\/account#ac-email-prefs"/);
});
