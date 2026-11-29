// A clinic or company logo (migration 0067, build list B1). Kept free of app imports so it can be tested on its own (lib/clinic-logo.test.ts).
export const LOGO_BUCKET = "clinic-logos";
export const LOGO_MAX_BYTES = 4 * 1024 * 1024; // the same 4 MB limit as a resume
export const LOGO_MAX_PIXELS = 40_000_000; // refuses a picture that would take a lot of memory to open
export const LOGO_SIZE = 480; // the longest side after it is resized, in pixels

export type LogoKind = "png" | "jpeg" | "webp";

// What the file really is, from its first bytes, never from its name. Only these 3 kinds are accepted (no SVG, which can carry scripts).
export function detectLogoKind(bytes: Uint8Array): LogoKind | null {
  const is = (offset: number, text: string) => text.split("").every((c, i) => bytes[offset + i] === c.charCodeAt(0));
  if (bytes.length > 8 && bytes[0] === 0x89 && is(1, "PNG")) return "png";
  if (bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpeg";
  if (bytes.length > 12 && is(0, "RIFF") && is(8, "WEBP")) return "webp";
  return null;
}

// The public address of a saved logo.
export function logoUrl(path: string, supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""): string {
  return `${supabaseUrl.replace(/\/+$/, "")}/storage/v1/object/public/${LOGO_BUCKET}/${path.split("/").map(encodeURIComponent).join("/")}`;
}

// A logo is shown only for a claimed clinic. A found listing that nobody has claimed never shows one, even if a path were somehow saved.
export function shownLogoPath(employer: { logo_path?: string | null; claimed?: boolean | null } | null | undefined): string | null {
  return employer?.logo_path && employer.claimed === true ? employer.logo_path : null;
}

// A saved path is always <clinic id>/<random>.webp
export const isLogoPathFor = (path: string, employerId: string) => path.startsWith(`${employerId}/`) && /^[0-9a-f-]{36}\/[0-9a-f-]{36}\.webp$/i.test(path);
