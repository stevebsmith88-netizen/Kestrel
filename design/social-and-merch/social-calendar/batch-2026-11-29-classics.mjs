// Added on 29th November 2026 (Steve: "strike with what we're building right now", "keep encouraging people to sign up"): the Canadian
// classics and other song Reels go into December, and the posts that work any time of year move into the open evenings in early
// January (CLASSIC_MOVES, applied after the daily spacing).
const R = "design/social-and-merch/instagram-guides/";
const cover = (f) => `${R}${f}.mp4 · cover ${R}${f}-cover.jpg (Edit cover, Add from camera roll)`;
const reel = (date, title, f, caption, alt, notes) => ({ date, time: "1900", fixed: true, platform: "Instagram", title: `Reel: ${title}`, type: "Reel. Show in profile grid: OFF", file: cover(f), loc: "Canada", caption, alt, notes });
const CALL = "Keep the Reel's original audio on: the kestrel call plays as the logo comes in. Balance it against the song in Instagram's audio settings if needed.";
export const CLASSICS = [
  reel("2026-12-02", "Ironic (hiring ironies, for clinics)", "ironic-reel", `Isn't it ironic? We spend all day helping patients see clearly, then write job ads nobody can make sense of.

If you've hired in eye care, you've probably seen at least 1 of these. We have too. They're habits, not anyone's fault, and they're easy to fix.

The fix we built in: every job on Kestrel Eye Care Jobs shows its pay. Candidates know what a role pays before they apply, and clinics hear from people who've already decided the job fits.

Which irony have you seen the most? Tell us in the comments 👇

Kestrel Eye Care Jobs is the Canada-wide eye care job board, opening early 2027. Pre launch is open: link in bio.

#OptometryJobs #EyeCareJobs #OptometryPractice #EyeCareCanada #Opticians`,
    "An animated Kestrel Eye Care Jobs Reel. A kestrel sits on a branch while cards list 5 hiring ironies, each stamped \"Ironic.\": a job ad that isn't clear, 5 years' experience for an entry level role, the best candidate finding the job by accident, 200 resumes to find 1 local person, and leaving the pay off the ad. It ends on \"Every job on Kestrel shows its pay.\" and the Kestrel logo.",
    ["Music: Ironic (Alanis Morissette). Drag the start to \"a little too ironic\", about 6 seconds before the chorus kicks in.", CALL]),
  reel("2026-12-09", "Look at this job ad (Photograph)", "photograph-reel", `Look at this job ad. Every time we read one, we have questions. 📸

"Competitive salary." So what does it pay?
"Fast paced environment." Translation: short staffed.
"5+ years required" for an entry level role?

Now look at this one. Every job on Kestrel Eye Care Jobs shows its pay, says whether it's an existing vacancy, and says whether AI is used to screen candidates.

Job ads worth a second look. Pre launch is open: link in bio.

What's the most confusing line you've seen in a job ad? Tell us below 👇

#OptometricAssistant #EyeCareJobs #OptometryJobs #EyeCareCanada #Optometry`,
    "A short animation on cream. Text reads: Look at this job ad. An example ad for an optometric assistant is taped up like an old photo: Fast paced environment, Competitive salary, 5+ years required, Entry level position, Send your resume. Lines are circled one by one while sticky notes appear beside a stylized kestrel: So what does it pay? Translation: short staffed. 5 years, for entry level? Text reads: Now look at this one. A second example ad for an optometric assistant, full time, shows $20 to $24 an hour, Existing vacancy: Yes, and Uses AI to screen candidates: No. Text reads: Every job on Kestrel shows its pay. Ends with the Kestrel Eye Care Jobs logo, Job ads worth a second look, and Pre launch is open: link in bio.",
    ["Music: Photograph (Nickelback), starting where your screen recording starts.", CALL]),
  reel("2026-12-05", "Heart of gold (coast to coast)", "heart-of-gold-reel", `Looking for a clinic with a heart of gold? 💛

From Victoria to Halifax, good people are looking for good clinics, and good clinics are looking for good people.

On Kestrel Eye Care Jobs, every job shows its pay up front, every clinic has its own page to look around, and you can follow the clinics you'd love to work for.

Clinics: the people with hearts of gold are looking for you too.

Find each other on Kestrel. Pre launch is open: link in bio.

#EyeCareJobs #EyeCareCanada #Optometry #Opticians #CanadaJobs`,
    "A short animation on cream. Text reads: Looking for a clinic with a heart of gold? Searching coast to coast. A stylized kestrel flies across a dotted route as map pins drop at Victoria, Calgary, Winnipeg, Toronto and Halifax. A heart draws itself and fills with gold, and the kestrel lands on it. Text reads: A heart of gold, on Kestrel: The pay, up front. The clinic's own page to look around. Follow the clinics you'd love to work for. Then: Clinics, the people with hearts of gold are looking for you too. Find each other on Kestrel. Ends with the Kestrel Eye Care Jobs logo, Good people, good clinics, and Pre launch is open: link in bio.",
    ["Music: Heart of Gold (Neil Young), starting where your screen recording starts (\"I've been to Hollywood\").", CALL]),
  reel("2026-12-08", "It's beginning to look a lot like launch", "buble-reel", `It's beginning to look a lot like launch 🎄

While the tree goes up, we're putting the finishing touches on Kestrel Eye Care Jobs, the Canada-wide eye care job board opening early 2027.

Here's what's going on the tree:
• Pay on every job
• Job alerts for roles that fit you
• Save jobs and follow the clinics you'd love to work for
• Free to post during the launch

Optometrists, opticians, assistants, technicians, practice managers and patient care teams, plus the clinics and suppliers who hire them: pre launch is open now. Link in bio.

Happy holidays from the Kestrel team.

#EyeCareJobs #EyeCareCanada #Optometry #Opticians #CanadaJobs`,
    "An animated Kestrel Eye Care Jobs Reel on a snowy navy night. A kestrel in a Christmas hat sits on top of a bare tree under the words \"It's beginning to look a lot like… launch.\" 4 features appear one by one: pay on every job, job alerts for roles that fit, save jobs and follow clinics, and free to post at launch. Baubles pop onto the tree with each one. The garland lights up for \"Pre launch is open\", and it ends on the Kestrel logo with \"Happy holidays from the Kestrel team\".",
    ["Music: It's Beginning to Look a Lot Like Christmas (Michael Bublé), starting where your screen recording starts.", CALL]),
  reel("2026-12-24", "Snowed under? (holiday thank you)", "snowman-reel", `Hiring this winter? Snowed under with resumes? ❄️

On Kestrel Eye Care Jobs, candidates apply for the roles that fit them, and every job shows its pay.

And to every eye care team working through the holiday rush: the optometrists seeing the emergencies, the opticians fitting last minute glasses, the assistants covering extra shifts, and the front desk juggling the bookings. Thank you.

Happy holidays, however you celebrate, from the Kestrel team. Pre launch is open: link in bio.

#EyeCareJobs #EyeCareCanada #Optometry #Opticians #OptometricAssistant`,
    "A short animation on a snowy navy night. Text reads: Hiring this winter? Snowed under with resumes? Snow and resume cards fall and pile onto a stylized kestrel in a holiday hat until it becomes a snowman wearing glasses and a scarf. Text reads: And most of them aren't right for the role. The snowman trembles and bursts, and the kestrel flies out of the top as the snow and resumes tumble away, then lands back on its branch and shakes off the last of the snow. Text reads: On Kestrel, candidates apply for the roles that fit them. And every job shows its pay. Then: To every eye care team working through the holiday rush: Optometrists seeing the emergencies. Opticians fitting last minute glasses. Assistants covering extra shifts. The front desk juggling the bookings. Thank you. Happy holidays, however you celebrate. Ends with the Kestrel Eye Care Jobs logo, Happy holidays from the Kestrel team, and Pre launch is open: link in bio.",
    ["Music: Snowman (Sia), starting where your screen recording starts (\"I want you to know that I'm never leaving\").", CALL]),
  reel("2026-12-12", "Working man (a day in eye care)", "working-man-reel", `7:00 alarm. First patient at 9. Pre tests, fittings, lunch at the desk, last patient at 6:15. 🕖

Working all the time? Then don't rush into your next job without knowing what it pays.

On Kestrel Eye Care Jobs, every job shows its pay up front, and whether it's full time, part time, contract or locum. No guessing, no rushing.

(Working man? Most of eye care is working women. 😉)

Rush fans: spot where the kestrel's perched? 🏛️

Find a role that fits your life. Pre launch is open: link in bio.

#EyeCareJobs #EyeCareCanada #Optometry #Opticians #OntarioJobs`,
    "A short animation on cream. A stylized kestrel perches on a dome of the Ontario Legislative Building at Queen's Park, drawn in soft buff tones. Text reads: A day in eye care. A clock jumps to 7:00 am, then 9:00 am, as cards pop up: First patient, Pre tests, Fittings, Lunch at the desk, Last patient, 6:15, while the hands spin to 6:15 pm. Text reads: Working all the time? You should at least know what it pays. As the guitar riff kicks in, the kestrel takes off, loops over the screen and lands on the central roof. Every job on Kestrel shows its pay, and the type of work: Full time, Part time, Contract, Locum, with an example card for a full time practice manager at $55,000 to $65,000 a year. Then: Working man? Most of eye care is working women. Find a role that fits your life. Ends with the Kestrel Eye Care Jobs logo, Know what your time is worth, and Pre launch is open: link in bio.",
    ["Music: Working Man (Rush). Start it at \"I get up at 7, yeah\", where your second screen recording starts.", CALL]),
  reel("2026-12-15", "Big yellow taxi (keeping good people)", "taxi-reel", `Don't know what you've got till they're gone? 🚕

Your best optician hands in their notice, and suddenly there's an empty chair. Keeping good people starts with the basics:

1. Show the pay, and review it.
2. Say thank you, often.
3. Give them a path up.

And when you do need to fill the chair: Kestrel Eye Care Jobs is built only for eye care, and candidates apply for the roles that fit them. Free to post during the launch.

Pre launch is open: link in bio.

#OptometryPractice #EyeCareJobs #EyeCareCanada #Opticians #Optometry`,
    "A short animation on cream. Text reads: Your clinic team. 4 tiles show an optometrist, an optician, an assistant and the front desk. The optician tile glows, then a note lands on it: Two weeks' notice. Text reads: Your best optician just gave notice. The tile slides away, leaving an empty chair. Text reads: Need to fill the chair? A big yellow taxi pulls in with a stylized kestrel at the wheel in a driver's cap, and a new optician tile hops out into the empty spot. Text reads: Kestrel Eye Care Jobs: built only for eye care. Candidates apply for the roles that fit them. Ends with the Kestrel Eye Care Jobs logo, The right people, right to your door, Free to post during the launch, and Pre launch is open: link in bio.",
    ["Music: Big Yellow Taxi (Joni Mitchell, the original), starting where your screen recording starts (\"Don't it always seem to go\" comes in after about a second).", CALL]),
  reel("2026-12-18", "My heart will go on (near or far)", "heart-go-on-reel", `Your next role in eye care, near or far. 🚢

Down the street, across the province, or coast to coast: set a job alert for your role and province on Kestrel Eye Care Jobs, and we'll find you wherever you are. Every job shows its pay.

Yes, this is dramatic. So is finding the right clinic. 💙

Pre launch is open: link in bio.

#EyeCareJobs #EyeCareCanada #CanadaJobs #Optometry #Opticians`,
    "A short animation on a starry navy night at sea. Text reads: Looking for your next role in eye care? Map pins drop: Down the street, Across the province, Coast to coast. A ship sails in with a stylized kestrel standing at the very tip of the bow. As the music swells, the kestrel spreads its wings wide and gold sparkles burst around it. Text reads: Set a job alert for your role and province. We'll find you wherever you are. Every job shows its pay. Yes, this is dramatic. So is finding the right clinic. Ends with the Kestrel Eye Care Jobs logo, Near, far, wherever you are, and Pre launch is open: link in bio.",
    ["Music: My Heart Will Go On (Celine Dion), starting where your screen recording starts (\"You're here, there's nothing I fear\", the key change chorus).", CALL]),
  reel("2027-01-01", "New year, spread your wings (I'm like a bird)", "like-a-bird-reel", `Happy new year from the Kestrel team. 🌅

Not sure where you'll land in 2027? Kestrel Eye Care Jobs, the Canada-wide job board for eye care, opens in the next few weeks:

• Job alerts for your role and province
• Clinic pages to look around
• Follow the clinics you'd love to work for
• And every job shows its pay

New year. Spread your wings. Pre launch is open: link in bio.

#EyeCareJobs #EyeCareCanada #CanadaJobs #Optometry #Opticians`,
    "A short animation at dawn over a soft skyline of mountains, forest, a lake and the Toronto skyline. Text reads: Happy new year from the Kestrel team. 2027. A stylized kestrel takes off from the mountains and flies across the sky. Text reads: Not sure where you'll land this year? The kestrel hovers as 3 lines appear: Job alerts for your role and province. Clinic pages to look around. Follow the clinics you'd love to work for. The kestrel lands on top of the CN Tower. Text reads: Every job shows its pay. Ends with the Kestrel Eye Care Jobs logo, Opening in the next few weeks, and Pre launch is open: link in bio.",
    ["Music: I'm Like a Bird (Nelly Furtado), starting where your screen recording starts (the music comes in after about a second).", CALL, "If the launch date is confirmed by then, put the date in the caption (the Reel says Opening in the next few weeks)."]),
  reel("2026-12-21", "Started from the bottom (career ladder)", "bottom-reel", `Started at the front desk? Plenty of eye care careers do.

Front desk, optometric assistant, optician, practice manager: people climb this ladder every day. On Kestrel Eye Care Jobs, set alerts for the role you want next, and see the pay on every job.

Pre launch is open: link in bio.

#EyeCareCareers #OptometricAssistant #Opticians #EyeCareJobs #EyeCareCanada`,
    "A short animation on cream. Text reads: Started at the front desk? A stylized kestrel climbs a ladder 1 rung at a time: Front desk, Optometric assistant, Optician, Practice manager, and celebrates at the top. Text reads: Wherever you start, Kestrel shows you the next step. Alerts for the role you want next. Every job shows its pay. Ends with the Kestrel Eye Care Jobs logo, Your next step in eye care, and Pre launch is open: link in bio.",
    ["Music: Started From the Bottom (Edited Version), Drake. Keep the start where Instagram puts it.", CALL]),
];
// Complicated went out on 29th November 2026 (Steve posted it early), so it is not in the calendar.
// Steve, 30th November 2026: Complicated and the dry eye Reel both ran on the 29th, and Find us is already posted, so they come out.
// Ironic is still in Steve's drafts (his screenshot of Reels drafts, 30th November), so it stays on 2nd December.
// Steve, 30th November 2026 (calendar review): too many job ad Reels in early December, so 2 move to mid January, when clinics plan
// the year's hiring, and 4 ways into eye care comes back to 6th December.
export const CLASSIC_MOVES = { "Reel: 4 ways into eye care": "2026-12-06", "Reel: Job ad phrases, translated": "2027-01-12", "Reel: Your job ad and the law": "2027-01-13" };
// Posting times (Steve, 30th November 2026): weekday Reels 8 pm Toronto (5 pm in BC), weekend Reels 12 pm, and these by name.
export const REEL_TIMES = { "Reel: Guess the pay, front desk, British Columbia": "2200", "Reel: Guess the pay, optician, Nova Scotia": "1800",
  "Reel: Snowed under?": "1100", "Reel: New year, spread your wings": "1100", "Reel: New year, new job in eye care": "1400" };
// Reels shown on the profile grid as well (their covers fit the grid), so the grid is not only still posts.
export const ON_GRID = ["Reel: Heart of gold", "Reel: It's beginning to look a lot like launch", "Reel: Working man", "Reel: Big yellow taxi", "Reel: Snowed under?", "Reel: New year, spread your wings"];
export const POSTED = ["Reel: Find us", "Reel: I'm not crying"];
// Grid posts (Steve, 29th November 2026, screenshots of Meta Business Suite): the still image posts go on the grid in the morning, and
// the Reels (grid off) stay at 7 pm, so the grid keeps moving and a day can have 1 of each. The first 5 are already scheduled in Meta
// Business Suite at these times; the rest are Claude's suggestion, in the same pattern.
export const GRID = {
  "Post 14": ["2026-11-30", "1030", true], "Post 15": ["2026-12-03", "0930", true], "Post 16": ["2026-12-07", "0922", true],
  "Post 17": ["2026-12-10", "1030", true], "Post 18": ["2026-12-14", "0905", true],
  "Post 19": ["2026-12-17", "0930"], "Post 20": ["2026-12-20", "1000"], "Post 21": ["2026-12-29", "0930"],
};
