import "server-only";
import { clinicSlugs, type PublicClinic } from "@/lib/clinic-pages";
import type { supabaseAdmin } from "@/lib/supabase-server";

// Saves the address of each clinic page that has just been published (migration 0062). This is the ONE place that writes `public_slug`, and it
// writes nothing else: saving an address changes nothing a page shows, and it happens while a page is being drawn, where saved pages cannot be
// cleared. lib/page-cache.test.ts exempts this file from the "clear the saved job pages" rule on that basis, and checks that it only ever writes
// public_slug, so the exemption cannot grow.
//
// A clinic that already has an address is never touched (`is null`). If another request took the address first (the unique rule refuses it),
// the clinic gets its id code on the end instead, and that is the address its page uses.
export async function savePublicSlugs(db: NonNullable<ReturnType<typeof supabaseAdmin>>, toSave: Map<string, string>, slugs: Map<string, string>, all: PublicClinic[]) {
  for (const [id, slug] of toSave) {
    let { error } = await db.from("employers").update({ public_slug: slug }).eq("id", id).is("public_slug", null);
    if (error?.code === "23505") {
      const c = all.find((x) => x.id === id);
      const retry = `${c ? clinicSlugs([c]).get(id) : slug}-${id.replace(/-/g, "").slice(0, 8)}`;
      ({ error } = await db.from("employers").update({ public_slug: retry }).eq("id", id).is("public_slug", null));
      if (!error) slugs.set(id, retry);
    }
    if (error) console.error("Saving a clinic page address failed:", error.message);
  }
}
