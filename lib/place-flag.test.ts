// Run with: npm test
// The review queue's soft flag for a town that does not match its province (Canada only places).
import assert from "node:assert/strict";
import { test } from "node:test";
import { placeFlag } from "./place-flag.ts";
import { queueFlagList } from "./review-queue.ts";

test("a real town in the right province raises no flag", () => {
  assert.equal(placeFlag({ province: "Ontario", city: "Guelph" }), null);
  assert.equal(placeFlag({ province: "British Columbia", city: "Victoria" }), null);
  assert.equal(placeFlag({ province: "Quebec", city: "Gatineau" }), null);
});

test("a town that belongs to another place raises a gentle flag, never a block", () => {
  const flag = placeFlag({ province: "Ontario", city: "Buffalo" });
  assert.ok(flag);
  assert.match(flag!, /Buffalo/);
  assert.match(flag!, /Ontario/);
  assert.match(flag!, /Small towns can be missing/);
  assert.doesNotMatch(flag!, /fraud|fake|scam|suspicious/i);
});

test("a province outside Canada is flagged", () => {
  const flag = placeFlag({ province: "Texas", city: "Austin" });
  assert.ok(flag);
  assert.match(flag!, /Texas/);
  assert.match(flag!, /not one of Canada's provinces/);
});

test("nothing to compare means no flag", () => {
  assert.equal(placeFlag({ province: "Ontario", city: "" }), null);
  assert.equal(placeFlag({ province: null, city: "Guelph" }), null);
  assert.equal(placeFlag({}), null);
});

test("characters that mean something in Slack are dropped from the flag", () => {
  const flag = placeFlag({ province: "Ontario", city: "<!channel> *Nowhereville*" });
  assert.ok(flag);
  assert.doesNotMatch(flag!, /[<>*]/);
});

test("the review queue shows the flag beside the others", () => {
  const job: any = { title: "Optician", role_category: "Optician", description: "A job.", province: "Ontario", city: "Buffalo", employers: { website: "https://a.ca", direct_hire_confirmed_at: "2026-11-01", city: "Guelph", province: "Ontario" }, posted_at: null };
  assert.ok(queueFlagList(job, "hiring@a.ca", false).some((f) => /could not find Buffalo in Ontario/.test(f)));
  assert.ok(!queueFlagList({ ...job, city: "Guelph" }, "hiring@a.ca", false).some((f) => /could not find/.test(f)));
});
