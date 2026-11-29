import "server-only";
import { matchMustHaves, type MustHaveMatch } from "@/lib/must-haves";
import { sharedSkillsFrom, type SharedSkills } from "@/lib/skills";
import { skillsReady } from "@/lib/skills-columns";
import { supabaseAdmin } from "@/lib/supabase-server";

// The skills a candidate chose to share, for the clinic that received this application. The caller has already loaded the application with the
// clinic's own sign in, so the database has confirmed it is to one of the clinic's jobs. The profile is read now, not copied at apply time, so
// switching sharing off or changing the list takes effect at once, and the candidate's id never leaves the server.
export async function loadSharedSkills(applicationId: string): Promise<SharedSkills | null> {
  if (!(await skillsReady())) return null;
  const admin = supabaseAdmin();
  if (!admin) return null;
  const { data: app } = await admin.from("applications").select("candidate_id").eq("id", applicationId).maybeSingle();
  const candidateId = (app as { candidate_id?: string | null } | null)?.candidate_id;
  if (!candidateId) return null;
  const { data: profile } = await admin.from("candidate_profiles").select("skills, share_skills, software_skills").eq("user_id", candidateId).maybeSingle();
  return sharedSkillsFrom(profile as { skills?: string[]; share_skills?: boolean; software_skills?: string[] } | null);
}

// How each application on one job lines up with the job's must-haves (migration 0069). The caller passes the ids of applications it has already
// loaded with the clinic's own sign in, so the database has confirmed they are to the clinic's job. Read from each candidate's profile now, and
// only for candidates who shared their skills. Nothing here sorts, ranks or hides anyone.
export async function loadMustHaveMatches(mustHaves: string[] | null | undefined, applicationIds: string[]): Promise<Record<string, MustHaveMatch>> {
  const out: Record<string, MustHaveMatch> = {};
  if (!mustHaves?.length || !applicationIds.length || !(await skillsReady())) return out;
  const admin = supabaseAdmin();
  if (!admin) return out;
  const { data: apps } = await admin.from("applications").select("id, candidate_id").in("id", applicationIds);
  const candidateIds = [...new Set((apps ?? []).map((a) => (a as { candidate_id: string | null }).candidate_id).filter((c): c is string => Boolean(c)))];
  const { data: profiles } = candidateIds.length ? await admin.from("candidate_profiles").select("user_id, skills, share_skills, software_skills").in("user_id", candidateIds) : { data: [] };
  const byUser = new Map((profiles ?? []).map((p) => [(p as { user_id: string }).user_id, p as { skills?: string[]; share_skills?: boolean; software_skills?: string[] }]));
  for (const a of apps ?? []) {
    const row = a as { id: string; candidate_id: string | null };
    const match = matchMustHaves(mustHaves, sharedSkillsFrom(row.candidate_id ? byUser.get(row.candidate_id) : null));
    if (match) out[row.id] = match;
  }
  return out;
}
