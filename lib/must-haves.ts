// Must-haves on a job and how an application lines up with them (migration 0069, build list B3). Kept free of app imports so it can be tested on
// its own (lib/must-haves.test.ts).
//
// The options are software, tests and equipment, and dispensing and contact lens skills, spelled exactly as a candidate can list them
// (lib/skills.ts). Languages are left out on purpose: a language is a real need for some roles, but it is better said in the ad than ticked as a
// filter, and it is the kind of detail that is easiest to use unfairly.
import { SOFTWARE_TAGS } from "./job-tags.ts";
import { SKILL_GROUPS, SKILLS_NOT_VERIFIED, type SharedSkills } from "./skills.ts";

export const MAX_MUST_HAVES = 5;

export const MUST_HAVE_GROUPS: { label: string; list: readonly string[] }[] = [
  { label: "Practice software", list: SOFTWARE_TAGS },
  ...SKILL_GROUPS.filter((g) => g.key !== "languages").map((g) => ({ label: g.label, list: g.list })),
];
export const MUST_HAVE_OPTIONS: readonly string[] = MUST_HAVE_GROUPS.flatMap((g) => g.list);

// Only names on the list get through, once each, in list order. More than 5 is refused by validateJob, never silently cut.
export function cleanMustHaves(value: unknown): string[] {
  const given = (Array.isArray(value) ? value : [value]).filter((x): x is string => typeof x === "string").map((x) => x.trim());
  return MUST_HAVE_OPTIONS.filter((name, i) => MUST_HAVE_OPTIONS.indexOf(name) === i && given.includes(name));
}

export const MUST_HAVES_NOTE = `Shown on the job post. On an application, a clinic sees how many a candidate has listed. ${SKILLS_NOT_VERIFIED}. It never sorts or ranks applicants.`;

export type MustHaveMatch = { total: number; listed: number; names: string[]; shared: boolean; empty?: boolean };

// How many of a job's must-haves a candidate has listed. `shared` is null when the candidate has not shared their skills, which is said plainly
// and is never counted as "0 listed".
export function matchMustHaves(mustHaves: string[] | null | undefined, shared: SharedSkills | null): MustHaveMatch | null {
  const wanted = cleanMustHaves(mustHaves ?? []);
  if (wanted.length === 0) return null;
  if (!shared) return { total: wanted.length, listed: 0, names: [], shared: false };
  const have = new Set([...shared.software, ...shared.groups.flatMap((g) => g.names)]);
  const names = wanted.filter((n) => have.has(n));
  return { total: wanted.length, listed: names.length, names, shared: true, empty: have.size === 0 };
}

export function matchText(m: MustHaveMatch | null): string {
  if (!m) return "";
  if (!m.shared) return "Skills not shared";
  return m.empty ? "No skills listed" : `${m.listed} of ${m.total} must-haves listed`;
}
