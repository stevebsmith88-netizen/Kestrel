import "server-only";
import { supabaseAdmin } from "@/lib/supabase-server";

// A clinic's own record of jobs listed (employers.jobs_listed_count and last_job_listed_at, migration 0063) is read only once the database has it,
// so the clinic pages keep working on a database that has not had the SQL yet (they then look at the jobs themselves, as before). The answer is
// remembered for good once the columns are there, and for 5 minutes while they are not.
let ready = false;
let checkedAt = 0;

export async function listedColumnsReady(): Promise<boolean> {
  if (ready || Date.now() - checkedAt < 5 * 60 * 1000) return ready;
  checkedAt = Date.now();
  const admin = supabaseAdmin();
  if (!admin) return false;
  const { error } = await admin.from("employers").select("jobs_listed_count, last_job_listed_at").limit(1);
  ready = !error;
  return ready;
}
