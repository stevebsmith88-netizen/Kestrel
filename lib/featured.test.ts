import { test } from "node:test";
import assert from "node:assert/strict";
import { BOOST_DAYS, MAX_FEATURED, boostEnd, boostRoom, isFeatured, ordinaryRange, parseBoostDays, pinFeatured } from "./featured.ts";

const now = Date.parse("2026-12-07T12:00:00Z");

test("a job is featured only while the end date is in the future", () => {
  assert.equal(isFeatured({ featured_until: "2026-12-08T00:00:00Z" }, now), true);
  assert.equal(isFeatured({ featured_until: "2026-12-07T11:00:00Z" }, now), false);
  assert.equal(isFeatured({ featured_until: null }, now), false);
  assert.equal(isFeatured({}, now), false);
  assert.equal(isFeatured({ featured_until: "not a date" }, now), false);
});

test("only the offered lengths are accepted", () => {
  for (const d of BOOST_DAYS) assert.equal(parseBoostDays(String(d)), d);
  assert.equal(parseBoostDays("3"), null);
  assert.equal(parseBoostDays("365"), null);
  assert.equal(parseBoostDays(""), null);
  assert.equal(parseBoostDays(undefined), null);
});

test("a boost ends the right number of days later", () => {
  assert.equal(boostEnd(7, new Date("2026-12-07T12:00:00Z")).toISOString(), "2026-12-14T12:00:00.000Z");
  assert.equal(boostEnd(30, new Date("2026-12-07T12:00:00Z")).toISOString(), "2027-01-06T12:00:00.000Z");
});

test("featured jobs go first and the rest keep their order", () => {
  const jobs = [
    { id: "a", featured_until: null },
    { id: "b", featured_until: "2026-12-20T00:00:00Z" },
    { id: "c", featured_until: "2026-12-01T00:00:00Z" },
    { id: "d", featured_until: "2026-12-30T00:00:00Z" },
    { id: "e", featured_until: undefined },
  ];
  assert.deepEqual(pinFeatured(jobs, now).map((j) => j.id), ["b", "d", "a", "c", "e"]);
});

test("pinning changes nothing when no job is featured", () => {
  const jobs = [{ id: "a", featured_until: null }, { id: "b", featured_until: null }, { id: "c", featured_until: null }];
  assert.deepEqual(pinFeatured(jobs, now).map((j) => j.id), ["a", "b", "c"]);
});

test("pages never repeat or skip an ordinary job when jobs are pinned above page 1", () => {
  const size = 20;
  for (const pinned of [0, 1, 3, MAX_FEATURED]) {
    const seen: number[] = [];
    for (let page = 1; page <= 4; page++) {
      const { from, to } = ordinaryRange(page, size, pinned);
      for (let i = from; i <= to; i++) seen.push(i);
      // each page shows 20 jobs in all: on page 1 the pinned ones count towards it
      assert.equal(to - from + 1 + (page === 1 ? pinned : 0), size);
    }
    assert.deepEqual(seen, Array.from({ length: seen.length }, (_, i) => i));
  }
});

test("at most 5 jobs can be featured, and a featured job can always be changed", () => {
  assert.equal(boostRoom(4, false), true);
  assert.equal(boostRoom(MAX_FEATURED, false), false);
  assert.equal(boostRoom(MAX_FEATURED, true), true);
});
