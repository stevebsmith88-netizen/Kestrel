// "Pull a block" Reel (Steve, 10th December 2026, docs/marketing/reel-ideas-2026-12-10.md). A generic stacking tower in the brand
// palette (plain blocks, no wood grain, no named game), labelled "An example job ad". The long front blocks are job ad red flags; the
// kestrel perched on top tugs each one out, and the block behind it shows what the ad should have said. The tower still stands:
// "What's left is solid." Then what is true on Kestrel: every post shows pay, the role, the type of work, and answers whether the
// vacancy exists today (lib/job-pay.ts, lib/jobs.ts).
// Sound: this build makes the Reel's own track (tug ticks, a slide whoosh, a ding on each reveal, the kestrel call at the logo), so it
// is NOT in ../audio/add-kestrel-call.mjs.
// Run from the repo root: node design/social-and-merch/instagram-guides/build-block-reel.mjs
// 1080 x 1920, 30 frames a second, 22.5 seconds. Needs ffmpeg. The cover is its own simple design.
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
const C = { navy: "#1B2B4B", chestnut: "#A4502C", cream: "#F7F1E6", paper: "#FBF8F2", line: "#E3D9C8", buff: "#D8B48A", slate: "#5A6672", soft: "#2B3F5F" };
const FPS = 30;
const SECONDS = 22.5;
// Rows from the top: E rows are 3 block ends, L rows are a long block (front: the red flag; behind: what it should say).
const PAIRS = [["Competitive pay", "$28 to $32 an hour"], ["Rockstar wanted", "Optician"], ["Always hiring!", "Existing vacancy: yes"], ["Fast paced environment", "Full time, Monday to Friday"]];
const ROWS = ["E", "L", "E", "L", "E", "L", "E", "L", "E"];
const TW = { x: 220, w: 620, top: 560, rh: 96 }; // tower
const PULL = [2.0, 5.4, 8.8, 12.2]; // pull order is top down
const T = { solid: 14.0, msg: 15.6, msg2: 16.4, end: 19.4 };
export const LOGO_AT = T.end;

