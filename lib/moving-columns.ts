import "server-only";
import { supabaseAdmin } from "@/lib/supabase-server";

// The "planning to move to Canada" column (migration 0066) is read and written only once the database has it, so every page keeps working on a
// database that has not had the SQL yet. The answer is remembered: for good once the column is there, and for 5 minutes while it is not.
const state = { ready: false, at: 0 };

export async function movingReady() {
  if (state.ready || Date.now() - state.at < 5 * 60 * 1000) return state.ready;
  state.at = Date.now();
  const admin = supabaseAdmin();
  if (!admin) return false;
  const { error } = await admin.from("candidate_profiles").select("moving_to_canada").limit(1);
  state.ready = !error;
  return state.ready;
}

// ", moving_to_canada" once the database has it, otherwise nothing.
export async function withMoving(columns: string) {
  return (await movingReady()) ? `${columns}, moving_to_canada` : columns;
}
