import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { alertsPaused } from "@/lib/alerts-paused";

// Whether a person's job alert emails are off (migration 0071). Reads the new switch, and if the database does not have it yet, the older one.
// "missing" means there is no such profile, so nothing is sent.
export async function alertEmailsAreOff(db: SupabaseClient, userId: string): Promise<"on" | "off" | "missing"> {
  const first = await db.from("profiles").select("unsubscribed_at, alerts_unsubscribed_at").eq("id", userId).maybeSingle();
  if (!first.error) return !first.data ? "missing" : alertsPaused(first.data) ? "off" : "on";
  const older = await db.from("profiles").select("unsubscribed_at").eq("id", userId).maybeSingle();
  return !older.data ? "missing" : alertsPaused(older.data, false) ? "off" : "on";
}
