// Run with: npm test
// Reading a long list in pages, with no fixed cap (CLAUDE.md item 24).
import assert from "node:assert/strict";
import { test } from "node:test";
import { readAllPages } from "./paged-read.ts";

// A stand in table that answers like Supabase: only the rows asked for, and never more than `cap` in a request.
const table = (n: number, cap = 1000) => async (from: number, to: number) => {
  const end = Math.min(to, from + cap - 1, n - 1);
  return { data: from > n - 1 ? [] : Array.from({ length: end - from + 1 }, (_, i) => from + i), error: null };
};

test("a list longer than the server's own cap is read in full", async () => {
  const { rows, truncated, error } = await readAllPages(table(2500), 1000);
  assert.equal(rows.length, 2500);
  assert.equal(truncated, false);
  assert.equal(error, null);
  assert.deepEqual(rows.slice(998, 1002), [998, 999, 1000, 1001]); // nothing skipped or repeated at a page edge
});

test("a list that is exactly a whole number of pages still stops", async () => {
  assert.equal((await readAllPages(table(2000), 1000)).rows.length, 2000);
  assert.equal((await readAllPages(table(0), 1000)).rows.length, 0);
});

test("a short list is a single request", async () => {
  let calls = 0;
  const { rows } = await readAllPages(async (from, to) => { calls++; return table(40)(from, to); }, 1000);
  assert.equal(rows.length, 40);
  assert.equal(calls, 1);
});

test("an error is returned, not hidden, with the rows read so far", async () => {
  let n = 0;
  const { rows, error } = await readAllPages(async (from, to) => (++n === 2 ? { data: null, error: { message: "boom" } } : table(5000)(from, to)), 1000);
  assert.equal(error, "boom");
  assert.equal(rows.length, 1000);
});

test("the safety stop is reported as truncated, never silent", async () => {
  const seen: string[] = [];
  const original = console.error;
  console.error = (m: string) => { seen.push(String(m)); };
  try {
    const { truncated, rows } = await readAllPages(table(10_000_000), 1000, 3);
    assert.equal(truncated, true);
    assert.equal(rows.length, 3000);
    assert.ok(seen.some((m) => /cut short/.test(m)));
  } finally { console.error = original; }
});
