// Core times (Steve, 9th December 2026, from Instagram's Audience page at 213 followers): followers are most active Tuesday and
// Wednesday 6 to 9 pm, Thursday 12 to 3 pm and Friday 3 to 6 pm (Toronto time), and on Sunday from 9 am to 6 pm. Reels get the best
// window of each day and a grid post on the same day takes the second best (the best, when there is no Reel that day). LinkedIn moves to Friday morning (Monday when the Friday
// is a holiday), and Reddit to Saturday morning, so neither competes with a Reel. Applied last in build-ics.mjs, from FROM_DATE on.
export const FROM_DATE = "2026-12-10"; // today's (9th December) posts stay as they are

// Day of the week, 0 Sunday to 6 Saturday.
export const REEL_CORE = { 0: "1200", 1: "1900", 2: "1900", 3: "1900", 4: "1230", 5: "1630", 6: "1200" };
export const POST_CORE = { 0: "1600", 1: "1230", 2: "1230", 3: "1230", 4: "1900", 5: "1200", 6: "1600" };
export const STORY_TIME = "0930"; // Stories reach followers only, so they go in the morning and never share a slot with a Reel
export const LINKEDIN_TIME = "0800";
export const REDDIT_TIME = "1000";
export const HOLIDAYS = ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"];

const addDays = (d, n) => { const t = new Date(d + "T12:00:00Z"); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
const dow = (d) => new Date(d + "T12:00:00Z").getUTCDay();
const clock = (t) => { const h = +t.slice(0, 2), m = t.slice(2); return `${h % 12 || 12}${m === "00" ? "" : ":" + m} ${h < 12 ? "am" : "pm"}`; };

// named: Reel titles that keep their own time (REEL_TIMES), for example the BC Reel at 10 pm Toronto, which is 7 pm in Vancouver.
// scheduled: grid posts already booked in Meta Business Suite, with the time they were booked for.
// A grid post on a day with no Reel takes the Reel's best window instead.
export function applyCoreTimes(events, { isStory, named, scheduled }) {
  const reelDays = new Set(events.filter((e) => e.platform === "Instagram" && /^Reel/.test(e.title) && !e.floating).map((e) => e.date));
  for (const e of events) {
    if (e.date < FROM_DATE) continue;
    if (e.platform === "Instagram") {
      if (e.floating) continue;
      if (isStory(e)) { e.time = STORY_TIME; continue; }
      if (/^Reel/.test(e.title)) { if (!named(e)) e.time = REEL_CORE[dow(e.date)]; continue; }
      const was = scheduled(e);
      e.time = (reelDays.has(e.date) ? POST_CORE : REEL_CORE)[dow(e.date)];
      if (was && was !== e.time) e.notes = [`Already scheduled in Meta Business Suite for ${clock(was)}: change it to ${clock(e.time)} (core time).`,
        ...(e.notes ?? []).filter((n) => !n.startsWith("Already scheduled in Meta Business Suite"))];
    } else if (e.platform === "LinkedIn") {
      // Each LinkedIn post shares the blog post from the Tuesday before, so it moves to the Friday of its week, or the Monday after.
      // keepDate (11th December 2026): the after launch Tuesday posts and the launch post stay on their own day.
      if (e.keepDate) { e.time = LINKEDIN_TIME; continue; }
      let d = addDays(e.date, (5 - dow(e.date) + 7) % 7);
      if (HOLIDAYS.includes(d)) d = addDays(d, 3);
      e.date = d; e.time = LINKEDIN_TIME;
    } else if (e.platform === "Reddit") {
      if (e.keepDate) { e.time = REDDIT_TIME; continue; }
      e.date = addDays(e.date, (6 - dow(e.date) + 7) % 7); e.time = REDDIT_TIME;
      e.notes = (e.notes ?? []).map((n) => n.replace("for 8 am", "for 10 am Saturday"));
    }
  }
}
