import "server-only";
import { supabaseAdmin } from "@/lib/supabase-server";

// The logo column (migration 0067) is read only once the database has it, so every page keeps working on a database that has not had the SQL yet.
// The answer is remembered: for good once the column is there, and for 5 minutes while it is not.
const state = { ready: false, at: 0 };

export async function logoReady() {
  if (state.ready || Date.now() - state.at < 5 * 60 * 1000) return state.ready;
  state.at = Date.now();
  const admin = supabaseAdmin();
  if (!admin) return false;
  const { error } = await admin.from("employers").select("logo_path").limit(1);
  state.ready = !error;
  return state.ready;
}

// Adds logo_path to an embedded clinic, "employers(clinic_name, claimed)" or "employers!inner(...)", once the database has it.
export async function withLogoEmbed(columns: string) {
  if (!(await logoReady())) return columns;
  return columns.replace(/employers(!inner)?\(([^)]*)\)/, (_m, inner: string | undefined, cols: string) => `employers${inner ?? ""}(${cols}, logo_path)`);
}

// ", logo_path" on a plain clinic read, once the database has it.
export async function withLogo(columns: string) {
  return (await logoReady()) ? `${columns}, logo_path` : columns;
}
