// Run with: npm test
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { detectLogoKind, isLogoPathFor, logoUrl, shownLogoPath } from "./clinic-logo.ts";

test("a picture is recognised by what it is, never by its name, and only 3 kinds are accepted", () => {
  assert.equal(detectLogoKind(Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0])), "png");
  assert.equal(detectLogoKind(Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0, 0])), "jpeg");
  assert.equal(detectLogoKind(new TextEncoder().encode("RIFF\0\0\0\0WEBPVP8 ")), "webp");
  assert.equal(detectLogoKind(new TextEncoder().encode("<svg xmlns='http://www.w3.org/2000/svg'><script>alert(1)</script></svg>")), null, "no SVG");
  assert.equal(detectLogoKind(new TextEncoder().encode("%PDF-1.7 not a picture")), null);
  assert.equal(detectLogoKind(new Uint8Array()), null);
});

test("a logo shows only for a claimed clinic, so a found listing never gets one", () => {
  assert.equal(shownLogoPath({ logo_path: "a/b.webp", claimed: true }), "a/b.webp");
  assert.equal(shownLogoPath({ logo_path: "a/b.webp", claimed: false }), null);
  assert.equal(shownLogoPath({ logo_path: "a/b.webp" }), null);
  assert.equal(shownLogoPath({ logo_path: null, claimed: true }), null);
  assert.equal(shownLogoPath(null), null);
});

test("the public address and the saved path shape", () => {
  assert.equal(logoUrl("a b/c.webp", "https://x.supabase.co/"), "https://x.supabase.co/storage/v1/object/public/clinic-logos/a%20b/c.webp");
  const id = "11111111-2222-3333-4444-555555555555";
  assert.equal(isLogoPathFor(`${id}/66666666-7777-8888-9999-000000000000.webp`, id), true);
  assert.equal(isLogoPathFor(`${id}/../x.webp`, id), false);
  assert.equal(isLogoPathFor("22222222-2222-3333-4444-555555555555/66666666-7777-8888-9999-000000000000.webp", id), false);
});

test("the upload turns the picture upright, resizes it and saves a new file with nothing carried over", () => {
  const source = readFileSync("lib/clinic-logo-actions.ts", "utf8");
  assert.match(source, /\.rotate\(\)/);
  assert.match(source, /fit: "inside", withoutEnlargement: true/);
  assert.match(source, /\.webp\(/);
  assert.doesNotMatch(source, /withMetadata|keepExif|keepMetadata/, "location and camera data must never be kept");
  assert.match(source, /level !== "owner"/, "only the owner can change the logo");
  assert.match(source, /refreshJobPages\(\)/);
});

test("a logo is read for the public pages, job cards and job page, and removed with the account", () => {
  assert.match(readFileSync("components/JobCard.tsx", "utf8"), /<ClinicLogo /);
  assert.match(readFileSync("app/jobs/[id]/page.tsx", "utf8"), /<ClinicLogo /);
  assert.match(readFileSync("components/EmployerPage.tsx", "utf8"), /<ClinicLogo /);
  assert.match(readFileSync("lib/account-actions.ts", "utf8"), /LOGO_BUCKET/);
});
