"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import sharp from "sharp";
import { requireRole } from "@/lib/auth";
import { getMyEmployer } from "@/lib/clinic";
import { LOGO_BUCKET, LOGO_MAX_BYTES, LOGO_MAX_PIXELS, LOGO_SIZE, detectLogoKind } from "@/lib/clinic-logo";
import { logoReady } from "@/lib/logo-columns";
import { refreshJobPages } from "@/lib/job-cache";
import { OWNER_ONLY_TEXT } from "@/lib/team";
import { NOT_CONNECTED } from "@/lib/auth-copy";
import { supabaseAdmin } from "@/lib/supabase-server";
import type { JobFormState } from "@/lib/jobs";

// Logos are public, so they live in a public bucket made the first time one is uploaded. The picture is opened, turned upright, shrunk to fit a
// square, stripped of everything it carried (location, camera, time) and saved again as a new file, so what is stored is never the file that was sent.
async function ensureBucket(admin: NonNullable<ReturnType<typeof supabaseAdmin>>) {
  const { data } = await admin.storage.getBucket(LOGO_BUCKET);
  if (data) return true;
  const { error } = await admin.storage.createBucket(LOGO_BUCKET, { public: true, fileSizeLimit: LOGO_MAX_BYTES, allowedMimeTypes: ["image/webp"] });
  if (error && !/already exists/i.test(error.message)) {
    console.error("Could not create the logo bucket:", error.message);
    return false;
  }
  return true;
}

export async function uploadClinicLogo(_prev: JobFormState, form: FormData): Promise<JobFormState> {
  const session = await requireRole("clinic");
  const employer = await getMyEmployer(session.userId);
  if (!employer) return { error: "Set up your clinic first." };
  if (employer.level !== "owner") return { error: OWNER_ONLY_TEXT };
  if (!(await logoReady())) return { error: "Logos are not switched on yet. Please try again soon." };
  const file = form.get("logo");
  if (!(file instanceof File) || file.size === 0) return { error: "Choose a picture to upload." };
  if (file.size > LOGO_MAX_BYTES) return { error: "That picture is too big. Please use one under 4 MB." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!detectLogoKind(bytes)) return { error: "We can only accept a PNG, JPG or WebP picture." };

  let image: Buffer;
  try {
    image = await sharp(bytes, { limitInputPixels: LOGO_MAX_PIXELS })
      .rotate()
      .resize({ width: LOGO_SIZE, height: LOGO_SIZE, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 90 })
      .toBuffer();
  } catch {
    return { error: "We could not read that picture. Please try a different file." };
  }

  const admin = supabaseAdmin();
  if (!admin || !(await ensureBucket(admin))) return { error: NOT_CONNECTED };
  const path = `${employer.id}/${randomUUID()}.webp`;
  const { error: uploadError } = await admin.storage.from(LOGO_BUCKET).upload(path, image, { contentType: "image/webp" });
  if (uploadError) {
    console.error("Logo upload failed:", uploadError.message);
    return { error: "We couldn't save your logo. Please try again." };
  }
  const { data: old } = await admin.from("employers").select("logo_path").eq("id", employer.id).maybeSingle();
  const { error: saveError } = await admin.from("employers").update({ logo_path: path }).eq("id", employer.id);
  if (saveError) {
    console.error("Logo save failed:", saveError.code, saveError.message);
    await admin.storage.from(LOGO_BUCKET).remove([path]);
    return { error: "We couldn't save your logo. Please try again." };
  }
  const oldPath = (old as { logo_path?: string | null } | null)?.logo_path;
  if (oldPath) await admin.storage.from(LOGO_BUCKET).remove([oldPath]);
  refreshJobPages();
  revalidatePath("/clinic/profile");
  return { message: "Your logo is saved." };
}

export async function removeClinicLogo() {
  const session = await requireRole("clinic");
  const employer = await getMyEmployer(session.userId);
  if (!employer || employer.level !== "owner" || !(await logoReady())) return;
  const admin = supabaseAdmin();
  if (!admin) return;
  const { data: old } = await admin.from("employers").select("logo_path").eq("id", employer.id).maybeSingle();
  const { error } = await admin.from("employers").update({ logo_path: null }).eq("id", employer.id);
  if (error) {
    console.error("Logo removal failed:", error.code, error.message);
    return;
  }
  const oldPath = (old as { logo_path?: string | null } | null)?.logo_path;
  if (oldPath) await admin.storage.from(LOGO_BUCKET).remove([oldPath]);
  refreshJobPages();
  revalidatePath("/clinic/profile");
}
