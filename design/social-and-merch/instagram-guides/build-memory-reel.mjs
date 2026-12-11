// "Memory flip" Reel (Steve, 10th December 2026, docs/marketing/reel-ideas-2026-12-10.md). A generic memory game: 9 eye care cards
// (roles and equipment) are shown face up for 8 seconds, then all flip face down. The kestrel picks 3 cards in turn and asks "What was
// here?", with a 3 second countdown before each flips back. Viewers comment their score out of 3. Payoff: remembering the details
// (a name, a prescription, how someone likes their frames) is what good eye care feels like.
// Sound: this build makes the Reel's own track (a tick each counted second, a soft tick on each flip, the ding on each reveal, the
// kestrel call at the logo), so it is NOT in ../audio/add-kestrel-call.mjs.
// Run from the repo root: node design/social-and-merch/instagram-guides/build-memory-reel.mjs
// 1080 x 1920, 30 frames a second, 31.5 seconds. Needs ffmpeg. The cover is its own simple design.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import { spawn, execFileSync } from "node:child_process";
import { writeFileSync, unlinkSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { PERCH } from "./kestrel-bird-side.mjs";

const ROOT = resolve(".");
const OUT = join(ROOT, "design/social-and-merch/instagram-guides");
const AUDIO = join(ROOT, "design/social-and-merch/audio");
const font = (f) => pathToFileURL(join(ROOT, "node_modules/@fontsource", f)).href;
const brand = (f) => pathToFileURL(join(ROOT, "public/brand", f)).href;
const C = { navy: "#1B2B4B", chestnut: "#A4502C", cream: "#F7F1E6", paper: "#FBF8F2", line: "#E3D9C8", buff: "#D8B48A", slate: "#5A6672" };
const FPS = 30;
const SECONDS = 31.5;
const ITEMS = ["Optician", "Slit lamp", "Frames", "Eye chart", "Contact lens", "Front desk", "Phoropter", "Optometrist", "Lensometer"];
const ASK = [4, 2, 7]; // the cards the kestrel asks about: centre, top right, bottom middle
const MEM = 8, QC = 3;
const T = { start: 0.6, down: 0.6 + MEM, q: [9.8, 14.6, 19.4], msg: 24.6, msg2: 25.6, end: 28.4 };
const REVEAL = T.q.map((q) => q + 0.6 + QC); // countdown starts 0.6 s after the card is picked
export const LOGO_AT = T.end;
// The grid: 3 by 3 cards, 240 x 200 with 30 px gaps, from x 120, y 560.
const G = { x: 120, y: 560, w: 240, h: 200, gap: 30 };
const pos = (i) => [G.x + (i % 3) * (G.w + G.gap), G.y + Math.floor(i / 3) * (G.h + G.gap)];

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Memory flip</title><style>
@font-face{font-family:'DM Serif Display';src:url(${font("dm-serif-display/files/dm-serif-display-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:400;src:url(${font("poppins/files/poppins-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:600;src:url(${font("poppins/files/poppins-latin-600-normal.woff2")})}
body{margin:0}p{margin:0}
#f{width:1080px;height:1920px;position:relative;overflow:hidden;background:${C.cream}}
.abs{position:absolute}
.top{left:120px;right:180px;text-align:center}
.card{position:absolute;width:${G.w}px;height:${G.h}px}
.face{position:absolute;inset:0;border-radius:20px;box-sizing:border-box;display:flex;align-items:center;justify-content:center;text-align:center}
.front{background:${C.paper};border:6px solid ${C.chestnut};font-family:'DM Serif Display';font-size:40px;line-height:1.05;color:${C.navy};padding:0 16px}
.back{background:${C.navy};border:6px solid ${C.navy}}
.back img{width:92px;opacity:.9}
.glow{position:absolute;inset:-14px;border-radius:30px;border:8px solid ${C.buff};opacity:0}
#msg{position:absolute;inset:0;z-index:5;background:${C.cream};opacity:0}
#end{position:absolute;inset:0;z-index:6;background:${C.cream};opacity:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 180px 0 120px}
#cov{position:absolute;inset:0;z-index:7;background:${C.cream};display:none}
</style></head><body><div id="f">
<p class="abs top" style="top:280px;font-family:'DM Serif Display';font-size:74px;color:${C.navy}" id="h1">Memorise the 9 cards.</p>
<p class="abs top" style="top:280px;font-family:'DM Serif Display';font-size:74px;color:${C.navy};opacity:0" id="h1b">What was here?</p>
<svg class="abs" style="left:0;top:0" width="1080" height="1920">
  <rect x="${G.x + 90}" y="430" width="${3 * G.w + 2 * G.gap - 90}" height="12" rx="6" fill="${C.line}"/>
  <rect x="${G.x + 90}" y="430" width="${3 * G.w + 2 * G.gap - 90}" height="12" rx="6" fill="${C.chestnut}" id="bar"/>
  <circle cx="${G.x + 34}" cy="436" r="34" fill="${C.navy}"/>
  <text x="${G.x + 34}" y="449" text-anchor="middle" font-family="Poppins" font-weight="600" font-size="36" fill="${C.cream}" id="cd">${MEM}</text>
</svg>
${ITEMS.map((w, i) => { const [x, y] = pos(i); return `<div class="card" id="c${i}" style="left:${x}px;top:${y}px"><div class="glow" id="g${i}"></div>
  <div class="face front" id="fr${i}">${w}</div><div class="face back" id="bk${i}" style="display:none"><img src="${brand("kestrel-k-mark-reversed.svg")}" alt=""></div></div>`; }).join("")}
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><g id="bird" transform="translate(${G.x + 3 * G.w + 2 * G.gap - 60} ${G.y + 3 * G.h + 2 * G.gap + 210}) scale(0.62)">${PERCH.replace(/ id="[^"]*"/g, "")}</g></svg>
<p class="abs" id="score" style="left:120px;right:400px;top:1340px;font-family:Poppins;font-weight:600;font-size:38px;color:${C.chestnut};opacity:0">Question 1 of 3</p>
<div id="msg">
<p class="abs top" id="m1" style="top:600px;font-family:'DM Serif Display';font-size:92px;line-height:1.05;color:${C.navy}">How many did you get?</p>
<p class="abs top" id="m2" style="top:840px;font-family:'DM Serif Display';font-size:56px;line-height:1.18;color:${C.navy};opacity:0">A patient&apos;s name. Their last prescription. How they like their frames. <span style="color:${C.chestnut}">Remembering the details is eye care.</span></p>
<p class="abs top" id="m3" style="top:1250px;font-family:Poppins;font-size:36px;color:${C.slate};opacity:0">Comment your score out of 3.</p>
</div>
<div id="end">
<img src="${brand("kestrel-lockup-full.svg")}" alt="" style="width:780px;display:block">
<p id="e1" style="font-family:'DM Serif Display';font-size:58px;color:${C.navy};margin-top:80px">Opening early 2027.</p>
<p id="e2" style="font-family:Poppins;font-weight:600;font-size:40px;line-height:1.45;color:${C.chestnut};margin-top:40px">Pre launch is open: link in bio</p>
</div>
<div id="cov">
<p class="abs top" style="top:430px;font-family:'DM Serif Display';font-size:112px;line-height:1.05;color:${C.navy}">Memory<br>flip.</p>
${[0, 1, 2].map((k) => `<div class="abs" style="left:${195 + k * 240}px;top:${860 + (k === 1 ? -30 : 0)}px;width:200px;height:170px;border-radius:20px;background:${k === 1 ? C.paper : C.navy};border:6px solid ${k === 1 ? C.chestnut : C.navy};display:flex;align-items:center;justify-content:center;transform:rotate(${(k - 1) * 6}deg);font-family:'DM Serif Display';font-size:36px;color:${C.navy}">${k === 1 ? "?" : `<img src="${brand("kestrel-k-mark-reversed.svg")}" style="width:80px" alt="">`}</div>`).join("")}
<p class="abs top" style="top:1240px;font-family:Poppins;font-size:40px;color:${C.slate}">How good is your memory?</p>
</div>
</div>
<script>
const T = ${JSON.stringify(T)}, REVEAL = ${JSON.stringify(REVEAL)}, ASK = ${JSON.stringify(ASK)}, MEM = ${MEM}, QC = ${QC}, N = 9;
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const out = (x) => 1 - Math.pow(1 - x, 3);
const el = (id) => document.getElementById(id);
// A flip over 0.4 s: scaleX 1 to 0 to 1, swapping faces at the middle. up = 1 face up, 0 face down.
const flip = (i, from, to, t, at) => { const p = span(t, at, at + 0.4), up = p < 0.5 ? from : to;
  el("c" + i).style.transform = "scaleX(" + Math.abs(Math.cos(Math.PI * p)) + ")";
  el("fr" + i).style.display = up ? "flex" : "none"; el("bk" + i).style.display = up ? "none" : "flex"; };
window.render = (t) => {
  // Countdown: the memorise one, then each question's.
  let left = MEM, frac = 1;
  if (t < T.down) { left = t < T.start ? MEM : Math.max(0, Math.ceil(T.down - t - 1e-6)); frac = 1 - span(t, T.start, T.down); }
  else { const k = T.q.findLastIndex((q) => t >= q); if (k < 0) { left = 0; frac = 0; } else { const a = T.q[k] + 0.6;
    left = t < a ? QC : Math.max(0, Math.ceil(REVEAL[k] - t - 1e-6)); frac = 1 - span(t, a, REVEAL[k]); } }
  el("cd").textContent = String(left); el("bar").setAttribute("width", String(${3 * G.w + 2 * G.gap - 90} * frac));
  el("h1").style.opacity = 1 - span(t, T.down, T.down + 0.3); el("h1b").style.opacity = span(t, T.q[0] - 0.2, T.q[0] + 0.2);
  for (let i = 0; i < N; i++) {
    const k = ASK.indexOf(i), down = T.down + 0.1 + (i % 3) * 0.08 + Math.floor(i / 3) * 0.08;
    if (k >= 0 && t >= REVEAL[k]) flip(i, 0, 1, t, REVEAL[k]); else flip(i, 1, 0, t, down);
    const g = k >= 0 ? span(t, T.q[k], T.q[k] + 0.3) * (1 - span(t, REVEAL[k] + 1.0, REVEAL[k] + 1.3)) : 0;
    el("g" + i).style.opacity = g; el("c" + i).style.zIndex = g > 0 ? 2 : 1;
  }
  const k = T.q.findLastIndex((q) => t >= q);
  el("score").textContent = "Question " + Math.max(1, k + 1) + " of 3"; el("score").style.opacity = span(t, T.q[0], T.q[0] + 0.3);
  // The kestrel hops on each pick.
  const hop = T.q.reduce((h, q) => h + Math.sin(Math.PI * span(t, q, q + 0.35)), 0);
  el("bird").setAttribute("transform", "translate(${G.x + 3 * G.w + 2 * G.gap - 60} " + (${G.y + 3 * G.h + 2 * G.gap + 210} - 40 * hop) + ") scale(0.62)");
  el("msg").style.opacity = span(t, T.msg - 0.3, T.msg);
  const show = (id, a) => { const v = out(span(t, a, a + 0.45)); el(id).style.opacity = v; el(id).style.transform = "translateY(" + 18 * (1 - v) + "px)"; };
  show("m1", T.msg); show("m2", T.msg2); show("m3", T.msg2 + 1.2);
  el("end").style.opacity = span(t, T.end, T.end + 0.4);
  show("e1", T.end + 0.5); show("e2", T.end + 1.1);
};
window.cover = () => { window.render(0); el("cov").style.display = "block"; };
</script></body></html>`;

const file = join(OUT, "memory-reel.html");
writeFileSync(file, html);
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await tab.goto(pathToFileURL(file).href);
await tab.evaluate(() => document.fonts.ready);
await tab.waitForTimeout(300);
const frame = tab.locator("#f");
if (process.env.STILLS) {
  for (const t of [0.3, 8.8, 9.4, 11.5, 14, 24, 27, 29.5]) {
    await tab.evaluate((x) => window.render(x), t);
    await frame.screenshot({ path: join(process.env.STILLS, `mf-${String(t).replace(".", "-").padStart(4, "0")}.jpg`), type: "jpeg", quality: 80 });
  }
  await tab.evaluate(() => window.cover());
  await frame.screenshot({ path: join(process.env.STILLS, `mf-z-cover.jpg`), type: "jpeg", quality: 80 });
  if (process.env.STILLS_ONLY) { await browser.close(); process.exit(0); }
  await tab.goto(pathToFileURL(file).href); await tab.evaluate(() => document.fonts.ready);
}
const mp4 = join(OUT, "memory-reel.mp4"), silent = join(OUT, "memory-reel.silent.mp4");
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
await frame.screenshot({ path: join(OUT, "memory-reel-cover.jpg"), type: "jpeg", quality: 92 });
await browser.close();

const SR = 44100;
const pcm = (f) => { const b = execFileSync("ffmpeg", ["-loglevel", "error", "-i", f, "-f", "s16le", "-ac", "1", "-ar", String(SR), "-"], { maxBuffer: 1 << 26 }); const a = new Float32Array(b.length / 2); for (let i = 0; i < a.length; i++) a[i] = b.readInt16LE(i * 2) / 32768; return a; };
const tick = pcm(join(AUDIO, "wheel-tick.wav")), ding = pcm(join(AUDIO, "wheel-ding.wav")), call = pcm(join(AUDIO, "kestrel-call.wav"));
const track = new Float32Array(Math.round(SR * SECONDS));
const add = (src, at, g = 1) => { const s = Math.round(at * SR); for (let i = 0; i < src.length && s + i < track.length; i++) track[s + i] += g * src[i]; };
for (let k = 0; k < MEM; k++) add(tick, T.start + k, 0.45);
for (let i = 0; i < 9; i++) add(tick, T.down + 0.3 + (i % 3) * 0.08 + Math.floor(i / 3) * 0.08, 0.2);
T.q.forEach((q, k) => { for (let s = 0; s < QC; s++) add(tick, q + 0.6 + s, 0.45); add(ding, REVEAL[k], 0.5); });
add(call, T.end);
const wavBuf = Buffer.alloc(44 + track.length * 2);
wavBuf.write("RIFF", 0); wavBuf.writeUInt32LE(36 + track.length * 2, 4); wavBuf.write("WAVE", 8); wavBuf.write("fmt ", 12); wavBuf.writeUInt32LE(16, 16);
wavBuf.writeUInt16LE(1, 20); wavBuf.writeUInt16LE(1, 22); wavBuf.writeUInt32LE(SR, 24); wavBuf.writeUInt32LE(SR * 2, 28); wavBuf.writeUInt16LE(2, 32); wavBuf.writeUInt16LE(16, 34);
wavBuf.write("data", 36); wavBuf.writeUInt32LE(track.length * 2, 40);
for (let i = 0; i < track.length; i++) wavBuf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, track[i])) * 32767), 44 + i * 2);
const wavFile = join(OUT, "memory-reel.track.wav"); writeFileSync(wavFile, wavBuf);
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", silent, "-i", wavFile, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "128k", "-ac", "2", "-shortest", "-movflags", "+faststart", mp4]);
unlinkSync(silent); unlinkSync(wavFile);
console.log(`Built ${mp4} (reveals at ${REVEAL.join(", ")} s, logo at ${T.end} s)`);
