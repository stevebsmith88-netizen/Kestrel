import "server-only";
import { supabaseAdmin } from "@/lib/supabase-server";

// The saved page address (employers.public_slug, migration 0062) is read and written only once the database has it, so the clinic pages keep
// working on a database that has not had the SQL yet (they then use the address worked out from the name and town, as before). The answer is
// remembered for good once the column is there, and for 5 minutes while it is not.
let ready = false;
let checkedAt = 0;

export async function publicSlugReady(): Promise<boolean> {
  if (ready || Date.now() - checkedAt < 5 * 60 * 1000) return ready;
  checkedAt = Date.now();
  const admin = supabaseAdmin();
  if (!admin) return false;
  const { error } = await admin.from("employers").select("public_slug").limit(1);
  ready = !error;
  return ready;
}
