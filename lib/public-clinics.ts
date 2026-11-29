import { cache } from "react";
import "server-only";
import { supabaseAdmin } from "@/lib/supabase-server";
import { foundingNumber } from "@/lib/founding-flow";
import { QUEBEC } from "@/lib/jobs";
import { clinicSlugs, employerHref, planPublicSlugs, type PublicClinic } from "@/lib/clinic-pages";
import { readAllPages } from "@/lib/paged-read";
import { withLogo } from "@/lib/logo-columns";
import { listedColumnsReady } from "@/lib/listed-columns";
import { publicSlugReady } from "@/lib/public-slug-column";
import { savePublicSlugs } from "@/lib/public-slug-save";
import { emailMatchesWebsite } from "@/lib/claims";
import { withClinicSocial } from "@/lib/social-columns";

// Which clinics and suppliers have a public page, and the details shown on it. Read with the server key, because an employer with no live
// job today is hidden from the visitor's key (migration 0040), and its page should still work. Only these public columns are shown: never
// the owner, the alert email, the staff count or anything else private.
//
// An employer has a page when it is active, claimed (found listings that nobody has claimed have none), not in Quebec, and Kestrel has
// approved at least 1 of its jobs. That last rule means every page belongs to an employer a person at Kestrel has already checked, so an
// account cannot publish a page of text without a review. Clinics live at /clinics/<name-town>, suppliers at /companies/<name-town>
// (Steve, 14th November 2026).
const COLUMNS = "id, clinic_name, practice_type, website, province, city, about, owner_id, claimed";
const APPROVED_STATUSES = ["live", "closed", "expired"];

export type ClinicIndex = { clinics: PublicClinic[]; slugs: Map<string, string> };
type Row = PublicClinic & { owner_id: string | null };

// Every list here is read a page at a time with no fixed cap (lib/paged-read.ts), because Supabase stops a single request at its own Max rows
// setting and a clinic that fell off the end of a capped list would silently lose its page (CLAUDE.md item 24).
async function readPublicClinics(): Promise<ClinicIndex> {
  const empty = { clinics: [], slugs: new Map<string, string>() };
  const db = supabaseAdmin();
  if (!db) return empty;
  const slugReady = await publicSlugReady();
  const listedReady = await listedColumnsReady();
  const columns = `${await withLogo(await withClinicSocial(COLUMNS))}${slugReady ? ", public_slug" : ""}${listedReady ? ", jobs_listed_count, last_job_listed_at" : ""}`;
  const [employers, approved, saved] = await Promise.all([
    readAllPages<Row & { public_slug?: string | null }>((from, to) =>
      db.from("employers").select(columns).eq("status", "active").eq("claimed", true).neq("province", QUEBEC).order("id").range(from, to) as unknown as PromiseLike<{ data: (Row & { public_slug?: string | null })[] | null; error: { message: string } | null }>),
    // With the clinic's own record (migration 0063) there is no need to read any job at all. Before the SQL, the jobs are read as before.
    listedReady ? Promise.resolve({ rows: [] as { employer_id: string }[], error: null, truncated: false }) : readAllPages<{ employer_id: string }>((from, to) => db.from("jobs").select("employer_id").in("status", APPROVED_STATUSES).not("posted_at", "is", null).order("id").range(from, to)),
    // Every saved address for any employer, live or not, so one that is taken is never given out again.
    slugReady ? readAllPages<{ id: string; public_slug: string }>((from, to) => db.from("employers").select("id, public_slug").not("public_slug", "is", null).order("id").range(from, to)) : Promise.resolve({ rows: [] as { id: string; public_slug: string }[], error: null, truncated: false }),
  ]);
  const failure = employers.error ?? approved.error ?? saved.error;
  if (failure || employers.truncated || approved.truncated || saved.truncated) {
    console.error("Listing clinic pages failed:", failure ?? "a list was cut short");
    return empty;
  }
  const withJobs = new Set(approved.rows.map((j) => j.employer_id));
  // A page exists once the clinic has ever had a job go live. The record only goes up, so deleting old job posts never removes a page.
  // The owner id is only used below to check a supplier's email domain, and is dropped before anything is returned.
  const all = employers.rows.map(({ owner_id: _owner, public_slug: _slug, ...rest }) => rest as PublicClinic);
  const clinics = all.filter((c) => (listedReady ? (c.jobs_listed_count ?? 0) > 0 : withJobs.has(c.id)));
  if (!slugReady) return { clinics, slugs: clinicSlugs(all) }; // before migration 0062: worked out from the name and town, as before
  const { slugs, toSave } = planPublicSlugs(clinics, all, new Map(saved.rows.map((r) => [r.id, r.public_slug])));
  await savePublicSlugs(db, toSave, slugs, all);
  return { clinics, slugs };
}

// A supplier whose owner signed in with an address at the company's own website domain (lib/company-domain.ts).
async function companyEmailConfirmed(id: string, website: string | null) {
  const db = supabaseAdmin();
  if (!db || !website) return false;
  const { data } = await db.from("employers").select("owner_id").eq("id", id).maybeSingle();
  if (!data?.owner_id) return false;
  const { data: owner } = await db.auth.admin.getUserById(data.owner_id as string);
  return emailMatchesWebsite(owner.user?.email ?? "", website);
}

// A clinic page asks for this list twice in 1 visit (its title, then the page itself). React's cache makes that 1 read (post clean up audit PC-12).
export const listPublicClinics = cache(readPublicClinics);

export async function getPublicClinic(slug: string, kind: "clinic" | "supplier" = "clinic"): Promise<{ clinic: PublicClinic; slug: string; confirmed: boolean; founding: boolean } | null> {
  if (!/^[a-z0-9-]{1,100}$/.test(slug)) return null;
  const { clinics, slugs } = await listPublicClinics();
  const clinic = clinics.find((c) => slugs.get(c.id) === slug && (c.practice_type === "supplier") === (kind === "supplier"));
  if (!clinic) return null;
  // The Founding clinic mark (migration 0052): the first 50 clinic locations. Read with the server key, so the list itself is never public.
  const db = supabaseAdmin();
  const founding = kind === "clinic" && db ? (await foundingNumber(db, clinic.id)) !== null : false;
  return { clinic, slug, confirmed: kind === "supplier" ? await companyEmailConfirmed(clinic.id, clinic.website) : false, founding };
}

// The address of 1 employer's page, or null when it has none. Used to link a job page to its clinic or company.
export async function clinicHrefFor(employerId: string): Promise<string | null> {
  const { clinics, slugs } = await listPublicClinics();
  const c = clinics.find((x) => x.id === employerId);
  const slug = c ? slugs.get(c.id) : null;
  return c && slug ? employerHref(slug, c.practice_type) : null;
}

// Clinics and companies whose name contains what a candidate typed in the job search, with the address of their public page. Only employers
// that have a public page can match (the same rule as the page itself), so a name search never exposes anyone else. At most 3.
export type ClinicMatch = { name: string; place: string; href: string; supplier: boolean };

export async function findPublicClinics(q: string): Promise<ClinicMatch[]> {
  const needle = q.trim().toLowerCase();
  if (needle.length < 3) return [];
  const { clinics, slugs } = await listPublicClinics();
  return clinics
    .filter((c) => c.clinic_name.toLowerCase().includes(needle) && slugs.get(c.id))
    .slice(0, 3)
    .map((c) => ({ name: c.clinic_name, place: [c.city, c.province].filter(Boolean).join(", "), href: employerHref(slugs.get(c.id) as string, c.practice_type), supplier: c.practice_type === "supplier" }));
}
