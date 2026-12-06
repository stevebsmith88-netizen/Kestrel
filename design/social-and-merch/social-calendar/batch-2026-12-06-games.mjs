// Added on 6th December 2026 (Steve: "1 every day throughout December", "don't heavy load January" so there is room for the countdown,
// "save something for afterwards"): the 8 game Reels and the 200 followers Reel go in, and some Reels move (GAME_MOVES, applied last).
// 1 Reel a day from 7th to 31st December with Christmas Day off, a lighter January to 12th January, then the countdown; the 3 Reels
// that suit clinics who can already post wait until after launch.
const R = "design/social-and-merch/instagram-guides/";
const cover = (f) => `${R}${f}.mp4 · cover ${R}${f}-cover.jpg (Edit cover, Add from camera roll)`;
const CALL = "Keep the Reel's original audio on: the kestrel call plays as the logo comes in. Balance it against the song in Instagram's audio settings if needed.";
const reel = (date, title, f, caption, alt, notes, extra = {}) => ({ date, fixed: true, platform: "Instagram", title: `Reel: ${title}`, type: "Reel. Show in profile grid: OFF", file: cover(f), loc: "Canada", caption, alt, notes, batch: "games", ...extra });
const AFTER = " (after launch, date to confirm)";
export const GAMES = [
  reel("2026-12-08", "200 followers (eye chart)", "200-chart-reel", `Can you read the top line? 👓

200 of you. Thank you for following Kestrel Eye Care Jobs while we get ready to open.

Every optometrist, optician and assistant knows this moment: better 1… or 2? We're going with 2, and with you.

The bottom line: launch is weeks away. Pre launch is open now, so link in bio to set up your account before the first jobs go live.

Tag someone in eye care who'd ace this chart 👇

#EyeCareJobs #EyeCareCanada #Optometry #Opticians #OptometricAssistant`,
    "An animation seen through a phoropter lens at an eye chart. It starts blurry, and with each click of the dial the chart gets sharper: the big E on the top line becomes 200, then the lines read THANK YOU FOR FOLLOWING KESTREL. The lenses flip, \"Better 1… or 2?\", and lens 2 snaps clear on 2. The view pulls back to show the phoropter and a stylized kestrel in a white lab coat, pointing a light at the bottom line, \"Pre launch is open\". Ends with the Kestrel Eye Care Jobs logo and Thank you for 200.",
    ["MOVE THIS to the day you reach 200 followers, and post it at 12 pm beside that day's evening Reel.", "Music: I Can See Clearly Now (Johnny Nash), starting where your recording starts.", CALL],
    { time: "1200", floating: true, type: "Reel. Show in profile grid: ON (the cover is made for the grid)" }),
  reel("2026-12-10", "Job ad slots (slot machine)", "slots-reel", `If I had a million dollars... I'd still want to know what a job pays. 🎰

"Competitive." "DOE." 2 spins, no pay. On Kestrel Eye Care Jobs, every job shows its pay, so you know what you'd make before you apply.

The jackpot here: optometric assistants in Saskatchewan earn a median of $24.00 an hour (Job Bank).

Pre launch is open. Link in bio. 🇨🇦

#EyeCareJobs #OptometricAssistant #EyeCareCanada #Optometry #CanadaJobs`,
    "A slot machine with Role, Province and Pay reels. 2 spins land on job ads with no pay listed. The third lands on optometric assistant, Saskatchewan, $24.00 an hour, and pays out a jackpot.",
    ["Music: If I Had $1,000,000 (Barenaked Ladies), starting where your recording starts.", CALL]),
  reel("2026-12-13", "Job hunt bingo", "bingo-reel", `Job hunt bingo 🎯 How many have you had?

No pay listed. "Competitive salary." Applied, then silence. 5 years for an entry level role. A working interview you weren't paid for.

Comment your score below 👇 (No judgement. We've all been there.)

Now try Kestrel bingo: on Kestrel Eye Care Jobs, every job shows its pay, says whether it's an existing vacancy, and you can track every application in 1 place.

Pre launch is open: link in bio.

#EyeCareJobs #EyeCareCanada #Opticians #OptometricAssistant #Optometry`,
    "A job hunt bingo card. Stamps land on squares like no pay listed, interview then nothing, unpaid working interview, applied then silence and Canadian experience, until a row reads BINGO, unfortunately. The card flips to Kestrel bingo: pay on every job, existing vacancy answered, track every application. Ends with the Kestrel Eye Care Jobs logo.",
    ["Music: 1234 (Feist), starting where your clip starts.", CALL]),
  reel("2026-12-20", "Job hunt claw machine", "claw-reel", `Some job ads just won't hold on. 🕹️

"Competitive pay." "DOE." Grab them and there's nothing to grip. On Kestrel Eye Care Jobs, every job shows its pay, so you have a number to hold on to before you apply.

The prize here: practice managers in Newfoundland and Labrador earn a median of $40.00 an hour (Job Bank).

Pre launch is open. Link in bio. 🇨🇦

#EyeCareJobs #PracticeManager #EyeCareCanada #Optometry #CanadaJobs`,
    "A claw machine full of job ads. 2 vague ads, \"Competitive pay\" and \"DOE\", slip from the claw. The Kestrel card is held and drops into the prize chute: practice manager, Newfoundland and Labrador, $40.00 an hour. The kestrel flies off with it.",
    ["Music: Hold On (Justin Bieber), starting where your recording starts.", CALL]),
  reel("2026-12-26", "Spin the wheel (optician, Nova Scotia)", "wheel-reel", `If you could read a job ad's mind... 🎡

You shouldn't have to. On Kestrel Eye Care Jobs, every job shows its pay.

Today's spin: Optician. You'd help patients choose frames, fit and adjust glasses and contact lenses, and explain their lens options. In Nova Scotia, opticians earn a median of $30.00 an hour (Job Bank).

Pre launch is open. Link in bio. 🇨🇦

#EyeCareJobs #Optician #EyeCareCanada #Optometry #NovaScotia`,
    "A prize wheel of eye care roles, with the kestrel standing on the pointer. The wheel spins and lands on Optician, and a card shows what an optician does and the typical pay in Nova Scotia, $30.00 an hour.",
    ["Music: If You Could Read My Mind (Gordon Lightfoot), starting where your recording starts.", "Keep the Reel's original audio on: the wheel ticks, the ding as it lands and the kestrel call are in the Reel's own sound."]),
  reel("2026-12-27", "Scratch to reveal the pay", "scratch-reel", `Scratch to reveal the pay? 🪙

"Competitive salary." Try again.
"Pay: DOE." Try again.
"Depends on the candidate." No win.

On Kestrel Eye Care Jobs, every job shows its pay, printed right on the job. No scratching required.

What's the vaguest pay line you've ever seen? 👇

Pre launch is open: link in bio.

#EyeCareJobs #EyeCareCanada #OptometricAssistant #Opticians #OntarioJobs`,
    "A Rockstar wanted scratch ticket. A coin scratches 3 panels: Competitive salary, Pay: DOE, Depends on the candidate, then a No win stamp. The ticket flips to a Kestrel job card: Example, patient care coordinator, full time, Ontario, $20 to $24 an hour, existing vacancy yes. Ends with the Kestrel Eye Care Jobs logo.",
    ["Music: Treat You Better (Shawn Mendes), starting where your recording starts.", CALL]),
  reel("2027-01-05", "Job ad whack-a-mole (for clinics)", "whack-reel", `Had a bad day reading job ads? 🔨

"Rockstar." "Fast paced." "Wear many hats." "DOE." Candidates have seen them all. What they look for first is the pay.

Kestrel Eye Care Jobs asks every post for its pay range, so your ad says what candidates want to know, and you can skip the clichés.

Clinics: pre launch is open. Link in bio. 🇨🇦

#Optometry #EyeCareJobs #OptometryPractice #EyeCareCanada #OpticalIndustry`,
    "A whack-a-mole game where the kestrel dives on signs with job ad clichés such as \"Rockstar wanted\" and \"DOE\". Then a sign rises with an example patient care coordinator job at $21 to $24 an hour, 4 days a week, and the kestrel leaves it standing.",
    ["Music: Bad Day (Daniel Powter), starting where your recording starts.", CALL]),
  reel("2027-01-31", "Job ad cornhole (for clinics)" + AFTER, "cornhole-reel", `Job ad cornhole 🎯

"Rockstar wanted." Miss.
"We're like a family." Miss.
"Must be flexible." Miss.

Every job on Kestrel Eye Care Jobs has to show its pay, say whether it's an existing vacancy, and say whether AI screens the applicants. 3 for 3, every time.

What's the worst line you've seen in a job ad? 👇

Post your first job: link in bio.

#EyeCareJobs #EyeCareCanada #OptometryPractice #Opticians #Optometry`,
    "A cornhole game in a clinic break room. Bags labelled Rockstar wanted, We're like a family and Must be flexible miss the board. 3 bags labelled Pay shown, Existing vacancy: Yes and AI screening: No go straight in: 3 for 3. Ends with the Kestrel Eye Care Jobs logo.",
    ["After launch: post it in the first week clinics can post. Check every claim is true today.", "Music: Takin' Care of Business (Bachman-Turner Overdrive), starting where your recording starts.", CALL]),
  reel("2027-02-03", "Where will you land? Episode 1 (peg drop)" + AFTER, "drop-reel", `Where will you land in eye care? 👁️

Episode 1: Optician, British Columbia. Typical pay: $29.00 an hour (Job Bank median).

Wherever you land, on Kestrel Eye Care Jobs every job shows its pay, so you'll always know before you apply.

Which role should we drop next? Tell us below 👇

Find your next role: link in bio.

#EyeCareJobs #EyeCareCanada #Opticians #BCJobs #Optometry`,
    "A peg drop board. A stylized kestrel flies in and drops a chip, which bounces down the pegs into the Optician slot. A card reads: You landed on Optician. Typical pay in British Columbia: $29.00 an hour. Ends with the Kestrel Eye Care Jobs logo.",
    ["After launch: the first of a series, later episodes landing on real live jobs.", "Before posting: send the Blinding Lights intro recording so the drop can be retimed to it.", "Music: Blinding Lights (The Weeknd), the intro.", CALL]),
];
// Moves for Reels already in the calendar (title starts with the key).
export const GAME_MOVES = {
  "Reel: Pre testing": "2026-12-29",
  "Reel: Guess the pay, front desk": "2026-12-30",
  "Reel: Guess the pay, optician, Ontario": "2027-01-03",
  "Reel: Guess the pay, practice manager": "2027-01-08",
  "Reel: Guess the pay, optician, Nova Scotia": "2027-01-10",
  "Reel: Your job ad and the law": "2027-01-28",
};
// Marked as waiting for launch (title gains AFTER).
export const AFTER_LAUNCH = ["Reel: Your job ad and the law"];
export const AFTER_TEXT = AFTER;
