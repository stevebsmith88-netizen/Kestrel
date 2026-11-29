import "server-only";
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
