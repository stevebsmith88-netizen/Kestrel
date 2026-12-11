// "Higher or lower" Reel series (Steve, 10th December 2026, docs/marketing/reel-ideas-2026-12-10.md): a pay card is shown, the next
// province's card is face down, and viewers guess higher or lower before it flips. 3 rounds, chained, so each answer becomes the next
// card to beat. Pay is Job Bank's median (lib/pay-benchmark-data.ts, the 2026 file, survey 2024 to 2025), Quebec left out.
// Optometrists are left out of the series: Job Bank's yearly optometrist figures do not hold together by province.
// No. 4, practice managers (closest group), No. 2, optometric assistants (closest group) and No. 3, patient care (receptionists), 11th December 2026.
// No. 1, opticians: Ontario $29.00, then Saskatchewan $30.00 (higher), New Brunswick $27.63 (lower), Newfoundland and Labrador
// $30.03 (higher, the top of the list).
// Sound: this build makes the Reel's own track (a tick each second of each countdown, the ding on each flip, the kestrel call at the
// logo), matching the Say it out loud series. So it is NOT in ../audio/add-kestrel-call.mjs.
// Run from the repo root: EP=1 node design/social-and-merch/instagram-guides/build-higher-lower-reel.mjs
// 1080 x 1920, 30 frames a second, 28 seconds. Needs ffmpeg. The cover is its own simple design.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"); // the copy already installed on the machine
import { spawn, execFileSync } from "node:child_process";
import { writeFileSync, unlinkSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { PERCH } from "./kestrel-bird-side.mjs";

const EPISODES = {
  1: { label: "No. 1 · Opticians", role: "Optician", sub: "Optician pay, by province",
    cards: [["Ontario", 29.0], ["Saskatchewan", 30.0], ["New Brunswick", 27.63], ["Newfoundland and Labrador", 30.03]],
    line1: "Top of the list:<br>Newfoundland and Labrador.", line2: "Pay changes by province. Every job on Kestrel Eye Care Jobs shows its own." },
  // Job Bank has no group for optometric assistants alone: the nearest is 33109, other assisting occupations in support of health
  // services, so the card says so ("closest group") and the caption explains it.
  2: { label: "No. 2 · Optometric assistants", role: "Optometric assistant", sub: "Assistant pay, by province", src: "Job Bank median, closest group",
    cards: [["Ontario", 24.0], ["Manitoba", 22.0], ["Nova Scotia", 24.5], ["British Columbia", 28.0]],
    line1: "Top of the list:<br>British Columbia.", line2: "Pay changes by province. Every job on Kestrel Eye Care Jobs shows its own." },
  // Patient care and reception: the nearest Job Bank group is 14101, receptionists.
  3: { label: "No. 3 · Patient care", role: "Receptionist", sub: "Front desk pay, by province", src: "Job Bank median, receptionists",
    cards: [["Manitoba", 20.0], ["Saskatchewan", 21.9], ["New Brunswick", 21.63], ["British Columbia", 24.62]],
    line1: "Top of the list:<br>British Columbia.", line2: "Pay changes by province. Every job on Kestrel Eye Care Jobs shows its own." },
  // Practice managers: the nearest Job Bank group is 12010, supervisors, general office and administrative support workers (Steve,
  // 11th December 2026: use it, labelled closest group). Newfoundland and Labrador ($40.00, the highest) is left out: its name is too
  // long for the card beside this role, so the closing line names the biggest jump instead of the top of the list.
  4: { label: "No. 4 · Practice managers", role: "Practice manager", sub: "Manager pay, by province", src: "Job Bank median, closest group",
    cards: [["Manitoba", 30.0], ["Ontario", 35.75], ["New Brunswick", 32.05], ["Alberta", 33.6]],
    line1: "Biggest jump:<br>Manitoba to Ontario.", line2: "Pay changes by province. Every job on Kestrel Eye Care Jobs shows its own." },
};
const N = process.env.EP ?? "1", EP = EPISODES[N];
if (!EP) throw new Error(`No episode ${N}`);
const NAME = `higher-lower-${N}-reel`;

const ROOT = resolve(".");
const OUT = join(ROOT, "design/social-and-merch/instagram-guides");
const AUDIO = join(ROOT, "design/social-and-merch/audio");
const font = (f) => pathToFileURL(join(ROOT, "node_modules/@fontsource", f)).href;
const brand = (f) => pathToFileURL(join(ROOT, "public/brand", f)).href;
const C = { navy: "#1B2B4B", chestnut: "#A4502C", cream: "#F7F1E6", paper: "#FBF8F2", line: "#E3D9C8", buff: "#D8B48A", slate: "#5A6672", mist: "#DCE3E6" };
const FPS = 30;
const SECONDS = 28;
const ROUNDS = EP.cards.length - 1;
// Each round: the new card comes in at S, a 5 second countdown, the flip at R = S + 5.6, then 1 second to take it in.
const S = Array.from({ length: ROUNDS }, (_, r) => 1.6 + r * 6.6), R = S.map((s) => s + 5.6);
const T = { intro: 0.2, lines: R[ROUNDS - 1] + 1.2, end: R[ROUNDS - 1] + 4.2 };
const CARD = { x: 150, w: 720, h: 280, ay: 560, by: 920 }, SLIDE = CARD.by - CARD.ay;
export const LOGO_AT = T.end;

const card = (id) => `<div class="abs card" id="${id}"><p class="pl" id="${id}p"></p><p class="py" id="${id}v"></p><p class="src" id="${id}s">${EP.src ?? "Job Bank median"}</p>
  <svg class="abs" id="${id}r" style="right:36px;top:${CARD.h / 2 - 56}px" width="112" height="112">
    <circle cx="56" cy="56" r="46" fill="none" stroke="rgba(247,241,230,.25)" stroke-width="8"/>
    <circle cx="56" cy="56" r="46" fill="none" stroke="${C.buff}" stroke-width="8" stroke-linecap="round" id="${id}ring" stroke-dasharray="${2 * Math.PI * 46}" transform="rotate(-90 56 56)"/>
    <text x="56" y="74" text-anchor="middle" font-family="DM Serif Display" font-size="52" fill="${C.cream}" id="${id}n">5</text></svg></div>`;
const tri = (up) => `<svg width="30" height="26" style="vertical-align:middle;margin-left:14px"><path d="${up ? "M15 2 L28 24 H2 Z" : "M15 24 L28 2 H2 Z"}" fill="currentColor"/></svg>`;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Higher or lower</title><style>
@font-face{font-family:'DM Serif Display';src:url(${font("dm-serif-display/files/dm-serif-display-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:400;src:url(${font("poppins/files/poppins-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:600;src:url(${font("poppins/files/poppins-latin-600-normal.woff2")})}
body{margin:0}p{margin:0}
#f{width:1080px;height:1920px;position:relative;overflow:hidden;background:${C.cream}}
.abs{position:absolute}
.top{left:120px;right:120px;text-align:center}
.card{left:${CARD.x}px;width:${CARD.w}px;height:${CARD.h}px;box-sizing:border-box;padding:40px 48px;border:8px solid ${C.chestnut};border-radius:26px;background:${C.paper};box-shadow:0 18px 40px rgba(27,43,75,.12)}
.pl{font-family:Poppins;font-weight:600;font-size:25px;letter-spacing:.14em;color:${C.slate};text-transform:uppercase;max-width:470px;line-height:1.3}
.py{font-family:'DM Serif Display';font-size:80px;line-height:1.05;color:${C.chestnut};margin-top:14px;white-space:nowrap}
.src{font-family:Poppins;font-size:22px;color:${C.slate};margin-top:6px}
.btn{top:1250px;width:340px;height:108px;box-sizing:border-box;border:5px solid ${C.navy};border-radius:8px;display:flex;align-items:center;justify-content:center;
  font-family:Poppins;font-weight:600;font-size:40px;color:${C.navy};background:${C.cream}}
#end{position:absolute;inset:0;background:${C.cream};opacity:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 80px}
#cov{position:absolute;inset:0;background:${C.cream};display:none}
</style></head><body><div id="f">
<p class="abs top" style="top:270px;font-family:Poppins;font-weight:600;font-size:26px;letter-spacing:.16em;color:${C.chestnut}">${EP.label.toUpperCase()}</p>
<p class="abs top" id="h1" style="top:320px;font-family:'DM Serif Display';font-size:96px;color:${C.navy}">Higher or lower?</p>
<p class="abs top" id="h2" style="top:450px;font-family:Poppins;font-size:38px;color:${C.slate}">${EP.sub}</p>
${card("A")}${card("B")}
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><g id="bird">${PERCH}</g></svg>
<div class="abs btn" id="hi" style="left:150px">Higher${tri(true)}</div>
<div class="abs btn" id="lo" style="left:530px">Lower${tri(false)}</div>
<p class="abs top" id="l1" style="top:1230px;font-family:'DM Serif Display';font-size:54px;line-height:1.1;color:${C.navy};opacity:0">${EP.line1}</p>
<p class="abs" id="l2" style="left:120px;right:180px;text-align:center;top:1378px;font-family:Poppins;font-size:31px;line-height:1.35;color:${C.slate};opacity:0">${EP.line2}</p>
<div id="end">
<img src="${brand("kestrel-lockup-full.svg")}" alt="" style="width:820px;display:block">
<p id="e1" style="font-family:'DM Serif Display';font-size:60px;color:${C.navy};margin-top:80px">Opening early 2027.</p>
<p id="e2" style="font-family:Poppins;font-weight:600;font-size:40px;line-height:1.45;color:${C.chestnut};margin-top:40px">Pre launch is open: link in bio</p>
</div>
<div id="cov">
<p class="abs top" style="top:440px;font-family:Poppins;font-weight:600;font-size:30px;letter-spacing:.16em;color:${C.chestnut}">${EP.label.toUpperCase()}</p>
<p class="abs top" style="top:500px;font-family:'DM Serif Display';font-size:124px;line-height:1.02;color:${C.navy}">Higher<br>or lower?</p>
<p class="abs top" style="top:800px;font-family:Poppins;font-size:42px;color:${C.slate}">${EP.sub}</p>
<div class="abs" style="left:240px;top:930px;width:600px;height:150px;border-radius:8px;border:6px solid ${C.navy};display:flex;align-items:center;justify-content:center;gap:60px;font-family:'DM Serif Display';font-size:90px;color:${C.chestnut}">
<svg width="70" height="60"><path d="M35 4 L66 56 H4 Z" fill="${C.navy}"/></svg><svg width="70" height="60"><path d="M35 56 L66 4 H4 Z" fill="${C.chestnut}"/></svg></div>
</div>
</div>
<script>
const CARDS = ${JSON.stringify(EP.cards)}, S = ${JSON.stringify(S)}, R = ${JSON.stringify(R)}, T = ${JSON.stringify(T)}, ROUNDS = ${ROUNDS};
const CARD = ${JSON.stringify(CARD)}, SLIDE = ${SLIDE}, CIRC = ${2 * Math.PI * 46}, ROLE = ${JSON.stringify(EP.role)};
const C = ${JSON.stringify(C)};
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const out = (x) => 1 - Math.pow(1 - x, 3);
const inout = (x) => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const el = (id) => document.getElementById(id);
const money = (v) => "$" + v.toFixed(2) + " an hour";
// Draw card id with card i: face up (with the pay counting from "from" to its own figure) or face down.
const face = (id, i, up, k = 1, from = null) => {
  const c = el(id), [prov, pay] = CARDS[i];
  el(id + "p").textContent = ROLE + " · " + prov;
  c.style.background = up ? C.paper : C.navy;
  el(id + "p").style.color = up ? C.slate : C.buff;
  el(id + "v").textContent = up ? money(from === null ? pay : from + (pay - from) * out(k)) : "?";
  el(id + "v").style.color = up ? C.chestnut : C.cream;
  el(id + "s").style.opacity = up ? 1 : 0;
  el(id + "r").style.display = up ? "none" : "block";
};
window.render = (t) => {
  el("h1").style.opacity = el("h2").style.opacity = out(span(t, T.intro, T.intro + 0.5));
  let r = 0; for (let k = 1; k < ROUNDS; k++) if (t >= S[k] - 0.6) r = k;
  const slid = r > 0 ? inout(span(t, S[r] - 0.6, S[r] - 0.1)) : 1;
  const A = el("A"), B = el("B");
  if (slid < 1) {
    // The last card slides off to the left; the card just revealed slides up into its place.
    face("A", r - 1, true); A.style.top = CARD.ay + "px"; A.style.opacity = 1 - slid; A.style.transform = "translateX(" + (-1000 * slid) + "px)";
    face("B", r, true); B.style.top = (CARD.by - SLIDE * slid) + "px"; B.style.transform = "none"; B.style.opacity = 1;
  } else {
    face("A", r, true); A.style.top = CARD.ay + "px"; A.style.opacity = out(span(t, T.intro + 0.2, T.intro + 0.8)); A.style.transform = "translateX(" + (-300 * (1 - out(span(t, T.intro + 0.2, T.intro + 0.8)))) + "px)";
    // The mystery card rises in, counts down, then flips on R.
    const inn = out(span(t, S[r], S[r] + 0.5)), fl = span(t, R[r], R[r] + 0.5), up = fl >= 0.5;
    B.style.top = (CARD.by + 500 * (1 - inn)) + "px"; B.style.opacity = t < S[r] ? 0 : 1;
    B.style.transform = "scaleX(" + Math.max(0.001, Math.abs(Math.cos(Math.PI * fl))) + ")";
    face("B", r + 1, up, span(t, R[r] + 0.25, R[r] + 0.9), CARDS[r][1]);
    const left = Math.ceil(R[r] - t - 1e-6);
    el("Bn").textContent = String(Math.max(0, Math.min(5, left)));
    el("Bring").setAttribute("stroke-dashoffset", String(CIRC * span(t, S[r] + 0.6, R[r])));
  }
  // The buttons: the right answer lights up after the flip, and they make way for the closing lines.
  const higher = CARDS[r + 1][1] > CARDS[r][1], lit = slid >= 1 && t >= R[r] + 0.35 ? 1 : 0;
  for (const [id, on] of [["hi", higher], ["lo", !higher]]) { const b = el(id), l = on && lit;
    b.style.background = l ? C.chestnut : C.cream; b.style.color = l ? C.cream : C.navy; b.style.borderColor = l ? C.chestnut : C.navy;
    b.style.opacity = out(span(t, T.intro + 0.6, T.intro + 1.1)) * (1 - span(t, T.lines - 0.4, T.lines)) * (l || !lit ? 1 : 0.35); }
  const show = (id, a) => { const v = out(span(t, a, a + 0.45)); el(id).style.opacity = v; el(id).style.transform = "translateY(" + 18 * (1 - v) + "px)"; };
  show("l1", T.lines); show("l2", T.lines + 0.8);
  // The kestrel perches on the mystery card's top right corner: bobs with each tick, hops as the card flips and as the cards move.
  const tick = slid >= 1 && t >= S[r] + 0.6 && t < R[r] ? (t - S[r] - 0.6) % 1 : 1;
  const hop = 60 * Math.sin(Math.PI * span(t, R[r], R[r] + 0.5)) + (slid < 1 ? 90 * Math.sin(Math.PI * slid) : 0);
  const inb = out(span(t, 0.8, 1.6));
  el("bird").setAttribute("transform", "translate(" + (CARD.x + CARD.w - 92) + " " + (CARD.by - 4 - 8 * Math.exp(-tick / 0.1) - hop + 400 * (1 - inb)) + ") scale(0.62)");
  el("bird").style.opacity = inb;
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
  for (const t of [1.0, 3.5, 7.4, 7.9, 8.0, 9.0, 14.2, 20.6, 21.0, 23.5, 26.0]) {
    await tab.evaluate((x) => window.render(x), t);
    await frame.screenshot({ path: join(process.env.STILLS, `hl-${String(t).replace(".", "-")}.jpg`), type: "jpeg", quality: 80 });
  }
  await tab.evaluate(() => window.cover());
  await frame.screenshot({ path: join(process.env.STILLS, `hl-z-cover.jpg`), type: "jpeg", quality: 80 });
  if (process.env.STILLS_ONLY) { await browser.close(); process.exit(0); }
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

// The sound track: a soft tick each second of each countdown, the ding on each flip, the kestrel call at the logo.
const SR = 44100;
const pcm = (f) => { const b = execFileSync("ffmpeg", ["-loglevel", "error", "-i", f, "-f", "s16le", "-ac", "1", "-ar", String(SR), "-"], { maxBuffer: 1 << 26 }); const a = new Float32Array(b.length / 2); for (let i = 0; i < a.length; i++) a[i] = b.readInt16LE(i * 2) / 32768; return a; };
const tick = pcm(join(AUDIO, "wheel-tick.wav")), ding = pcm(join(AUDIO, "wheel-ding.wav")), call = pcm(join(AUDIO, "kestrel-call.wav"));
const track = new Float32Array(Math.round(SR * SECONDS));
const add = (src, at, g = 1) => { const s = Math.round(at * SR); for (let i = 0; i < src.length && s + i < track.length; i++) track[s + i] += g * src[i]; };
for (let r = 0; r < ROUNDS; r++) { for (let k = 0; k < 5; k++) add(tick, S[r] + 0.6 + k, 0.5); add(ding, R[r] + 0.25); }
add(call, T.end);
const wavBuf = Buffer.alloc(44 + track.length * 2);
wavBuf.write("RIFF", 0); wavBuf.writeUInt32LE(36 + track.length * 2, 4); wavBuf.write("WAVE", 8); wavBuf.write("fmt ", 12); wavBuf.writeUInt32LE(16, 16);
wavBuf.writeUInt16LE(1, 20); wavBuf.writeUInt16LE(1, 22); wavBuf.writeUInt32LE(SR, 24); wavBuf.writeUInt32LE(SR * 2, 28); wavBuf.writeUInt16LE(2, 32); wavBuf.writeUInt16LE(16, 34);
wavBuf.write("data", 36); wavBuf.writeUInt32LE(track.length * 2, 40);
for (let i = 0; i < track.length; i++) wavBuf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, track[i])) * 32767), 44 + i * 2);
const wavFile = join(OUT, `${NAME}.track.wav`); writeFileSync(wavFile, wavBuf);
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", silent, "-i", wavFile, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "128k", "-ac", "2", "-shortest", "-movflags", "+faststart", mp4]);
unlinkSync(silent); unlinkSync(wavFile);
console.log(`Built ${mp4} (flips at ${R.join(", ")} s, logo at ${T.end} s)`);
