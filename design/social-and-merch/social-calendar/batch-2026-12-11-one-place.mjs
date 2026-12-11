// Added on 11th December 2026 (Steve said yes to docs/marketing/post-launch-content-plan-2026-12-11.md): LinkedIn twice a week from
// launch (Tuesday for clinics and the "everything in one place" story, Friday as before) and a Reddit discussion every Saturday.
// The text is read from the plan document, so an edit there carries into the calendar. keepDate stops the core times moving the
// Tuesday posts to Friday (batch-2026-12-09-core-times.mjs). The launch day posts move with the launch date.
import { existsSync, readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { join, resolve } from "node:path";

const ROOT = resolve(new URL(".", import.meta.url).pathname, "../../..");
const REL = "docs/marketing/post-launch-content-plan-2026-12-11.md";
const md = existsSync(join(ROOT, REL)) ? readFileSync(join(ROOT, REL), "utf8") : execSync(`git show origin/main:${REL}`, { encoding: "utf8" });
const DISCLOSE = "Disclosure: I'm building Kestrel, a job board for Canadian eye care.";

// The blockquote under the bold label that starts with `label`.
const quote = (label) => {
  const i = md.split("\n").findIndex((l) => l.startsWith(`**${label}`));
  if (i < 0) throw new Error(`Missing draft: ${label}`);
  const lines = md.split("\n").slice(i + 1);
  const start = lines.findIndex((l) => l.startsWith(">"));
  const out = [];
  for (const l of lines.slice(start)) { if (!l.startsWith(">")) break; out.push(l.replace(/^> ?/, "")); }
  return out.join("\n").trim();
};
const link = (src, name) => `https://eyecarejobs.ca/?utm_source=${src}&utm_medium=social&utm_campaign=2027-${name}`;
// LinkedIn: the bare eyecarejobs.ca becomes a tagged link, or a tagged link goes in above the hashtags.
const withLink = (text, name) => {
  const url = link("linkedin", name);
  if (/\beyecarejobs\.ca\b(?!\/)/.test(text) && /^eyecarejobs\.ca$/m.test(text)) return text.replace(/^eyecarejobs\.ca$/m, url);
  if (/at eyecarejobs\.ca\./.test(text)) return text.replace("at eyecarejobs.ca.", `at eyecarejobs.ca:\n\n${url}`);
  const parts = text.split("\n\n"), last = parts[parts.length - 1];
  return /^#/.test(last) ? [...parts.slice(0, -1), url, last].join("\n\n") : [...parts, url].join("\n\n");
};
const LI_WHERE = "LinkedIn: Kestrel Eye Care Jobs company page (post as the page, not your profile)";
const RD_WHERE = "Reddit: r/EyeCareJobsCanada (post as the Kestrel account)";
const LI_NOTES = ["Check every claim is still true today.", "Reply to comments within 2 business days, as the Kestrel team."];
const RD_NOTES = ["Reddit has its own scheduler, so you can set this up in advance for 10 am Saturday.", "Reply to every comment within a day. Never ask for upvotes. No link: it is a discussion."];

const li = (date, id, title, label, name, notes = []) => ({ date, time: "0800", keepDate: true, platform: "LinkedIn", title: `${id}. ${title}`,
  type: "Company page post, text with the link (LinkedIn shows a link preview)", where: LI_WHERE, batch: "one-place",
  caption: withLink(quote(label), name), notes: [...notes, ...LI_NOTES] });
const rd = (date, id, label, notes = [], fixedTitle) => {
  const parts = quote(label).replace(/^Disclosure:.*\n\n/, "").split("\n\n");
  const [title, ...body] = fixedTitle ? [fixedTitle, ...parts] : parts;
  return { date, time: "1000", keepDate: Boolean(fixedTitle), platform: "Reddit", title: `${id}. ${title}`, type: "Text post, flair Discussion", where: RD_WHERE, batch: "one-place",
    caption: `TITLE:\n${title}\n\nBODY:\n${[DISCLOSE, ...body].join("\n\n")}`, notes: [...notes, ...RD_NOTES.map((n) => fixedTitle ? n.replace("for 10 am Saturday", "for 10 am") : n)] };
};
const LAUNCH = "Launch day: moves with the launch date. Post only once sign up and posting are both live.";

export const ONE_PLACE = [
  li("2027-01-25", "L-launch", "Kestrel Eye Care Jobs is open", "LinkedIn, launch day", "02-launch", [LAUNCH]),
  rd("2027-01-25", "R-launch", "Reddit (r/EyeCareJobsCanada), launch day", [LAUNCH, "Also edit the pinned welcome post to say posting is open."], "Kestrel Eye Care Jobs is open"),
  li("2027-02-02", "L18", "Everything in one place", "LinkedIn, Tuesday 2nd February", "02-one-place"),
  li("2027-02-05", "L19", "Booking an interview", "LinkedIn, Friday 5th February", "02-interview-invite", ["Friday is normally the blog post: if there is one this week, move it to Tuesday 9th."]),
  li("2027-02-09", "L20", "The kind no", "LinkedIn, Tuesday 9th February", "02-kind-no"),
  li("2027-02-12", "L21", "Hiring as a team", "LinkedIn, Friday 12th February", "02-team"),
  li("2027-02-16", "L22", "Registration numbers in 1 tap", "LinkedIn, Tuesday 16th February", "02-registration"),
  li("2027-02-19", "L23", "What happens after you press Apply", "LinkedIn, Friday 19th February", "02-candidate-side"),
  li("2027-02-23", "L24", "People read people", "LinkedIn, Tuesday 23rd February", "02-people-read-people"),
  li("2027-02-26", "L25", "1 month of Kestrel", "LinkedIn, Friday 26th February", "02-first-month", ["Fill in the [Steve: ...] parts with real numbers on the day. Leave out any number too small to be worth saying, and name nobody without a written yes."]),
  rd("2027-02-06", "R14", "Reddit, Saturday 6th February"),
  rd("2027-02-13", "R15", "Reddit, Saturday 13th February"),
  rd("2027-02-20", "R16", "Reddit, Saturday 20th February"),
  rd("2027-02-27", "R17", "Reddit, Saturday 27th February"),
];
