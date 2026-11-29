// Added on 29th November 2026 (Steve: "strike with what we're building right now", "keep encouraging people to sign up"): the Canadian
// classics and other song Reels go into December, and the posts that work any time of year move into the open evenings in early
// January (CLASSIC_MOVES, applied after the daily spacing). 1 Reel or post a day still holds.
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

#EyeCareJobs #Optometry #Optician #OptometricAssistant #EyeCareCanada #HiringInEyeCare #OptometryCanada #PayTransparency`,
    "An animated Kestrel Eye Care Jobs Reel. A kestrel sits on a branch while cards list 5 hiring ironies, each stamped \"Ironic.\": a job ad that isn't clear, 5 years' experience for an entry level role, the best candidate finding the job by accident, 200 resumes to find 1 local person, and leaving the pay off the ad. It ends on \"Every job on Kestrel shows its pay.\" and the Kestrel logo.",
    ["Music: Ironic (Alanis Morissette). Drag the start to \"a little too ironic\", about 6 seconds before the chorus kicks in.", CALL, "For clinics: also share it on LinkedIn."]),
  reel("2026-12-08", "It's beginning to look a lot like launch", "buble-reel", `It's beginning to look a lot like launch 🎄

While the tree goes up, we're putting the finishing touches on Kestrel Eye Care Jobs, the Canada-wide eye care job board opening early 2027.

Here's what's going on the tree:
• Pay on every job
• Job alerts for roles that fit you
• Save jobs and follow the clinics you'd love to work for
• Free to post during the launch

Optometrists, opticians, assistants, technicians, practice managers and patient care teams, plus the clinics and suppliers who hire them: pre launch is open now. Link in bio.

Happy holidays from the Kestrel team.

#EyeCareJobs #Optometry #Optician #OptometricAssistant #EyeCareCanada #CanadianClassics #MichaelBuble #ChristmasInCanada`,
    "An animated Kestrel Eye Care Jobs Reel on a snowy navy night. A kestrel in a Christmas hat sits on top of a bare tree under the words \"It's beginning to look a lot like… launch.\" 4 features appear one by one: pay on every job, job alerts for roles that fit, save jobs and follow clinics, and free to post at launch. Baubles pop onto the tree with each one. The garland lights up for \"Pre launch is open\", and it ends on the Kestrel logo with \"Happy holidays from the Kestrel team\".",
    ["Music: It's Beginning to Look a Lot Like Christmas (Michael Bublé), starting where your screen recording starts.", CALL]),
  reel("2026-12-15", "Complicated (job hunting, uncomplicated)", "complicated-reel", `Why does job hunting have to be so complicated? 🎵

Vague pay, endless portals, "confidential" clinics, and nobody gets back to you. On Kestrel Eye Care Jobs, you pick your role and province, get alerts for jobs that fit, and see the pay on every job. Every post says if it's an existing vacancy, too.

Job hunting, uncomplicated. Pre launch is open: link in bio.

#Complicated #AvrilLavigne #CanadianClassics #EyeCareJobs #Optometry #Opticians #CanadaJobs`,
    "A short animation on cream. Text reads: Job hunting in eye care. Snippets of job ads pile up, tangled together by messy lines: Salary: competitive, Apply on our portal, Create another account, Upload your resume (again), Pay: DOE, We'll be in touch. A large card reads: Confidential clinic, somewhere in Ontario. A stylized kestrel on a branch droops in frustration, then swoops through and clears the tangle. Text reads: On Kestrel: Pick your role and province. Alerts for jobs that fit. The pay on every job. Apply for the roles that fit you. Track every application in 1 place. Then: Promise me it's a real job? Every job on Kestrel says if it's an existing vacancy. Ends with the Kestrel Eye Care Jobs logo, Job hunting, uncomplicated, and Pre launch is open: link in bio.",
    ["Music: Complicated (Avril Lavigne), with the same start point as your screen recording.", CALL]),
  reel("2026-12-21", "Started from the bottom (career ladder)", "bottom-reel", `Started at the front desk? Plenty of eye care careers do.

Front desk, optometric assistant, optician, practice manager: people climb this ladder every day. On Kestrel Eye Care Jobs, set alerts for the role you want next, and see the pay on every job.

Pre launch is open: link in bio.

#StartedFromTheBottom #Drake #CanadianClassics #EyeCareCareers #OptometricAssistant #Opticians #EyeCareJobs`,
    "A short animation on cream. Text reads: Started at the front desk? A stylized kestrel climbs a ladder 1 rung at a time: Front desk, Optometric assistant, Optician, Practice manager, and celebrates at the top. Text reads: Wherever you start, Kestrel shows you the next step. Alerts for the role you want next. Every job shows its pay. Ends with the Kestrel Eye Care Jobs logo, Your next step in eye care, and Pre launch is open: link in bio.",
    ["Music: Started From the Bottom (Edited Version), Drake. Keep the start where Instagram puts it.", CALL]),
];
export const CLASSIC_MOVES = { "Post 14": "2027-01-03", "Reel: 4 ways into eye care": "2027-01-02", "Post 18": "2027-01-05", "Post 21": "2027-01-06" };
