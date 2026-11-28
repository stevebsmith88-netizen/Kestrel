// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { baseSlug, clinicIndexable, clinicJsonLd, clinicSlugs, listedSummary, openJobsText, planPublicSlugs, slugify } from "./clinic-pages.ts";

test("clinic names become plain web addresses", () => {
  assert.equal(slugify("Northgate Eye Care"), "northgate-eye-care");
  assert.equal(slugify("Smith & Jones Optometry"), "smith-and-jones-optometry");
  assert.equal(slugify("Dr. O'Brien's Vision Clinic"), "dr-obriens-vision-clinic");
  assert.equal(slugify("Clinique Lévis"), "clinique-levis");
  assert.equal(slugify("  --  "), "");
});

test("the town is added, unless the name already has it", () => {
  assert.equal(baseSlug({ clinic_name: "Northgate Eye Care", city: "Kelowna" }), "northgate-eye-care-kelowna");
  assert.equal(baseSlug({ clinic_name: "Kelowna Eye Care", city: "Kelowna" }), "kelowna-eye-care");
  assert.equal(baseSlug({ clinic_name: "Eye Care Kelowna", city: "Kelowna" }), "eye-care-kelowna");
  assert.equal(baseSlug({ clinic_name: "???", city: "Halifax" }), "clinic-halifax");
});

test("2 clinics that would share an address each get a piece of their id", () => {
  const slugs = clinicSlugs([
    { id: "aaaaaaaa-1111-2222-3333-444444444444", clinic_name: "Vision Centre", city: "Toronto" },
    { id: "bbbbbbbb-1111-2222-3333-444444444444", clinic_name: "Vision Centre", city: "Toronto" },
    { id: "cccccccc-1111-2222-3333-444444444444", clinic_name: "Vision Centre", city: "Ottawa" },
  ]);
  assert.equal(slugs.get("aaaaaaaa-1111-2222-3333-444444444444"), "vision-centre-toronto-aaaaaa");
  assert.equal(slugs.get("bbbbbbbb-1111-2222-3333-444444444444"), "vision-centre-toronto-bbbbbb");
  assert.equal(slugs.get("cccccccc-1111-2222-3333-444444444444"), "vision-centre-ottawa");
});

test("only pages with jobs or a real description are offered to search engines", () => {
  assert.equal(clinicIndexable(null, 0), false);
  assert.equal(clinicIndexable("Short.", 0), false);
  assert.equal(clinicIndexable("x".repeat(80), 0), true);
  assert.equal(clinicIndexable(null, 1), true);
});

test("the job count reads naturally", () => {
  assert.equal(openJobsText(0), "No open jobs right now");
  assert.equal(openJobsText(1), "1 open job");
  assert.equal(openJobsText(3), "3 open jobs");
});

test("search engine data matches the page and never holds private details", () => {
  const data = clinicJsonLd({ id: "x", clinic_name: "Northgate Eye Care", practice_type: "independent", website: "https://northgate.example", province: "British Columbia", city: "Kelowna", about: "A friendly clinic." }, "northgate-eye-care-kelowna", "https://eyecarejobs.ca");
  assert.equal(data.url, "https://eyecarejobs.ca/clinics/northgate-eye-care-kelowna");
  assert.deepEqual(data.address, { "@type": "PostalAddress", addressLocality: "Kelowna", addressRegion: "British Columbia", addressCountry: "CA" });
  assert.deepEqual(Object.keys(data).sort(), ["@context", "@type", "address", "description", "name", "sameAs", "url"]);
});

// ---- The saved address (migration 0062): an address is saved when a page is first published and never worked out again.
const A = { id: "aaaaaa11-0000-0000-0000-000000000001", clinic_name: "Northgate Eye Care", city: "Kelowna" };
const B = { id: "bbbbbb22-0000-0000-0000-000000000002", clinic_name: "Northgate Eye Care", city: "Kelowna" };

test("the first time the SQL is run, pages already live keep exactly the address they have today", () => {
  const today = clinicSlugs([A, B]); // both are published and share a name and town, so both carry a code today
  const { slugs, toSave } = planPublicSlugs([A, B], [A, B], new Map());
  assert.equal(slugs.get(A.id), today.get(A.id));
  assert.equal(slugs.get(B.id), today.get(B.id));
  assert.equal(toSave.size, 2);
});

