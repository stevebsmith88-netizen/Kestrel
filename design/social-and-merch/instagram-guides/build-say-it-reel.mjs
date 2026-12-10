// "Say it out loud" Reel series (Steve, 10th December 2026, docs/marketing/reel-ideas-2026-12-10.md): a card of nonsense words that
// turn into a hiring phrase when said out loud, an 8 second countdown, then the reveal and what Kestrel does about it. Our own idea,
// not a named game's name or card look. Each episode is 1 entry in EPISODES; build one with EP=1 (the default).
// Rule (Steve, 10th December 2026): no word of the answer may appear on the card, so "Pay" is never on a pay card.
// No. 1: "Calm Pet It Tip Ay", Competitive pay. "Now say the pay range out loud. Every job on Kestrel Eye Care Jobs shows it."
// Sound: this build makes the Reel's own track (a tap as each word lands, a soft tick each second, the reveal ding, the kestrel call
// at the logo), the same in every episode so the series sounds like itself. So it is NOT in ../audio/add-kestrel-call.mjs.
// Covers (Steve, 10th December 2026): the same for every episode, only the number changes, so the series is easy to spot. COVER_ONLY=1 remakes just the cover.
// Run from the repo root: EP=1 node design/social-and-merch/instagram-guides/build-say-it-reel.mjs
// 1080 x 1920, 30 frames a second, 16.5 seconds. Needs ffmpeg. The cover is its own simple design.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"); // the copy already installed on the machine
import { spawn, execFileSync } from "node:child_process";
import { writeFileSync, unlinkSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { PERCH } from "./kestrel-bird-side.mjs";

const EPISODES = {
  1: { label: "No. 1 · Job ads", lines: [["Calm", "Pet"], ["It", "Tip"], ["Ay"]], answer: "Competitive pay",
    line1: "Now say the pay range<br>out loud.", line2: "Every job on Kestrel Eye Care Jobs shows it." },
  // Built 10th December 2026, all hiring phrases (Steve: the series should be about recruitment and fit).
  2: { label: "No. 2 · Job hunting", lines: [["Jab", "In"], ["Tur", "Vue"]], answer: "Job interview",
    line1: "Kestrel sends the time,<br>the place and a calendar link.", line2: "So you turn up ready." },
  3: { label: "No. 3 · Job ads", lines: [["Rok", "Stur"], ["Wan", "Ted"]], answer: "Rockstar wanted",
    line1: "Wanted: a real job title.", line2: "On Kestrel, the title is the role." },
  4: { label: "No. 4 · Job ads", lines: [["Egg", "Sis"], ["Ting", "Vay"], ["Can", "See"]], answer: "Existing vacancy",
    line1: "Is the job real?<br>Every post says.", line2: "Every job on Kestrel answers it." },
  5: { label: "No. 5 · Job hunting", lines: [["Cove", "Err"], ["Let", "Her"]], answer: "Cover letter",
    line1: "Kestrel helps you draft<br>one for each job.", line2: "Then you make it sound like you." },
  6: { label: "No. 6 · Job ads", lines: [["Vast", "Paste"], ["Hen", "Viral"], ["Mint"]], answer: "Fast paced environment",
    line1: "Fine. But how many<br>patients a day?", line2: "It's a fair question to ask at the interview." },
};
const N = process.env.EP ?? "1", EP = EPISODES[N];
if (!EP) throw new Error(`No episode ${N}`);
const NAME = `say-it-${N}-reel`;

const ROOT = resolve(".");
const OUT = join(ROOT, "design/social-and-merch/instagram-guides");
const AUDIO = join(ROOT, "design/social-and-merch/audio");
const font = (f) => pathToFileURL(join(ROOT, "node_modules/@fontsource", f)).href;
const brand = (f) => pathToFileURL(join(ROOT, "public/brand", f)).href;
const C = { navy: "#1B2B4B", chestnut: "#A4502C", cream: "#F7F1E6", paper: "#FBF8F2", line: "#E3D9C8", buff: "#D8B48A", slate: "#5A6672" };
const FPS = 30;
const SECONDS = 16.5;
const WORDS = EP.lines.flat();
const T = { words: 0.6, gap: 0.25, count: 1.8, reveal: 9.8, line1: 10.7, line2: 11.5, end: 13.2 };
const CARD = { x: 150, y: 760, w: 720, h: 480 }, RX = 540, RY = 1350;
export const LOGO_AT = T.end;

let wi = 0;
const front = EP.lines.map((l) => `<p class="ln">${l.map((w) => `<span class="w" id="w${wi++}">${w}</span>`).join(" ")}</p>`).join("");
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Say it out loud</title><style>
@font-face{font-family:'DM Serif Display';src:url(${font("dm-serif-display/files/dm-serif-display-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:400;src:url(${font("poppins/files/poppins-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:600;src:url(${font("poppins/files/poppins-latin-600-normal.woff2")})}
body{margin:0}p{margin:0}
#f{width:1080px;height:1920px;position:relative;overflow:hidden;background:${C.cream}}
.abs{position:absolute}
.top{left:120px;right:120px;text-align:center}
#card{left:${CARD.x}px;top:${CARD.y}px;width:${CARD.w}px;height:${CARD.h}px;box-sizing:border-box;background:${C.paper};border:8px solid ${C.chestnut};border-radius:26px;
  display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 18px 40px rgba(27,43,75,.12)}
.ln{font-family:'DM Serif Display';font-size:112px;line-height:1.08;color:${C.navy};text-align:center}
.w{display:inline-block;opacity:0}
#back{display:none;text-align:center}
#cd{left:${RX - 60}px;top:${RY - 44}px;width:120px;text-align:center;font-family:'DM Serif Display';font-size:76px;line-height:1;color:${C.chestnut}}
#end{position:absolute;inset:0;background:${C.cream};opacity:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 80px}
#cov{position:absolute;inset:0;background:${C.cream};display:none}
</style></head><body><div id="f">
<p class="abs top" id="lab" style="top:280px;font-family:Poppins;font-weight:600;font-size:26px;letter-spacing:.16em;color:${C.chestnut}">${EP.label.toUpperCase()}</p>
<p class="abs top" style="top:330px;font-family:'DM Serif Display';font-size:96px;color:${C.navy}">Say it out loud.</p>
<p class="abs top" id="s1" style="top:470px;font-family:Poppins;font-size:40px;color:${C.slate};opacity:0">Pause and say it out loud.</p>
<p class="abs top" id="s2" style="top:470px;font-family:Poppins;font-size:40px;color:${C.slate};opacity:0">Got it before the reveal?</p>
<div class="abs" id="card"><div id="fr">${front}</div>
  <div id="back"><p style="font-family:Poppins;font-weight:600;font-size:24px;letter-spacing:.16em;color:${C.slate}">SAY IT AGAIN, SLOWLY</p>
  <p style="font-family:'DM Serif Display';font-size:104px;line-height:1.05;color:${C.chestnut};margin-top:18px">${EP.answer}</p></div></div>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920">
  <g id="bird">${PERCH}</g>
  <g id="ringg"><circle cx="${RX}" cy="${RY}" r="70" fill="none" stroke="${C.line}" stroke-width="9"/>
  <circle cx="${RX}" cy="${RY}" r="70" fill="none" stroke="${C.chestnut}" stroke-width="9" stroke-linecap="round" id="ring"
    stroke-dasharray="${2 * Math.PI * 70}" transform="rotate(-90 ${RX} ${RY})"/></g>
</svg>
<p class="abs" id="cd">8</p>
<p class="abs top" id="l1" style="top:1270px;font-family:'DM Serif Display';font-size:54px;line-height:1.1;color:${C.navy};opacity:0">${EP.line1}</p>
<p class="abs top" id="l2" style="top:1418px;font-family:Poppins;font-size:31px;color:${C.slate};opacity:0">${EP.line2}</p>
<div id="end">
<img src="${brand("kestrel-lockup-full.svg")}" alt="" style="width:820px;display:block">
<p id="e1" style="font-family:'DM Serif Display';font-size:60px;color:${C.navy};margin-top:80px">Opening early 2027.</p>
<p id="e2" style="font-family:Poppins;font-weight:600;font-size:40px;line-height:1.45;color:${C.chestnut};margin-top:40px">Pre launch is open: link in bio</p>
</div>
<div id="cov">
<p class="abs top" style="top:430px;font-family:Poppins;font-weight:600;font-size:30px;letter-spacing:.16em;color:${C.chestnut}">A KESTREL GAME</p>
<p class="abs top" style="top:490px;font-family:'DM Serif Display';font-size:120px;line-height:1.02;color:${C.navy}">Say it<br>out loud.</p>
<div class="abs" style="left:290px;top:820px;width:500px;height:330px;box-sizing:border-box;background:${C.paper};border:8px solid ${C.chestnut};border-radius:26px;transform:rotate(-3deg);display:flex;align-items:center;justify-content:center">
<p style="font-family:'DM Serif Display';font-size:190px;line-height:1;color:${C.chestnut}">No.&nbsp;${N}</p></div>
</div>
</div>
<script>
const T = ${JSON.stringify(T)}, NW = ${WORDS.length}, CIRC = ${2 * Math.PI * 70}, CX = ${CARD.x}, CY = ${CARD.y}, CW = ${CARD.w};
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const out = (x) => 1 - Math.pow(1 - x, 3);
const back = (x) => { const c = 1.6; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const el = (id) => document.getElementById(id);
window.render = (t) => {
  for (let i = 0; i < NW; i++) { const v = span(t, T.words + i * T.gap, T.words + i * T.gap + 0.3); const w = el("w" + i);
    w.style.opacity = clamp(v * 3); w.style.transform = "translateY(" + (-60 * (1 - back(v))) + "px)"; }
  // The countdown, 8 to 0 between 1.8 s and 9.8 s.
  const left = Math.ceil(T.reveal - t - 1e-6);
  el("cd").textContent = String(Math.max(0, Math.min(8, left)));
  const tick = t >= T.count && t < T.reveal ? (t - T.count) % 1 : 1;
  el("cd").style.transform = "scale(" + (1 + 0.1 * Math.exp(-tick / 0.12)) + ")";
  el("ring").setAttribute("stroke-dashoffset", String(CIRC * span(t, T.count, T.reveal)));
  const gone = 1 - span(t, T.reveal, T.reveal + 0.3);
  el("cd").style.opacity = gone; el("ringg").style.opacity = gone;
  el("s1").style.opacity = span(t, T.count, T.count + 0.4) * gone;
  el("s2").style.opacity = span(t, T.reveal + 0.2, T.reveal + 0.6);
  // The card flips over on the reveal: it narrows to nothing, the back is swapped in, it opens out again.
  const fl = span(t, T.reveal, T.reveal + 0.5), sx = Math.abs(Math.cos(Math.PI * fl));
  el("card").style.transform = "scaleX(" + Math.max(0.001, sx) + ")";
  const flipped = fl >= 0.5; el("fr").style.display = flipped ? "none" : "block"; el("back").style.display = flipped ? "block" : "none";
  // The kestrel perches on the card's top right corner, bobs each second (tapping its foot), and hops as the card turns.
  const bob = t >= T.count && t < T.reveal ? 8 * Math.exp(-tick / 0.1) : 0;
  const hop = 70 * Math.sin(Math.PI * fl);
  const inb = out(span(t, 0.2, 0.9));
  el("bird").setAttribute("transform", "translate(" + (CX + CW - 120) + " " + (CY - 4 - bob - hop + 300 * (1 - inb)) + ") scale(0.92) rotate(" + (t >= T.reveal + 0.5 ? -6 : 0) + " 0 -100)");
  el("bird").style.opacity = inb;
  const show = (id, a) => { const v = out(span(t, a, a + 0.45)); el(id).style.opacity = v; el(id).style.transform = "translateY(" + 18 * (1 - v) + "px)"; };
  show("l1", T.line1); show("l2", T.line2);
  el("end").style.opacity = span(t, T.end, T.end + 0.4);
  show("e1", T.end + 0.5); show("e2", T.end + 1.1);
  if (t < T.end) { el("e1").style.opacity = 0; el("e2").style.opacity = 0; }
};
window.cover = () => { window.render(0); el("cov").style.display = "block"; };
</script></body></html>`;

const file = join(OUT, `${NAME}.html`);
writeFileSync(file, html);
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await tab.goto(pathToFileURL(file).href);
await tab.evaluate(() => document.fonts.ready);
await tab.waitForTimeout(300);
const frame = tab.locator("#f");
if (process.env.STILLS) {
  for (const t of [0.3, 1.0, 1.7, 3.0, 9.5, 10.05, 10.4, 11.0, 12.6, 15.0]) {
    await tab.evaluate((x) => window.render(x), t);
    await frame.screenshot({ path: join(process.env.STILLS, `si-${String(t).replace(".", "-")}.jpg`), type: "jpeg", quality: 80 });
  }
  await tab.evaluate(() => window.cover());
  await frame.screenshot({ path: join(process.env.STILLS, `si-z-cover.jpg`), type: "jpeg", quality: 80 });
  if (process.env.STILLS_ONLY) { await browser.close(); process.exit(0); }
}
if (process.env.COVER_ONLY) {
  await tab.evaluate(() => window.cover());
  await frame.screenshot({ path: join(OUT, `${NAME}-cover.jpg`), type: "jpeg", quality: 92 });
  await browser.close(); process.exit(0);
}
{
  await tab.goto(pathToFileURL(file).href); await tab.evaluate(() => document.fonts.ready);
}
const mp4 = join(OUT, `${NAME}.mp4`), silent = join(OUT, `${NAME}.silent.mp4`);
const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-movflags", "+faststart", silent], { stdio: ["pipe", "inherit", "inherit"] });
const done = new Promise((res, rej) => ff.on("close", (code) => (code === 0 ? res() : rej(new Error("ffmpeg " + code)))));
for (let i = 0; i < FPS * SECONDS; i++) {
  await tab.evaluate((t) => window.render(t), i / FPS);
  const jpg = await frame.screenshot({ type: "jpeg", quality: 95 });
  if (!ff.stdin.write(jpg)) await new Promise((r) => ff.stdin.once("drain", r));
}
ff.stdin.end();
await done;
await tab.evaluate(() => window.cover());
await frame.screenshot({ path: join(OUT, `${NAME}-cover.jpg`), type: "jpeg", quality: 92 });
await browser.close();

// The sound track, the same in every episode: a tap as each word lands, a soft tick each second, the reveal ding, the call.
const SR = 44100;
const pcm = (f) => { const b = execFileSync("ffmpeg", ["-loglevel", "error", "-i", f, "-f", "s16le", "-ac", "1", "-ar", String(SR), "-"], { maxBuffer: 1 << 26 }); const a = new Float32Array(b.length / 2); for (let i = 0; i < a.length; i++) a[i] = b.readInt16LE(i * 2) / 32768; return a; };
const tick = pcm(join(AUDIO, "wheel-tick.wav")), ding = pcm(join(AUDIO, "wheel-ding.wav")), call = pcm(join(AUDIO, "kestrel-call.wav"));
const track = new Float32Array(Math.round(SR * SECONDS));
const add = (src, at, g = 1) => { const s = Math.round(at * SR); for (let i = 0; i < src.length && s + i < track.length; i++) track[s + i] += g * src[i]; };
WORDS.forEach((_, i) => add(tick, T.words + i * T.gap + 0.2, 0.35));
for (let k = 0; k < 8; k++) add(tick, T.count + k, 0.5);
add(ding, T.reveal + 0.25);
add(call, T.end);
const wavBuf = Buffer.alloc(44 + track.length * 2);
wavBuf.write("RIFF", 0); wavBuf.writeUInt32LE(36 + track.length * 2, 4); wavBuf.write("WAVE", 8); wavBuf.write("fmt ", 12); wavBuf.writeUInt32LE(16, 16);
wavBuf.writeUInt16LE(1, 20); wavBuf.writeUInt16LE(1, 22); wavBuf.writeUInt32LE(SR, 24); wavBuf.writeUInt32LE(SR * 2, 28); wavBuf.writeUInt16LE(2, 32); wavBuf.writeUInt16LE(16, 34);
wavBuf.write("data", 36); wavBuf.writeUInt32LE(track.length * 2, 40);
for (let i = 0; i < track.length; i++) wavBuf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, track[i])) * 32767), 44 + i * 2);
const wavFile = join(OUT, `${NAME}.track.wav`); writeFileSync(wavFile, wavBuf);
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", silent, "-i", wavFile, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "128k", "-ac", "2", "-shortest", "-movflags", "+faststart", mp4]);
unlinkSync(silent); unlinkSync(wavFile);
console.log(`Built ${mp4} (reveal at ${T.reveal} s, logo at ${T.end} s)`);
