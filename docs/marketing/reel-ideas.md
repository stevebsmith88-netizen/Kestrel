# Reel ideas bank

Started 29th November 2026 (Steve: "this whole thing will go on the repo for reel ideas, let's create something that we can reference back to, as I'll likely have other ideas that just need to be spit balled at some point").

One place for every Instagram Reel and Story idea: what is built, what is parked and why, and how we build them. Add new ideas to **Spitballing** at the bottom, in a line or two. When one is built, move it up to **Built**. Anyone (Steve, a future chat, a virtual assistant) should be able to pick an idea from here and know what to do.

The files live in `design/social-and-merch/instagram-guides/` (each Reel has a `build-<name>.mjs` script, the `.mp4` and a `-cover.jpg`). The posting calendar is `docs/marketing/kestrel-social-calendar.ics`, built by `design/social-and-merch/social-calendar/build-ics.mjs`.

## How we build a Reel

1. **Steve spitballs the idea.** Claude gives a short rundown and suggestions before building anything.
2. **Music, if it is song led.** Steve picks the track in Instagram's own music picker (so it is licensed for Instagram), screen records the section he wants, and sends the recording with a rough list of when each line starts. Claude measures the beat from the recording and times every change to it. The song is added by Steve in Instagram when posting; it is never put into the video file.
3. **Words on screen are Kestrel's own**, timed to the music. We do not rewrite song lyrics onto the screen.
4. **Claude renders stills first**, checks them, then renders the Reel, a designed cover, and a private preview with the recorded sound for Steve to check (the preview is never posted or committed).
5. **The kestrel call goes in at the logo.** After rendering, run `node audio/add-kestrel-call.mjs <name>` from `design/social-and-merch` (add the Reel and its logo time to the table in that script first). The call is the Reel's own sound, credited in `design/social-and-merch/audio/CREDITS.md`.
6. **Steve checks it on his phone**, asks for changes, and posts. The caption, alt text and music note go in the calendar event.

## Rules for every Reel