test("a second clinic with the same name and town can never change the first one's address", () => {
  const first = planPublicSlugs([A], [A], new Map());
  assert.equal(first.slugs.get(A.id), "northgate-eye-care-kelowna");
  const saved = new Map([[A.id, "northgate-eye-care-kelowna"]]);
  const later = planPublicSlugs([A, B], [A, B], saved);
  assert.equal(later.slugs.get(A.id), "northgate-eye-care-kelowna"); // unchanged, although B now shares its name and town
  assert.equal(later.slugs.get(B.id), "northgate-eye-care-kelowna-bbbbbb"); // the newcomer takes the code
  assert.deepEqual([...later.toSave.keys()], [B.id]); // only the newcomer is saved
});

test("a saved address survives a rename or a move", () => {
  const saved = new Map([[A.id, "northgate-eye-care-kelowna"]]);
  const renamed = { ...A, clinic_name: "Lakeside Vision", city: "Penticton" };
  const { slugs, toSave } = planPublicSlugs([renamed], [renamed], saved);
  assert.equal(slugs.get(A.id), "northgate-eye-care-kelowna");
  assert.equal(toSave.size, 0);
});

test("an address held by an employer that is not live (or not even listed) is never handed out again", () => {
  const saved = new Map([["cccccc33-0000-0000-0000-000000000003", "northgate-eye-care-kelowna"]]); // someone else, not live
  const { slugs } = planPublicSlugs([A], [A], saved);
  assert.equal(slugs.get(A.id), "northgate-eye-care-kelowna-aaaaaa");
});

test("an unpublished employer with the same name does not change a published clinic's address", () => {
  const saved = new Map([["cccccc33-0000-0000-0000-000000000003", "some-other-clinic"]]);
  const { slugs } = planPublicSlugs([A], [A, B], saved); // B exists but has no page yet
  assert.equal(slugs.get(A.id), "northgate-eye-care-kelowna");
});

test("no two clinics ever get the same address, and the answer is the same every time", () => {
  const many = Array.from({ length: 30 }, (_, i) => ({ id: `${String(i).padStart(2, "0")}${"f".repeat(30)}`, clinic_name: "Same Name", city: "Same Town" }));
  const one = planPublicSlugs(many, many, new Map([["zzz", "same-name-same-town"]]));
  const two = planPublicSlugs([...many].reverse(), many, new Map([["zzz", "same-name-same-town"]]));
  assert.equal(new Set(one.slugs.values()).size, 30);
  assert.deepEqual([...one.slugs.entries()].sort(), [...two.slugs.entries()].sort());
});

test("even when every length of the id code is already taken, an address is still found", () => {
  const taken = new Map<string, string>();
  const c = { id: "abcdef12-3456-7890-abcd-ef1234567890", clinic_name: "Busy Clinic", city: "Ottawa" };
  taken.set("1", "busy-clinic-ottawa");
  for (let length = 6; length <= 32; length += 2) taken.set(String(length), `busy-clinic-ottawa-${c.id.replace(/-/g, "").slice(0, length)}`);
  const { slugs } = planPublicSlugs([c], [c], taken);
  assert.ok(slugs.get(c.id) && !new Set(taken.values()).has(slugs.get(c.id) as string));
});


test("listedSummary says nothing without a record", () => {
  assert.deepEqual(listedSummary(null, null), { count: null, last: null });
  assert.deepEqual(listedSummary(0, "2026-11-01T12:00:00Z"), { count: null, last: null });
});
test("listedSummary words the count and the month", () => {
  assert.deepEqual(listedSummary(1, "2026-11-15T12:00:00Z"), { count: "1 job listed on Kestrel", last: "Last listed November 2026" });
  assert.equal(listedSummary(12, "2026-03-02T12:00:00Z").count, "12 jobs listed on Kestrel");
});
test("listedSummary copes with a bad date", () => {
  assert.equal(listedSummary(3, "nonsense").last, null);
});
