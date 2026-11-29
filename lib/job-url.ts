// Word based job addresses (audit 4 finding SE-03, Steve, 29th November 2026): /jobs/optician-victoria-bc-harbourside-optical-<id> instead of
// /jobs/<id>. The id stays at the end, so a job is always found by it, and the words only help people and search engines. The old address
// (the id alone) and any address with out of date words are sent to the right one with a permanent redirect. Kept free of app imports so it can
// be tested on its own (lib/job-url.test.ts).
import { slugify } from "./clinic-pages.ts";

const UUID_AT_END = /([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;

const PROVINCE_CODES: Record<string, string> = {
  Alberta: "ab", "British Columbia": "bc", Manitoba: "mb", "New Brunswick": "nb", "Newfoundland and Labrador": "nl", "Northwest Territories": "nt",
  "Nova Scotia": "ns", Nunavut: "nu", Ontario: "on", "Prince Edward Island": "pe", Quebec: "qc", Saskatchewan: "sk", Yukon: "yt",
};

export type JobForUrl = { id: string; title: string; city?: string | null; province?: string | null; employers?: { clinic_name?: string | null } | null };

// The id, whether the address is the id alone or words then the id. Null for anything else.
export function jobIdFromParam(param: string | null | undefined): string | null {
  const match = String(param ?? "").match(UUID_AT_END);
  return match ? match[1].toLowerCase() : null;
}

// Lowercase words joined by hyphens, then the id. About 90 characters of words at most, cut at a hyphen.
export function jobSlug(job: JobForUrl): string {
  const words = slugify([job.title, job.city ?? "", PROVINCE_CODES[job.province ?? ""] ?? "", job.employers?.clinic_name ?? ""].filter(Boolean).join(" "));
  const cut = words.length > 90 ? words.slice(0, 90).replace(/-[^-]*$/, "") : words;
  return `${cut ? `${cut}-` : ""}${job.id.toLowerCase()}`;
}

export const jobPath = (job: JobForUrl) => `/jobs/${jobSlug(job)}`;
