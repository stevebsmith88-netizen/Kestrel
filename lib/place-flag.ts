// A soft flag for the admin review queue: the town does not match the province (Canada only places, CLAUDE.md item 23, 28th November 2026).
// It only points the reviewer to a closer look and never blocks a post. The place list is GeoNames data and has gaps for small towns, so the
// wording says so and never reads as an accusation. Kept free of app imports so it can be tested on its own (lib/place-flag.test.ts).

import { findPlace } from "./places.ts";
import { PROVINCES } from "./waitlist.ts";

// Slack and the page both show this text, so characters that mean something in Slack's own formatting are dropped from what a clinic typed.
const plain = (text: string) => text.replace(/[<>&`*_~|]/g, "").replace(/\s+/g, " ").trim().slice(0, 80);

export function placeFlag(job: { province?: string | null; city?: string | null }): string | null {
  const province = (job.province ?? "").trim();
  const city = (job.city ?? "").trim();
  if (province && !(PROVINCES as readonly string[]).includes(province)) {
    return `The province "${plain(province)}" is not one of Canada's provinces or territories. Worth a closer look.`;
  }
  if (!province || !city) return null;
  if (findPlace(city, province)) return null;
  return `We could not find ${plain(city)} in ${province} in our place list. Small towns can be missing, so a quick look at the town and province is enough.`;
}
