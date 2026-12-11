// Added on 11th December 2026 (Steve: "I don't want it to just go dead after launch", then "Yes go ahead, make the changes").
// 1. PARKED: Reels in the folder that were never uploaded and no longer fit, taken out of December and January to be reworked for
//    after launch (docs/marketing/reel-inventory-2026-12-11.md): the 4 Guess the pay Reels (Higher or lower now covers pay by
//    province, in the newer style), Licence fees (too dense) and Job ad phrases (its phrases are used in several newer Reels).
// 2. GAMES_2: the 14 new game Reels, 5 before launch in the freed slots and 9 on Wednesdays after launch, so the feed does not go quiet.
//    Captions and alt text are read from the caption docs in docs/marketing, so a change there carries into the calendar.
//    After launch the "opening early 2027, pre launch is open" lines become "Now open", and the video's end screen must be
//    rendered again to match before posting (the note on each says so).
import { existsSync, readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { join, resolve } from "node:path";

const ROOT = resolve(new URL(".", import.meta.url).pathname, "../../..");
const doc = (rel) => existsSync(join(ROOT, rel)) ? readFileSync(join(ROOT, rel), "utf8") : execSync(`git show origin/main:${rel}`, { encoding: "utf8", maxBuffer: 1 << 24 });
const R = "design/social-and-merch/instagram-guides/";
const cover = (f) => `${R}${f}.mp4 · cover ${R}${f}-cover.jpg (Edit cover, Add from camera roll)`;
const CALL = "Keep the Reel's original audio on: the kestrel call plays as the logo comes in.";
const GAME_MUSIC = "Music: the same upbeat game show instrumental as Say it out loud, about 20%, original audio 100% (docs/marketing/say-it-out-loud-captions.md).";

export const PARKED = ["Reel: Guess the pay", "Reel: Licence fees", "Reel: Job ad phrases"];

// Pull a section out of a caption doc.
const between = (text, start, end) => { const i = text.indexOf(start); if (i < 0) throw new Error(`Not found: ${start}`); const j = end ? text.indexOf(end, i + start.length) : -1; return text.slice(i + start.length, j < 0 ? undefined : j).trim(); };
const sayIt = (n) => { const s = between(doc("docs/marketing/say-it-out-loud-captions.md"), `## No. ${n}:`, n < 6 ? `## No. ${n + 1}:` : null);
  return { caption: between(s, "```text", "```"), alt: between(s, "Alt text:", null) }; };
const higherLower = (n) => { const s = between(doc("docs/marketing/higher-or-lower-captions.md"), `## No. ${n},`, n < 4 ? `## No. ${n + 1},` : null);
  return { caption: between(s, "Caption:", "Alt text:"), alt: between(s, "Alt text:", null) }; };
const single = (file) => { const s = doc(`docs/marketing/${file}`); return { caption: between(s, "## Caption", "## Alt text"), alt: between(s, "## Alt text", "## ") }; };

// After launch: the pre launch lines become "Now open". Throws if a pre launch line is left, so a new wording is caught.
const launched = ({ caption, alt }) => {
  const c = caption
    .replace(/Opening early 2027, pre launch is open, link in bio\./g, "Now open: link in bio.")
    .replace(/, opening early 2027\. Pre launch is open[,:] link in bio\./g, ". Now open: link in bio.")
    .replace(/, opening early 2027\. Every role, every job with its pay\. Pre launch is open, link in bio\./g, ". Every role, every job with its pay. Now open: link in bio.");
  const a = alt.replace(/Opening early 2027, and Pre launch is open: link in bio/g, "Now open: link in bio").replace(/"Opening early 2027\."/g, "\"Now open.\"");
  if (/early 2027|pre launch/i.test(c + a)) throw new Error(`Pre launch wording left in an after launch post: ${c.slice(0, 60)}`);
  return { caption: c, alt: a };
};
const AFTER_NOTE = "After launch: render the video again first so its end screen says Now open (it was built with the pre launch end screen), then replace the draft in Instagram. Check every claim is true today.";

const reel = (date, title, f, text, notes) => ({ date, fixed: true, platform: "Instagram", title: `Reel: ${title}`, type: "Reel. Show in profile grid: OFF",
  file: cover(f), loc: "Canada", batch: "games-2", caption: text.caption, alt: text.alt, notes });

export const GAMES_2 = [
  // Before launch, in the slots the parked Reels leave.
  reel("2026-12-30", "Say it out loud No. 1 (Competitive pay)", "say-it-1-reel", sayIt(1), [GAME_MUSIC, CALL, "Already in your Instagram drafts."]),
  reel("2027-01-03", "Higher or lower No. 1 (opticians)", "higher-lower-1-reel", higherLower(1), [GAME_MUSIC, CALL, "Already in your Instagram drafts."]),
  reel("2027-01-09", "How many kestrels?", "kestrels-reel", single("how-many-kestrels-caption.md"),
    ["Music: Life Goes On (Oliver Tree), start on the main hook, about 80%, original audio 100%.", CALL,
     "In your Instagram drafts as \"1210-6\": rename it.", "Next day (Sunday 10th January): post the answer comment and pin it (docs/marketing/how-many-kestrels-caption.md)."]),
  reel("2027-01-13", "Say it out loud No. 2 (Job interview)", "say-it-2-reel", sayIt(2), [GAME_MUSIC, CALL, "Already in your Instagram drafts."]),
  reel("2027-01-20", "Spot the difference", "spot-reel", single("spot-the-difference-caption.md"),
    [GAME_MUSIC, CALL, "In your Instagram drafts under the name \"How many kestrels\" (0:22): rename it."]),
  // After launch, Wednesdays.
  reel("2027-02-10", "Pull a block", "block-reel", launched(single("pull-a-block-caption.md")),
    [AFTER_NOTE, "Music: Timber (Pitbull featuring Kesha), about 60%, original audio 100%.", CALL]),
  reel("2027-02-17", "Higher or lower No. 2 (optometric assistants)", "higher-lower-2-reel", launched(higherLower(2)), [AFTER_NOTE, GAME_MUSIC, CALL]),
  reel("2027-02-24", "Say it out loud No. 3 (Rockstar wanted)", "say-it-3-reel", launched(sayIt(3)), [AFTER_NOTE, GAME_MUSIC, CALL]),
  reel("2027-03-03", "Memory flip", "memory-reel", launched(single("memory-flip-caption.md")), [AFTER_NOTE, GAME_MUSIC, CALL]),
  reel("2027-03-10", "Higher or lower No. 3 (front desk)", "higher-lower-3-reel", launched(higherLower(3)), [AFTER_NOTE, GAME_MUSIC, CALL]),
  reel("2027-03-17", "Say it out loud No. 4 (Existing vacancy)", "say-it-4-reel", launched(sayIt(4)), [AFTER_NOTE, GAME_MUSIC, CALL]),
  reel("2027-03-24", "Higher or lower No. 4 (practice managers)", "higher-lower-4-reel", launched(higherLower(4)), [AFTER_NOTE, GAME_MUSIC, CALL]),
  reel("2027-03-31", "Say it out loud No. 5 (Cover letter)", "say-it-5-reel", launched(sayIt(5)), [AFTER_NOTE, GAME_MUSIC, CALL]),
  reel("2027-04-07", "Say it out loud No. 6 (Fast paced environment)", "say-it-6-reel", launched(sayIt(6)), [AFTER_NOTE, GAME_MUSIC, CALL]),
];
