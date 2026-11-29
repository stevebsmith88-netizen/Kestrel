import "server-only";
import { supabaseAdmin } from "@/lib/supabase-server";

// The skills columns (migration 0068) are read and written only once the database has them, so every page keeps working on a database that has
// not had the SQL yet. The answer is remembered: for good once the columns are there, and for 5 minutes while they are not.
const state = { ready: false, at: 0 };

export async function skillsReady() {
  if (state.ready || Date.now() - state.at < 5 * 60 * 1000) return state.ready;
  state.at = Date.now();
  const admin = supabaseAdmin();
  if (!admin) return false;
  const { error } = await admin.from("candidate_profiles").select("skills, share_skills").limit(1);
  state.ready = !error;
  return state.ready;
}

// ", skills, share_skills" once the database has them, otherwise nothing.
export async function withSkills(columns: string) {
  return (await skillsReady()) ? `${columns}, skills, share_skills` : columns;
}