- **Instagram safe area** (Steve, 29th November 2026): nothing that matters in the top 250 pixels, the bottom 440 (caption and buttons) or the right 180 (like, comment, share). A branch or a shape can come in from an edge, but anything people need to see stays inside. Claude checks stills against this outline.
- **Side crop on tall phones** (Steve, 6th December 2026: Reels lose a little at the edges once uploaded): the files are exactly 1080 by 1920 (9:16), but phones taller than 9:16 (most iPhones) show a Reel filled to the screen height, which trims roughly 50 pixels off each side. So keep words and anything that matters at least 120 pixels from the left edge (and 180 from the right, for the buttons).
- **Covers are designed**, not a frame from the video, and kept simple (Steve: busy covers do not work). Keep them inside the 4:5 grid crop.
- **Every claim must be true of Kestrel today** (check `CLAUDE.md`). Example job cards are marked "Example". No real clinic or person is named without a written yes.
- **Vary the setting** (Steve, 30th November 2026): the branch is overused. Use Steve's skyline artwork (`public/skyline.png`, as is), a landmark drawn in brand tones (Queen's Park for Rush, `queens-park.mjs`), the tree, the heart, or a new perch.
- **The logo is never redrawn.** The kestrel illustration (`kestrel-bird-side.mjs`) and its Christmas pieces (`kestrel-christmas.mjs`: hat, visible beak, tree, branch) are our own drawings and can be dressed up.
- **On navy backgrounds use the visible beak** (`BEAK` in `kestrel-christmas.mjs`), because the original navy beak disappears.
- **Captions** use the full name Kestrel Eye Care Jobs at least once, and follow `docs/marketing/brand-voice.md`.
- **5 hashtags at most** per post (Instagram's limit), and every one about eye care, optical or Canada (Steve, 30th November 2026): no song, artist or general job tags. The calendar builder swaps any stray tag for an eye care one (`TAG_SWAP` in `build-ics.mjs`).
- **Pay wording** is "typical" or "median", never "average". Check figures against the current Job Bank data before using them.
- **Wording that could sting a partner** (an association, a regulator, clinics) stays factual, never a complaint (for example the licence fee cover, 27th November 2026).
- **When to post** (Steve, 30th November 2026): weekday Reels at 8 pm Toronto (5 pm in BC), weekend Reels at 12 pm, a province's own Reel at 7 pm in that province, holidays in the late morning. Still image grid posts go in the morning (9:30 am), Stories at 12 pm. 1 Reel a day.
- **The grid**: the strongest Reels are shown on the profile grid too (their covers are made for it), so the grid is not only still posts.
- **No Reels on LinkedIn or Reddit** (Steve, 30th November 2026): those channels point people to the blog posts.
- **Launch** is between 18th January and 2nd February 2027 (Steve, 30th November 2026): never say "this month" before the date is fixed.

## Built

| Reel | Song or sound | For | Status |
| --- | --- | --- | --- |
| Hover eye (pinned) | | Everyone | Posted, pinned |
| Cut the noise (candidates, clinics) | | Both | Posted |
| Auto apply | | Clinics | Posted |
| Find the right fit (trial lens) | | Candidates | Posted |
| Find us | | Everyone | Posted |
| 3 questions to ask in an optician interview | | Candidates | In the calendar |
| Guess the pay (4 episodes) | | Candidates | In the calendar |
| Job ad makeover, phrases translated, hiring rewritten, the law | | Clinics | In the calendar |
| Myth or fact, 4 ways into eye care, pre testing explained, new ODs, follow the feather | | Candidates | In the calendar |
| Quest (GTA 6 weekend) | | Candidates | Posted |
| Which comes first? (twin kestrels) | | Both | Posted |
| Nearly 100 followers, 100 followers thank you | | Everyone | Both posted |
| Licence fees, hours of work by province | Cornfield Chase | Opticians | 28th December |
| I'm not crying (Things heard, winter edition) | Sad violin or winter strings | Everyone | Posted 28th November |
| Your job / Our job | Warm piano | Everyone | 22nd December |
| pov: personal number template | The template's own | Clinics | Posted 28th November |
| The 12 days of Christmas (10 reasons) | The Twelve Days of Christmas | Everyone | 11th December |
| It's the most wonderful time (sign up) | It's the Most Wonderful Time of the Year | Both | 16th December |
| Last Christmas (for candidates) | Last Christmas | Candidates | 19th December |
| All I want for Christmas is a job in eye care | All I Want for Christmas Is You | Everyone | 23rd December |
| New year, new job in eye care | Auld Lang Syne (Whistle Snap) | Everyone | 31st December |
| Complicated (job hunting untangled) | Complicated, Avril Lavigne | Candidates | Posted 29th November |
| Started from the bottom (career ladder) | Started From the Bottom (Edited Version), Drake | Candidates | 21st December |
| Ironic (hiring ironies) | Ironic, Alanis Morissette | Clinics | 2nd December |
| It's beginning to look a lot like launch | It's Beginning to Look a Lot Like Christmas, Michael Bublé | Everyone | 8th December |
| That don't impress me much | Shania Twain | Candidates | Parked (see below) |
| Countdown Stories (7 days, 3 days, tomorrow), Takes flight | | Everyone | Held until the launch date is confirmed |

Stories built: 6 Story polls, Small Business Saturday (3), Maple Monday (2).

## Waiting on Steve (30th November 2026)

- The launch date (between 18th January and 2nd February 2027) for Takes flight, the countdown Stories and the launch photo.
- The January recordings: Call Me Maybe, The Hockey Song, Life Is a Highway, If I Had $1,000,000, Summer of '69 (on hold at Steve's request).

## 200 followers (Steve, 6th December 2026)

