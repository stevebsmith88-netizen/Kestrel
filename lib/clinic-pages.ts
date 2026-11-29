import { socialLinksFrom } from "./social-links.ts";

// Public clinic pages (Steve, 14th November 2026): an address for each clinic, such as /clinics/northgate-eye-care-kelowna, with its open
// jobs. The address is worked out from the clinic's name and town, and when 2 clinics would share one, a short piece of the id goes on the
// end. Since migration 0062 (28th November 2026) the address is SAVED the first time a clinic's page is published and never worked out again,
// so a second clinic with the same name and town can never change the first one's address (planPublicSlugs below). Plan:
// docs/plans/clinic-and-supplier-pages.md.

export type PublicClinic = {
  id: string;
  clinic_name: string;
  practice_type: string;
  website: string | null;
  province: string;
  city: string;
  about: string | null;
  // The optional social links (migration 0054), shown as icons. Missing until the database has them.
  social_instagram?: string | null;
  social_facebook?: string | null;
  social_linkedin?: string | null;
  // The clinic's own record of jobs listed (migration 0063): only ever goes up, so deleting old job posts never makes a page disappear.
  jobs_listed_count?: number | null;
  last_job_listed_at?: string | null;
  // The logo (migration 0067) and whether the clinic is claimed, so a found listing never shows one.
  logo_path?: string | null;
  claimed?: boolean | null;
};

// Lowercase letters and numbers joined by single hyphens, with accents taken off ("Clinique Lévis" to "clinique-levis").
export function slugify(text: string) {
  return text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['\u2019]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

// The town is left off when the name already ends with it ("Kelowna Eye Care" in Kelowna stays "kelowna-eye-care").
export function baseSlug(c: Pick<PublicClinic, "clinic_name" | "city">) {
  const name = slugify(c.clinic_name) || "clinic";
  const city = slugify(c.city);
  return !city || name.endsWith(city) || name.startsWith(city) ? name : `${name}-${city}`;
}

// Every clinic's address. Clinics that would share an address each get the first 6 characters of their id added.
export function clinicSlugs(clinics: Pick<PublicClinic, "id" | "clinic_name" | "city">[]): Map<string, string> {
  const byBase = new Map<string, string[]>();
  for (const c of clinics) byBase.set(baseSlug(c), [...(byBase.get(baseSlug(c)) ?? []), c.id]);
  const out = new Map<string, string>();
  for (const c of clinics) {
    const base = baseSlug(c);
    out.set(c.id, (byBase.get(base)?.length ?? 0) > 1 ? `${base}-${c.id.replace(/-/g, "").slice(0, 6)}` : base);
  }
  return out;
}

// The address a clinic's page is saved under (migration 0062). Pages already live when the SQL is first run keep exactly the address they have
// today; after that, a clinic gets its plain name and town address unless one is already taken, and then the short piece of its id is added.
// A saved address is never touched again, even if the clinic is renamed or moves, so links and Google's record of the page do not break.
// `stored` is every address already saved, for any employer (live or not), so a taken address is never handed out twice.
type Slugged = Pick<PublicClinic, "id" | "clinic_name" | "city">;
const idCode = (id: string, length = 6) => id.replace(/-/g, "").slice(0, length);

export function planPublicSlugs(published: Slugged[], allEmployers: Slugged[], stored: Map<string, string>): { slugs: Map<string, string>; toSave: Map<string, string> } {
  const slugs = new Map<string, string>();
  const toSave = new Map<string, string>();
  const taken = new Set(stored.values());
  const firstRun = stored.size === 0;
  const today = firstRun ? clinicSlugs(allEmployers) : null;
  for (const c of [...published].sort((a, b) => a.id.localeCompare(b.id))) {
    const kept = stored.get(c.id);
    if (kept) { slugs.set(c.id, kept); continue; }
    let slug = (today ? today.get(c.id) : null) ?? baseSlug(c);
    for (let length = 6; taken.has(slug) && length <= 32; length += 2) slug = `${baseSlug(c)}-${idCode(c.id, length)}`;
    for (let n = 2; taken.has(slug); n++) slug = `${baseSlug(c)}-${idCode(c.id, 32)}-${n}`; // cannot loop for ever: each pass adds a new, longer address
    taken.add(slug);
    slugs.set(c.id, slug);
    toSave.set(c.id, slug);
  }
  return { slugs, toSave };
}

export const clinicHref = (slug: string) => `/clinics/${slug}`;
export const companyHref = (slug: string) => `/companies/${slug}`;
// Clinics at /clinics, suppliers and manufacturers at /companies (Steve, 14th November 2026).
export const employerHref = (slug: string, practiceType: string) => (practiceType === "supplier" ? companyHref(slug) : clinicHref(slug));

// Google may index a clinic page when it has open jobs, or a real description. An empty page with no jobs is still there for anyone who
// has the link, but asks not to be indexed, so thin pages never reach search results.
export const MIN_ABOUT_FOR_INDEX = 80;
export const clinicIndexable = (about: string | null, liveJobs: number) => liveJobs > 0 || (about ?? "").trim().length >= MIN_ABOUT_FOR_INDEX;

// What the page says about the clinic's history on Kestrel: "Last listed November 2026" and "12 jobs listed on Kestrel". Nothing when the clinic has
// no record yet (a database without migration 0063, or a clinic that has never listed).
export function listedSummary(count: number | null | undefined, lastListedAt: string | null | undefined): { count: string | null; last: string | null } {
  const n = typeof count === "number" && count > 0 ? Math.floor(count) : 0;
  if (!n) return { count: null, last: null };
  const when = lastListedAt ? new Date(lastListedAt) : null;
  const last = when && !Number.isNaN(when.getTime()) ? `Last listed ${when.toLocaleDateString("en-CA", { month: "long", year: "numeric", timeZone: "America/Toronto" })}` : null;
  return { count: n === 1 ? "1 job listed on Kestrel" : `${n} jobs listed on Kestrel`, last };
}

export const openJobsText = (n: number) => (n === 0 ? "No open jobs right now" : n === 1 ? "1 open job" : `${n} open jobs`);

// The clinic's own website and the social pages it chose to list, for search engines.
function sameAsLinks(c: PublicClinic) {
  return [...(c.website ? [c.website] : []), ...socialLinksFrom(c).map((l) => l.url)];
}

// Organization data for search engines, matching what the page shows: the name, the town, the website and the description.
export function clinicJsonLd(c: PublicClinic, slug: string, site: string) {
  return {
    "@context": "https://schema.org",
    "@type": c.practice_type === "supplier" ? "Organization" : "MedicalBusiness",
    name: c.clinic_name,
    url: `${site}${employerHref(slug, c.practice_type)}`,
    ...(sameAsLinks(c).length ? { sameAs: sameAsLinks(c) } : {}),
    ...(c.about ? { description: c.about.slice(0, 500) } : {}),
    address: { "@type": "PostalAddress", addressLocality: c.city, addressRegion: c.province, addressCountry: "CA" },
  };
}
