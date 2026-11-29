// Skills a candidate can list on their profile (migration 0068, build list B2). The lists are fixed here, in code, like the job tags, so adding a
// name needs no database change. Names that also appear on a job post (the equipment, software and specialty tags in lib/job-tags.ts) are spelled
// exactly the same so they can be matched later. Kept free of app imports so it can be tested on its own (lib/skills.test.ts).
import { EQUIPMENT_TAGS, SOFTWARE_TAGS, SPECIALTY_TAGS } from "./job-tags.ts";

export const TEST_SKILLS = [...EQUIPMENT_TAGS, "Tonometry", "Pachymetry", "Pre-testing and screening"] as const;
export const DISPENSING_SKILLS = [
  "Frame styling and fitting", "Progressive lens fitting", "Edging and finishing", "Paediatric dispensing", "Low vision aids",
  "Soft contact lens fitting", "Specialty contact lens fitting", "Scleral lens fitting", SPECIALTY_TAGS[1], SPECIALTY_TAGS[0],
] as const;
export const LANGUAGES = [
  "French", "Mandarin", "Cantonese", "Punjabi", "Hindi", "Urdu", "Tagalog", "Spanish", "Arabic", "Persian", "Korean", "Portuguese", "Italian",
  "Russian", "Polish", "Vietnamese", "Tamil", "Gujarati", "Ukrainian", "Greek",
] as const;

export const SKILL_GROUPS = [
  { key: "tests", label: "Tests and equipment you can use", list: TEST_SKILLS as readonly string[] },
  { key: "dispensing", label: "Dispensing and contact lens skills", list: DISPENSING_SKILLS as readonly string[] },
  { key: "languages", label: "Languages you can help patients in", list: LANGUAGES as readonly string[] },
] as const;

export const ALL_SKILLS: readonly string[] = SKILL_GROUPS.flatMap((g) => g.list);
export const MAX_SKILLS = 30;

// Only names on the lists get through, once each, in list order, up to the limit.
export function cleanSkills(value: unknown): string[] {
  const given = (Array.isArray(value) ? value : [value]).filter((x): x is string => typeof x === "string").map((x) => x.trim());
  return ALL_SKILLS.filter((name, i) => ALL_SKILLS.indexOf(name) === i && given.includes(name)).slice(0, MAX_SKILLS);
}

export const SKILLS_NOT_VERIFIED = "Listed by the candidate, not verified by Kestrel";

export type SharedSkills = { software: string[]; groups: { label: string; names: string[] }[] };

// What a clinic may see. Nothing at all unless the candidate switched sharing on, and then only names on the lists, grouped.
export function sharedSkillsFrom(p: { share_skills?: boolean | null; skills?: string[] | null; software_skills?: string[] | null } | null | undefined): SharedSkills | null {
  if (!p || p.share_skills !== true) return null;
  const mine = cleanSkills(p.skills ?? []);
  const software = SOFTWARE_TAGS.filter((n) => (p.software_skills ?? []).includes(n));
  const groups = SKILL_GROUPS.map((g) => ({ label: g.label, names: g.list.filter((n) => mine.includes(n)) })).filter((g) => g.names.length);
  // Sharing is on, so this is not null even when nothing is ticked: "shared, but empty" is told apart from "not shared" (audit PC-08).
  return { software, groups };
}

export const skillsCount = (s: SharedSkills | null) => (s ? s.software.length + s.groups.reduce((n, g) => n + g.names.length, 0) : 0);