Eye chart Reel (`build-200-chart-reel.mjs`), seen through a phoropter (6th December 2026: the viewer is the patient; it pulls back at the end to the kestrel optometrist in a white coat): the big E on the top line flips to 200, the chart spells THANK YOU FOR FOLLOWING KESTREL, a phoropter asks "Better 1... or 2?", and the bottom line reads "Pre launch is open". Timed to Steve's recording of I Can See Clearly Now (Johnny Nash, 122.5 beats a minute); post the day the account passes 200. Never make 20/200 vision itself the joke.

## Game Reels (Steve, 6th December 2026: "I've got time to create today")

One at a time, each storyboarded properly before building. Order agreed: bingo first, then the peg drop, then cornhole, then the rest.

| Game | The idea | For |
| --- | --- | --- |
| Job hunt bingo | Built 6th December 2026 (`build-bingo-reel.mjs`), timed to 1234 (Feist). | Candidates |
| Peg drop board | Built 6th December 2026 (`build-drop-reel.mjs`, episode 1: Optician, British Columbia, Job Bank median $29.00 an hour). The kestrel flies in and drops the chip from its beak. Song: Blinding Lights, intro, 171 beats a minute (retime the start to Steve's recording). A series: later episodes land on other roles. | Candidates |
| Cornhole | Built 6th December 2026 (`build-cornhole-reel.mjs`): in a clinic break room with a frame display wall, "Rockstar wanted", "We're like a family" and "Must be flexible" miss; pay shown, existing vacancy and AI screening go in, 3 for 3. Song: Takin' Care of Business (BTO), chorus, Steve's recording, 129.6 beats a minute; the hits land on "business". | Both |
| Scratch card | Storyboarded 6th December 2026: a "Rockstar wanted" ticket; the kestrel scratches 3 panels with a coin ("Competitive salary", "Pay: DOE", "Depends on the candidate", No win), then it flips to a Kestrel job card (Example, front desk or patient care, pay shown, existing vacancy Yes) on "I know I can treat you better". Song: Treat You Better (Shawn Mendes); not Rockstar, since Photograph is already Nickelback. Built 6th December 2026 (`build-scratch-reel.mjs`), timed to Steve's recording, 83 beats a minute. | Candidates |
| Slot machine | Storyboarded 6th December 2026: ROLE, PROVINCE and PAY reels; 2 losing spins (Optician, Ontario, "Competitive"; Assistant, Manitoba, "DOE"), then the jackpot: Optometric assistant, Saskatchewan, $24.00 an hour, Job Bank median. "You might not make a million. But you'll know what you'll make." Song: If I Had $1,000,000 (Barenaked Ladies), the opening. **Built 6th December 2026** (`build-slots-reel.mjs`, 26 seconds, 159.3 beats a minute, lever pulls at 1.48, 7.51 and 13.53 s, logo and kestrel call at 21.44 s). Line timings were estimated from the audio. | Both |
| Claw machine | Storyboarded 6th December 2026: the kestrel perches on the joystick; "Competitive pay!" and "DOE" under "Rockstar wanted" slip from the claw ("No number to hold on to"); "Now try a Kestrel job", then the claw holds the glowing card (Example: Practice manager, Newfoundland and Labrador, $40.00 an hour, Job Bank median), it drops down the chute, and the kestrel flies off with it. "Pay you can hold on to." Cover: "Can you grab the pay?", centred. Song: Hold On (Justin Bieber, Canadian), the win on "hold on" in the chorus (Shawn Mendes already used for the scratch card). **Built 6th December 2026** (`build-claw-reel.mjs`, 24.5 seconds, 143.6 beats a minute; the claw freezes at the top in the song's stop at 14.0 s and lets go on the drop at 14.8 s; logo and kestrel call at 20.67 s). | Candidates |
| Whack-a-mole | Storyboarded 6th December 2026: the kestrel hovers over the board (no perch; kestrels hunt voles by hovering, then dropping) and dives on clichés: "Rockstar wanted", "Fast paced environment", "Competitive pay", then 2 at a time "Wear many hats", "DOE", "We're like a family"; the counter CLICHÉS WHACKED runs to 6. On "turn it around" a lit sign rises and the kestrel holds off: Example, Patient care coordinator, $21 to $24 an hour, 4 days a week, no evenings; counter flips to PAY SHOWN. "Now that's a job ad." "Say the pay. Skip the clichés." "Kestrel Eye Care Jobs asks every post for its pay range." End: "Clinics: pre launch is open, link in bio". Cover: "Job ad whack-a-mole", 1 "Rockstar wanted" sign, the kestrel diving, centred. Song: Bad Day (Daniel Powter, Canadian), the first chorus, whacks on "taking one down", the good ad on "turn it around". Tags: #Optometry #EyeCareJobs #OptometryPractice #EyeCareCanada #OpticalIndustry. **Built 6th December 2026** (`build-whack-reel.mjs`, 25.5 seconds): 6 whacks up to "taking one down" (about 3 s), the good ad on "turn it around" (about 6.5 s), a sneaky "Competitive pay" whacked on "coming back down" (19.3 s), logo and kestrel call at 21.0 s. Times from Steve's transcript, approximate. | Clinics |
| Spin the wheel | Storyboarded 6th December 2026: 8 segments (Optician, Optometrist, Optometric assistant, Optometric technician, Patient care, Practice manager, Front desk, Supplier sales rep); the kestrel stands on the pointer (new perch) and pushes the wheel with a wing; it settles on Optician on "If you could read my mind": "Can't read a job ad's mind?"; the card: Optician, Nova Scotia, what you'd do (help patients choose frames, fit and adjust glasses and contact lenses, explain lens options), typical pay $30.00 an hour, Job Bank median. "You shouldn't have to." "Every job on Kestrel Eye Care Jobs shows its pay." Cover: "Spin for your next role?", centred. Song: If You Could Read My Mind (Gordon Lightfoot, Canadian). Sound: Kestrel's own wheel ticks and ding (`audio/make-wheel-sounds.mjs`), one tick per peg, under Steve's music. Tags: #EyeCareJobs #Optician #EyeCareCanada #Optometry #NovaScotia. **Built 6th December 2026** (`build-wheel-reel.mjs`, 25.5 seconds): the wheel spins from 1.3 s and settles on Optician at 9.9 s ("If you could read my mind"), the card opens at 13 s ("What a tale my thoughts could tell"), logo and kestrel call at 20.6 s. The build makes its own sound track (ticks, ding, call), so it is not in the add-kestrel-call table. | Candidates |

Generic games only: no recreation of a named game's look, name or characters.

## Next up

**Canadian classics series** (Steve, 29th November 2026): Canadian artists, instantly recognisable, a reason for people to come back.

Bublé and Ironic are built (29th November 2026). Steve (29th November 2026): build heavy before launch, "strike with what we're building right now", and move posts that work any time of year to make room. Open slots: 24th December, 1st January and 8th January, plus any December static post Steve agrees to swap for a Reel.

### Green lit by Steve, 30th November 2026

Launch is mid to late January 2027. Each Reel goes into the calendar only once it is built and approved. Steve records the section shown from Instagram's music picker and sends it with rough line times.

| Night | Song | Record | Our angle | For |
| --- | --- | --- | --- | --- |
| 5th December | Heart of Gold (Neil Young), built 30th November | "I want to live, I want to give…" to "heart of gold" | Searching for a clinic (or a team member) with a heart of gold | Both |
| 9th December | Photograph (Nickelback), built 30th November | "Look at this photograph…" | "Look at this job ad": the ads we have all seen, then a Kestrel ad with the pay | Both |
| 12th December | Working Man (Rush), built 30th November | "I get up at 7, yeah, and I go to work at 9" | Know the hours and the pay before you apply | Candidates |
| 15th December | Big Yellow Taxi (Joni Mitchell), built 30th November; the kestrel drives the taxi and brings a new hire | "Don't it always seem to go…" | You don't know what you've got till they've gone: keeping good staff | Clinics |
| 18th December | My Heart Will Go On (Celine Dion), built 30th November; the kestrel spreads its wings at the bow of a ship | The key change chorus | Eye care jobs coast to coast, wonderfully over the top | Everyone |
| 24th December | Snowman (Sia), built 30th November | "I want you to know…" | Snowed under with resumes; the kestrel becomes a snowman and shakes it off; a holiday thank you, however you celebrate (Steve chose an inclusive song over Mistletoe and Snowbird) | Everyone |
| 1st January | I'm Like a Bird (Nelly Furtado), built 30th November; dawn over the skyline, the kestrel hovers then lands on the CN Tower | The chorus | The kestrel brand Reel for the new year | Everyone |
| 5th January, a couple of hours before the World Juniors final (check the time) | The Hockey Song (Stompin' Tom Connors) | "Oh, the good old hockey game" | World Juniors weekend; the best team in eye care | Everyone |
| 3rd January | Call Me Maybe (Carly Rae Jepsen) | "Hey, I just met you…" | "Here's my number": the pay, up front | Candidates |
| 6th January | Life Is a Highway (Tom Cochrane) | The chorus | Supplier and rep roles, beside the LinkedIn post on them | Candidates |
| 8th January | If I Had $1,000,000 (Barenaked Ladies) | The first chorus | Pay, playfully, ahead of launch | Everyone |
| Mid January | Summer of '69 (Bryan Adams) | "Those were the best days of my life" | Your first job in eye care, as launch nears | Candidates |

2nd December is Ironic (still in Steve's drafts). Example job cards mix the roles across Reels (Steve, 30th November 2026), never always optician. End screens are centred on the page. Heart of Gold is Neil Young (Canadian), not Neil Diamond.

## Parked, and why

- **Summer of '69** (Bryan Adams): green lit for mid January on 30th November 2026 (see above); still good again in June, around graduations.
- **That don't impress me much** (Shania Twain): built (`build-impress-reel.mjs`), but the song only sings its title line twice in the section, so stamping 4 ads did not match what people hear. A version matched line by line was proposed. **Parked** by Steve on 29th November 2026; on 30th November he said the vibe did not flow, so it is one for next year.
- **Founder Reel**: script in `docs/marketing/founder-reel-script.md`. Waits until after Steve's disclosure conversation.
- **Launch posts**: Takes flight and the countdown Stories wait for a confirmed launch date.

## Spitballing

Ideas not yet chosen. Add yours here: a line on the idea, who it is for, and any song.

**Canadian artists**
- Call Me Maybe (Carly Rae Jepsen): the "number" becomes the pay up front; a sign up hook.
- If I Had $1,000,000 (Barenaked Ladies): a playful pay message.
- Blinding Lights (The Weeknd): the eye care pun, night driving glare, see your optometrist.
- My Heart Will Go On (Celine Dion): jobs coast to coast, wonderfully over the top.
- Treat You Better (Shawn Mendes): for clinics, keeping good people (pay shown, training, a path up).
- Sorry (Justin Bieber): for clinics, a gentle nudge about candidates who never heard back.
- Photograph (Nickelback): the "look at this job ad" meme; funny, but only for people who know it.

**Other**
- The empty optician chair: what it costs a clinic (from the blog post, `empty-optician-chair-cost`), maybe with the squares chart style.
- More kestrel facts (the bird behind the name).
- A Reddit answer Reel: a real question from r/EyeCareJobsCanada, answered in 15 seconds (needs a real question).
- "We did it" Story when the account passes 100 followers.
- Blog posts as short Reels: optometrist pay, becoming an optometrist, who works in eye care (each after its blog post is out).
- Jingle Bell Rock: the bird bopping as job cards drop on the beat (a spare for December).