let li = 0;
const rows = ROWS.map((r, k) => { const y = TW.top + k * TW.rh;
  if (r === "E") return [0, 1, 2].map((j) => `<rect x="${TW.x + j * (TW.w / 3) + 3}" y="${y + 3}" width="${TW.w / 3 - 6}" height="${TW.rh - 6}" rx="8" fill="${C.paper}" stroke="${C.line}" stroke-width="4"/>`).join("");
  const [bad, good] = PAIRS[li], i = li++;
  return `<g><rect x="${TW.x + 3}" y="${y + 3}" width="${TW.w - 6}" height="${TW.rh - 6}" rx="8" fill="${C.navy}"/>
    <text x="${TW.x + TW.w / 2}" y="${y + TW.rh / 2 + 13}" text-anchor="middle" font-family="Poppins" font-weight="600" font-size="36" fill="${C.cream}" id="gd${i}" opacity="0">${good}</text></g>
  <g id="bl${i}"><rect x="${TW.x + 3}" y="${y + 3}" width="${TW.w - 6}" height="${TW.rh - 6}" rx="8" fill="${C.buff}" stroke="${C.chestnut}" stroke-width="4"/>
    <path d="M${TW.x + 40} ${y + 70} V${y + 26} l30 9 l-30 9" fill="${C.chestnut}" stroke="${C.chestnut}" stroke-width="5" stroke-linejoin="round"/>
    <text x="${TW.x + TW.w / 2 + 20}" y="${y + TW.rh / 2 + 13}" text-anchor="middle" font-family="DM Serif Display" font-size="42" fill="${C.navy}">${bad}</text></g>`; }).join("");

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Pull a block</title><style>
@font-face{font-family:'DM Serif Display';src:url(${font("dm-serif-display/files/dm-serif-display-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:400;src:url(${font("poppins/files/poppins-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:600;src:url(${font("poppins/files/poppins-latin-600-normal.woff2")})}
body{margin:0}p{margin:0}
#f{width:1080px;height:1920px;position:relative;overflow:hidden;background:${C.cream}}
.abs{position:absolute}
.top{left:120px;right:180px;text-align:center}
#msg{position:absolute;inset:0;background:${C.cream};opacity:0;z-index:5}
#end{position:absolute;inset:0;background:${C.cream};opacity:0;z-index:6;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 180px 0 120px}
#cov{position:absolute;inset:0;background:${C.cream};display:none;z-index:7}
</style></head><body><div id="f">
<p class="abs top" id="h1" style="top:270px;font-family:'DM Serif Display';font-size:76px;color:${C.navy}">Pull out the red flags.</p>
<p class="abs top" id="h1b" style="top:270px;font-family:'DM Serif Display';font-size:76px;color:${C.navy};opacity:0">What&apos;s left is solid.</p>
<p class="abs top" id="h2" style="top:375px;font-family:Poppins;font-weight:600;font-size:26px;letter-spacing:.16em;color:${C.chestnut}">AN EXAMPLE JOB AD</p>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920">
  <rect x="${TW.x - 60}" y="${TW.top + ROWS.length * TW.rh}" width="${TW.w + 120}" height="14" rx="7" fill="${C.soft}" opacity=".25"/>
  <g id="tower">${rows}
  <g id="bird" transform="translate(${TW.x + TW.w - 110} ${TW.top}) scale(-0.55 0.55)">${PERCH.replace(/ id="[^"]*"/g, "")}</g></g>
</svg>
<div id="msg">
<p class="abs top" id="m1" style="top:620px;font-family:'DM Serif Display';font-size:72px;line-height:1.1;color:${C.navy}">A good job ad says what the job is.</p>
<p class="abs top" id="m2" style="top:900px;font-family:Poppins;font-size:40px;line-height:1.45;color:${C.slate};opacity:0">Every job on Kestrel Eye Care Jobs shows its pay, the role and the type of work, and says whether the job is open today.</p>
</div>
<div id="end">
<img src="${brand("kestrel-lockup-full.svg")}" alt="" style="width:780px;display:block">
<p id="e1" style="font-family:'DM Serif Display';font-size:58px;color:${C.navy};margin-top:80px">Opening early 2027.</p>
<p id="e2" style="font-family:Poppins;font-weight:600;font-size:40px;line-height:1.45;color:${C.chestnut};margin-top:40px">Pre launch is open: link in bio</p>
</div>
<div id="cov">
<p class="abs top" style="top:430px;font-family:'DM Serif Display';font-size:112px;line-height:1.05;color:${C.navy}">Pull a<br>block.</p>
<svg class="abs" style="left:0;top:0" width="1080" height="1920"><g transform="translate(330 0)">
  ${[0, 1, 2, 3].map((k) => k % 2 ? `<rect x="3" y="${830 + k * 80}" width="414" height="74" rx="8" fill="${k === 1 ? C.buff : C.navy}" stroke="${k === 1 ? C.chestnut : C.navy}" stroke-width="4" ${k === 1 ? 'transform="translate(90 0)"' : ""}/>`
    : [0, 1, 2].map((j) => `<rect x="${j * 140 + 3}" y="${830 + k * 80}" width="134" height="74" rx="8" fill="${C.paper}" stroke="${C.line}" stroke-width="4"/>`).join("")).join("")}
  <path d="M${130} ${930} V${896} l24 7 l-24 7" fill="${C.chestnut}" stroke="${C.chestnut}" stroke-width="4" stroke-linejoin="round"/></g></svg>
<p class="abs top" style="top:1220px;font-family:Poppins;font-size:40px;color:${C.slate}">Pull out the red flags.</p>
</div>
</div>
<script>
const PULL = ${JSON.stringify(PULL)}, T = ${JSON.stringify(T)}, TW = ${JSON.stringify(TW)}, BASE = ${TW.top + ROWS.length * TW.rh};
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const out = (x) => 1 - Math.pow(1 - x, 3), inq = (x) => x * x;
const el = (id) => document.getElementById(id);
window.render = (t) => {
  let wob = 0, lean = 0;
  PULL.forEach((p, i) => {
    // 2 small tugs, then the block slides out to the right; the good block behind fades up.
    const tug = 14 * Math.max(0, Math.sin(Math.PI * 2 * span(t, p, p + 0.6) * 2)) * (t < p + 0.6 ? 1 : 0);
    const slide = 760 * inq(span(t, p + 0.6, p + 1.2));
    el("bl" + i).setAttribute("transform", "translate(" + (tug + slide) + " 0)");
    el("bl" + i).setAttribute("opacity", String(1 - span(t, p + 1.0, p + 1.2)));
    el("gd" + i).setAttribute("opacity", String(out(span(t, p + 1.1, p + 1.5))));
    // The tower wobbles a little after each pull, then settles.
    const d = t - (p + 1.1); if (d > 0) wob += 1.6 * Math.exp(-d * 2.2) * Math.sin(d * 11);
    lean += tug * 0.03;
  });
  el("tower").setAttribute("transform", "rotate(" + (wob + lean) + " " + (TW.x + TW.w / 2) + " " + BASE + ")");
  // The kestrel leans into each tug.
  el("bird").setAttribute("transform", "translate(" + (TW.x + TW.w - 110) + " " + TW.top + ") rotate(" + (-lean * 4) + ") scale(-0.55 0.55)");
  el("h1").style.opacity = 1 - span(t, T.solid - 0.3, T.solid); el("h1b").style.opacity = span(t, T.solid, T.solid + 0.4);
  el("msg").style.opacity = span(t, T.msg - 0.3, T.msg);
  const show = (id, a) => { const v = out(span(t, a, a + 0.45)); el(id).style.opacity = v; el(id).style.transform = "translateY(" + 18 * (1 - v) + "px)"; };
  show("m1", T.msg); show("m2", T.msg2);
  el("end").style.opacity = span(t, T.end, T.end + 0.4);
  show("e1", T.end + 0.5); show("e2", T.end + 1.1);
};
window.cover = () => { window.render(0); el("cov").style.display = "block"; };
</script></body></html>`;

const file = join(OUT, "block-reel.html");
writeFileSync(file, html);
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await tab.goto(pathToFileURL(file).href);
await tab.evaluate(() => document.fonts.ready);
await tab.waitForTimeout(300);
const frame = tab.locator("#f");
if (process.env.STILLS) {
  for (const t of [0.5, 2.3, 2.9, 4.0, 14.5, 17.5, 20.8]) {
    await tab.evaluate((x) => window.render(x), t);
    await frame.screenshot({ path: join(process.env.STILLS, `pb-${String(t).replace(".", "-").padStart(4, "0")}.jpg`), type: "jpeg", quality: 80 });
  }
  await tab.evaluate(() => window.cover());
  await frame.screenshot({ path: join(process.env.STILLS, `pb-z-cover.jpg`), type: "jpeg", quality: 80 });
  if (process.env.STILLS_ONLY) { await browser.close(); process.exit(0); }
  await tab.goto(pathToFileURL(file).href); await tab.evaluate(() => document.fonts.ready);
}
const mp4 = join(OUT, "block-reel.mp4"), silent = join(OUT, "block-reel.silent.mp4");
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
await frame.screenshot({ path: join(OUT, "block-reel-cover.jpg"), type: "jpeg", quality: 92 });
await browser.close();

const SR = 44100;
const pcm = (f) => { const b = execFileSync("ffmpeg", ["-loglevel", "error", "-i", f, "-f", "s16le", "-ac", "1", "-ar", String(SR), "-"], { maxBuffer: 1 << 26 }); const a = new Float32Array(b.length / 2); for (let i = 0; i < a.length; i++) a[i] = b.readInt16LE(i * 2) / 32768; return a; };
const tick = pcm(join(AUDIO, "wheel-tick.wav")), ding = pcm(join(AUDIO, "wheel-ding.wav")), call = pcm(join(AUDIO, "kestrel-call.wav"));
// A short slide: noise through a soft low pass, 0.6 seconds.
const slide = new Float32Array(Math.round(SR * 0.6)); { let y = 0, seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 * 2 - 1;
  for (let i = 0; i < slide.length; i++) { const x = i / slide.length; y += 0.08 * (rnd() - y); slide[i] = 0.6 * y * Math.sin(Math.PI * x); } }
const track = new Float32Array(Math.round(SR * SECONDS));
const add = (src, at, g = 1) => { const s = Math.round(at * SR); for (let i = 0; i < src.length && s + i < track.length; i++) track[s + i] += g * src[i]; };
PULL.forEach((p) => { add(tick, p + 0.075, 0.35); add(tick, p + 0.375, 0.35); add(slide, p + 0.6); add(ding, p + 1.15, 0.45); });
add(call, T.end);
const wavBuf = Buffer.alloc(44 + track.length * 2);
wavBuf.write("RIFF", 0); wavBuf.writeUInt32LE(36 + track.length * 2, 4); wavBuf.write("WAVE", 8); wavBuf.write("fmt ", 12); wavBuf.writeUInt32LE(16, 16);
wavBuf.writeUInt16LE(1, 20); wavBuf.writeUInt16LE(1, 22); wavBuf.writeUInt32LE(SR, 24); wavBuf.writeUInt32LE(SR * 2, 28); wavBuf.writeUInt16LE(2, 32); wavBuf.writeUInt16LE(16, 34);
wavBuf.write("data", 36); wavBuf.writeUInt32LE(track.length * 2, 40);
for (let i = 0; i < track.length; i++) wavBuf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, track[i])) * 32767), 44 + i * 2);
const wavFile = join(OUT, "block-reel.track.wav"); writeFileSync(wavFile, wavBuf);
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", silent, "-i", wavFile, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "128k", "-ac", "2", "-shortest", "-movflags", "+faststart", mp4]);
unlinkSync(silent); unlinkSync(wavFile);
console.log(`Built ${mp4} (pulls at ${PULL.join(", ")} s, logo at ${T.end} s)`);
