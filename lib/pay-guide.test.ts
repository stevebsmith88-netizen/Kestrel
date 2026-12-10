// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { JOB_BANK_WAGES } from "./pay-benchmark-data.ts";
import { LEFT_OUT_PROVINCES, LEFT_OUT_ROLES, payGuide, payGuideDateLine, payGuideProvinces, payGuideRow } from "./pay-guide.ts";

test("the pay table lists the provinces that have Job Bank figures, and Ontario is one of them", () => {
  const provinces = payGuideProvinces();
  assert.ok(provinces.includes("Ontario") && provinces.includes("Alberta") && provinces.includes("British Columbia"));
  assert.deepEqual(provinces, [...provinces].sort((a, b) => a.localeCompare(b, "en-CA")));
  assert.ok(!provinces.includes("Prince Edward Island"), "a province with no published figure is not listed");
});

test("every figure in the Job Bank file appears in exactly one row, except the roles left out", () => {
  const all = payGuide();
  const rows = Object.values(all).reduce((n, list) => n + list.length, 0);
  assert.equal(rows, JOB_BANK_WAGES.filter((w) => !LEFT_OUT_ROLES.includes(w.role) && !LEFT_OUT_PROVINCES.includes(w.province)).length);
  for (const [province, list] of Object.entries(all)) {
    assert.equal(new Set(list.map((r) => r.role)).size, list.length, `${province} repeats a role`);
  }
});

test("optometrist wages are left off the public pay table", () => {
  assert.deepEqual(LEFT_OUT_ROLES, ["Optometrist"]);
  assert.ok(!JSON.stringify(payGuide()).includes("Optometrist"));
  for (const list of Object.values(payGuide())) assert.ok(list.every((r) => r.role !== "Optometrist"));
});

test("Quebec is left off the public pay table", () => {
  assert.deepEqual(LEFT_OUT_PROVINCES, ["Quebec"]);
  assert.ok(!payGuideProvinces().includes("Quebec"));
  assert.ok(!("Quebec" in payGuide()));
});

test("Ontario shows the optician hourly with a yearly equivalent", () => {
  const ontario = payGuide().Ontario;
  assert.equal(ontario[0].role, "Optician");
  const optician = ontario.find((r) => r.role === "Optician");
  assert.ok(optician);
  assert.equal(optician.median, "$29.00 an hour");
  assert.equal(optician.middleHalf, "$23.44 to $35.43 an hour");
  assert.equal(optician.yearly, "About $60,300 a year");
});

test("a role without a published quartile says so, and a closest match is flagged", () => {
  const row = payGuideRow({ role: "Optician", province: "Nowhere", noc: "32100", occupation: "Opticians", match: "closest", basis: "hour", q1: null, median: 30, q3: null, survey: "Labour Force Survey", period: "2023-2024" });
  assert.equal(row.middleHalf, "Not published");
  assert.equal(row.closest, true);
  assert.equal(row.years, "Labour Force Survey 2023 to 2024");
});

test("the wording never says national average", () => {
  const text = JSON.stringify(payGuide());
  assert.ok(!/national average/i.test(text));
});

test("the date line names the publication year and the survey years of the rows shown", () => {
  const line = payGuideDateLine();
  assert.match(line, /^These are Job Bank's \d{4} figures, published in [A-Z][a-z]+ \d{4} and based on Statistics Canada surveys from \d{4} to \d{4}\.$/);
  assert.ok(!line.includes("Census"), "the optometrist Census figure is not in the public table");
  assert.ok(!/\d{4}-\d{4}/.test(line), "years read 2024 to 2025, never 2024-2025");
});
