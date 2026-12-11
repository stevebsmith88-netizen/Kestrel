// The posting kit (Steve, 11th December 2026): everything still to post, in numbered folders, so it is easy to find on a phone or a
// computer. 1 folder for Instagram and Facebook (Reels, posts and Stories, numbered in posting order, each with its cover and a CAPTION
// file), 1 for LinkedIn and 1 for Reddit (a text file each, ready to copy and paste). Nothing already posted is in it: the list is the
// social calendar from FROM (default today), the same as kestrel-social-calendar.ics.
// Run from the repository root:  FROM=2026-12-11 node design/social-and-merch/social-calendar/build-kit.mjs
// The folder and the zips are written to the repository root and kept out of git (.git/info/exclude), like the earlier numbered folder.
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const ROOT = process.cwd();
const FROM = process.env.FROM ?? new Date().toISOString().slice(0, 10);
const NAME = process.env.KIT_NAME ?? `Kestrel social (numbered from ${FROM})`;
const OUT = join(ROOT, NAME);
// Grid post images and the held countdown Stories were exported to the first numbered folder (28th November 2026); they are read from there.
const OLD = join(ROOT, "Kestrel Instagram (numbered)");

// The calendar's own list, without touching the .ics files.
const json = join(tmpdir(), `kestrel-kit-${process.pid}.json`);
const ics = readdirSync(join(ROOT, "docs/marketing")).filter((f) => f.endsWith(".ics")).map((f) => [f, readFileSync(join(ROOT, "docs/marketing", f))]);
execFileSync("node", ["design/social-and-merch/social-calendar/build-ics.mjs"], { env: { ...process.env, FROM, KIT_JSON: json }, stdio: "ignore" });
for (const [f, b] of ics) writeFileSync(join(ROOT, "docs/marketing", f), b);
const events = JSON.parse(readFileSync(json, "utf8"));

const clean = (s) => s.replace(/[\/\\:*?"<>|]/g, "").replace(/\s+/g, " ").trim().slice(0, 90);
const clock = (t = "1900") => { const h = +t.slice(0, 2), m = t.slice(2); const hh = h % 12 || 12; return `${hh}${m === "00" ? "" : "." + m}${h < 12 ? "am" : "pm"}`; };
const dayName = (d) => new Date(d + "T12:00:00Z").toLocaleDateString("en-CA", { weekday: "short", timeZone: "UTC" });
const kind = (e) => e.platform !== "Instagram" ? "" : /^Reel/.test(e.title) ? "Reel" : /^Story/.test(e.title) ? "Story" : "Post";
const label = (e) => e.title.replace(/^(Reel|Story poll|Story|Post \d+): /, "");
const pathsIn = (file = "") => [...file.matchAll(/(design\/[^\s·]+\.(?:mp4|jpg|png))/g)].map((m) => m[1]);
const oldImage = (e) => { // a grid post's image in the first numbered folder, found by its title
  if (!existsSync(OLD)) return null;
  const want = clean(label(e)).replace(/ \(launch date to confirm\)/, "").toLowerCase();
  return readdirSync(OLD).find((f) => / Post - /.test(f) && !/CAPTION/.test(f) && f.toLowerCase().includes(want.replace(/:/g, ""))) ?? null;
};
const text = (e) => [
  `${e.platform === "Instagram" ? "Instagram, shared to Facebook" : e.platform}: ${e.title}`,
  `When: ${dayName(e.date)} ${e.date}, ${clock(e.time)} Toronto`,
  `Where: ${e.where}`, e.type && `Type: ${e.type}`, ...(e.notes ?? []).map((n) => `- ${n}`), "",
  e.platform === "Instagram" ? "CAPTION (copy and paste):" : "POST (copy and paste):", e.caption ?? "",
  ...(e.alt ? ["", "ALT TEXT (Advanced settings, Accessibility):", e.alt] : []),
].filter((x) => x !== undefined && x !== false && x !== null).join("\n") + "\n";

rmSync(OUT, { recursive: true, force: true });
const DIRS = { Instagram: "1 Instagram and Facebook", LinkedIn: "2 LinkedIn", Reddit: "3 Reddit" };
for (const d of Object.values(DIRS)) mkdirSync(join(OUT, d), { recursive: true });
const missing = [], index = { Instagram: [], LinkedIn: [], Reddit: [] };
const order = (a, b) => (a.date + (a.time ?? "1900")).localeCompare(b.date + (b.time ?? "1900"));
for (const platform of Object.keys(DIRS)) {
  const list = events.filter((e) => e.platform === platform).sort(order);
  const width = String(list.length).length < 2 ? 2 : String(list.length).length;
  list.forEach((e, i) => {
    const rerender = (e.notes ?? []).some((n) => n.startsWith("After launch: render the video again"));
    const base = `${String(i + 1).padStart(width, "0")} ${e.date} ${clock(e.time)} ${kind(e) ? kind(e) + " - " : ""}${clean(label(e))}${rerender ? " (re-render before posting)" : ""}`;
    const dir = join(OUT, DIRS[platform]);
    writeFileSync(join(dir, `${base} CAPTION.txt`.replace(/^(.*) CAPTION\.txt$/, platform === "Instagram" ? "$1 CAPTION.txt" : "$1.txt")), text(e));
    index[platform].push(base);
    if (platform !== "Instagram") return;
    const files = pathsIn(e.file);
    if (files.length) for (const f of files) {
      const src = join(ROOT, f);
      if (!existsSync(src)) { missing.push(`${base}: ${f}`); continue; }
      copyFileSync(src, join(dir, `${base}${/-cover\.jpg$/.test(f) ? " COVER" : ""}${f.slice(f.lastIndexOf("."))}`));
    } else {
      const o = oldImage(e);
      if (o) copyFileSync(join(OLD, o), join(dir, `${base}${o.slice(o.lastIndexOf("."))}`)); else missing.push(`${base}: ${e.file ?? "no file named"}`);
    }
  });
}
// The countdown Stories held for the launch date.
if (existsSync(OLD)) for (const f of readdirSync(OLD).filter((f) => /HELD/.test(f))) copyFileSync(join(OLD, f), join(OUT, DIRS.Instagram, f.replace(/^\d+ HELD/, "99 HELD")));

const readme = [`Kestrel social media, everything still to post from ${FROM}`, "",
  "Numbered in posting order. Each item has a CAPTION file (Instagram) or a text file (LinkedIn, Reddit) with when, where, the notes,",
  "the text to copy and the alt text. The same is in the calendar file (kestrel-social-calendar.ics).",
  "\"(re-render before posting)\": the video still ends with \"Opening early 2027\". A Now open version comes before launch.",
  "99 HELD: the countdown Stories, waiting for the launch date.", "",
  ...Object.entries(DIRS).flatMap(([p, d]) => [d, ...index[p].map((b) => "  " + b), ""]),
  ...(missing.length ? ["Files not found (made in Canva, or to be added):", ...missing.map((m) => "  " + m)] : [])].join("\n");
writeFileSync(join(OUT, "00 START HERE.txt"), readme + "\n");
console.log(readme);
