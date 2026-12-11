// "Spot the difference" Reel (Steve, 11th December 2026), from docs/marketing/reel-ideas-2026-12-10.md. Steve chose 2 kestrels instead
// of a busy scene, so it does not repeat How many kestrels. 2 matching panels, 1 above the other: the perched kestrel in glasses on a
// branch over a slice of Steve's skyline (public/skyline.png, used as is). 5 differences, easy to hard: the sun, a leaf, the tail band,
// a chest spot, the arm of the glasses. A 12 second countdown so it never looks frozen, then chestnut circles land on each difference,
// then Steve's payoff: with an eye for detail like that, you could be great in eye care. Generic format, no named game.
// Sound: this build makes the Reel's own track (a soft tick each second, a pop for each circle, the kestrel call at the logo), so it is
// NOT in ../audio/add-kestrel-call.mjs. Steve can add a quiet library track in Instagram.
// Run from the repo root: node design/social-and-merch/instagram-guides/build-spot-reel.mjs   (EP is for later episodes)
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
const skyline = pathToFileURL(join(ROOT, "public/skyline.png")).href;
const C = { navy: "#1B2B4B", chestnut: "#A4502C", deep: "#8C4024", cream: "#F7F1E6", paper: "#FBF8F2", line: "#E3D9C8", buff: "#D8B48A", slate: "#5A6672", mist: "#DCE3E6" };
const FPS = 30;
const SECONDS = 22.5;
const COUNT = 12;
const T = { start: 0.6, zero: 0.6 + COUNT, reveal: 13.0, gap: 0.6, msg: 16.6, msg2: 17.4, end: 19.4 };
export const LOGO_AT = T.end;

// Panels: 780 x 480, at x 150; A on top, B below. Bird feet at (FX, FY) inside a panel, scale K.
const PX = 150, PW = 780, PH = 480, AY = 440, BY = 950, FX = 420, FY = 392, K = 1.5;
const at = (x, y) => [FX + x * K, FY + y * K]; // kestrel coordinates to panel coordinates

// The glasses, side on: 1 round lens over the eye, a little bridge, and the arm back to the ear.
const glasses = (arm) => `<g fill="none" stroke="${C.navy}" stroke-width="4" stroke-linecap="round">
  <circle cx="28" cy="-192" r="14" fill="${C.mist}" fill-opacity=".35"/><path d="M42 -195 l6 -2"/>
  ${arm ? `<path d="M14 -194 L-22 -190 q-8 2 -8 12"/>` : ""}</g>`;
const SPOT = `<ellipse cx="20" cy="-96" rx="5" ry="7" fill="${C.navy}" opacity=".8"/>`;
const BAND = `<path d="M-42 22 Q-27 32 -12 28 L-10 40 Q-28 46 -44 34 Z" fill="${C.navy}"/>`;
const strip = (s) => s.replace(/ id="[^"]*"/g, "");
const bird = (v) => { let b = strip(PERCH); if (!v.spot) b = b.replace(SPOT, ""); if (!v.band) b = b.replace(BAND, "");
  // The glasses go on top of the head, after the eye.
  return `<g transform="translate(${FX} ${FY}) scale(${K})">${b}${glasses(v.arm)}</g>`; };
const leaf = (x, y, r) => `<path d="M${x} ${y} q22 -26 46 -8 q-22 24 -46 8 Z" fill="${C.chestnut}" transform="rotate(${r} ${x} ${y})"/>`;
const panel = (v) => `
  <rect width="${PW}" height="${PH}" fill="#E3EAED"/>
  ${v.sun ? `<circle cx="120" cy="96" r="38" fill="${C.buff}" opacity=".85"/>` : ""}
  <image href="${skyline}" x="-120" y="${PH - 230}" width="1000" height="231"/>
  <path d="M-10 ${FY + 14} C 200 ${FY - 6}, 520 ${FY + 18}, ${PW + 10} ${FY - 10}" stroke="${C.deep}" stroke-width="18" fill="none" stroke-linecap="round"/>
  <path d="M600 ${FY + 2} q40 -30 90 -50" stroke="${C.deep}" stroke-width="9" fill="none" stroke-linecap="round"/>
  ${leaf(170, FY + 4, -20)}${leaf(250, FY + 8, 160)}${v.leaf ? leaf(660, FY - 28, -40) : ""}${leaf(700, FY - 40, 150)}
  ${bird(v)}
  <rect width="${PW}" height="${PH}" rx="18" fill="none" stroke="${C.line}" stroke-width="4"/>`;
const ALL = { sun: 1, leaf: 1, band: 1, spot: 1, arm: 1 };
const B = { sun: 0, leaf: 0, band: 0, spot: 0, arm: 0 };
// Where each difference is, inside a panel, in reveal order (easy to hard).
const [bx, by] = at(-27, 34), [sx, sy] = at(20, -96), [ax, ay] = at(-10, -188);
const DIFFS = [[120, 96, 56], [682, FY - 38, 52], [bx, by, 50], [sx, sy, 40], [ax, ay, 44]];

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Spot the difference</title><style>
@font-face{font-family:'DM Serif Display';src:url(${font("dm-serif-display/files/dm-serif-display-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:400;src:url(${font("poppins/files/poppins-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:600;src:url(${font("poppins/files/poppins-latin-600-normal.woff2")})}
body{margin:0}p{margin:0}
#f{width:1080px;height:1920px;position:relative;overflow:hidden;background:${C.cream}}
.abs{position:absolute}
.top{left:120px;right:180px;text-align:center}
#msg{position:absolute;inset:0;background:${C.cream};opacity:0}
#end{position:absolute;inset:0;background:${C.cream};opacity:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 180px 0 120px}
#cov{position:absolute;inset:0;background:${C.cream};display:none}
</style></head><body><div id="f">
<p class="abs top" style="top:280px;font-family:'DM Serif Display';font-size:66px;color:${C.navy}">Spot the 5 differences.</p>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920">
  <rect x="${PX + 90}" y="398" width="${PW - 90}" height="12" rx="6" fill="${C.line}"/>
  <rect x="${PX + 90}" y="398" width="${PW - 90}" height="12" rx="6" fill="${C.chestnut}" id="bar"/>
  <circle cx="${PX + 34}" cy="404" r="34" fill="${C.navy}"/>
  <text x="${PX + 34}" y="417" text-anchor="middle" font-family="Poppins" font-weight="600" font-size="36" fill="${C.cream}" id="cd">${COUNT}</text>
  <svg x="${PX}" y="${AY}" width="${PW}" height="${PH}" overflow="hidden">${panel(ALL)}</svg>
  <svg x="${PX}" y="${BY}" width="${PW}" height="${PH}" overflow="hidden">${panel(B)}</svg>
  ${[AY, BY].map((y) => DIFFS.map(([x, dy, r], i) => `<circle class="ring r${i}" cx="${PX + x}" cy="${y + dy}" r="${r}" fill="none" stroke="${C.chestnut}" stroke-width="8" opacity="0"/>`).join("")).join("")}
</svg>
<p class="abs" id="found" style="left:120px;right:180px;top:1440px;text-align:center;font-family:Poppins;font-weight:600;font-size:38px;color:${C.chestnut};opacity:0">0 of 5</p>
<div id="msg">
<p class="abs top" id="m1" style="top:640px;font-family:'DM Serif Display';font-size:100px;color:${C.navy}">Got all 5?</p>
<p class="abs top" id="m2" style="top:820px;font-family:'DM Serif Display';font-size:62px;line-height:1.15;color:${C.navy};opacity:0">With an eye for detail like that, you could be <span style="color:${C.chestnut}">great in eye care.</span></p>
<p class="abs top" id="m3" style="top:1130px;font-family:Poppins;font-size:36px;line-height:1.4;color:${C.slate};opacity:0">Opticians, assistants, optometrists and more, on Kestrel Eye Care Jobs.</p>
</div>
<div id="end">
<img src="${brand("kestrel-lockup-full.svg")}" alt="" style="width:780px;display:block">
<p id="e1" style="font-family:'DM Serif Display';font-size:58px;color:${C.navy};margin-top:80px">Opening early 2027.</p>
<p id="e2" style="font-family:Poppins;font-weight:600;font-size:40px;line-height:1.45;color:${C.chestnut};margin-top:40px">Pre launch is open: link in bio</p>
</div>
<div id="cov">
<p class="abs top" style="top:430px;font-family:'DM Serif Display';font-size:112px;line-height:1.05;color:${C.navy}">Spot the<br>difference.</p>
<svg class="abs" style="left:0;top:0" width="1080" height="1920">
  <g transform="translate(330 1180) scale(1.15)">${strip(PERCH)}${glasses(1)}</g>
  <g transform="translate(700 1180) scale(1.15)">${strip(PERCH).replace(SPOT, "")}${glasses(0)}</g></svg>
<p class="abs top" style="top:1300px;font-family:Poppins;font-size:40px;color:${C.slate}">Can you find all 5?</p>
</div>
</div>
<script>
const T = ${JSON.stringify(T)}, COUNT = ${COUNT};
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const out = (x) => 1 - Math.pow(1 - x, 3);
const back = (x) => { const c = 1.6; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const el = (id) => document.getElementById(id);
window.render = (t) => {
  const left = t < T.start ? COUNT : Math.max(0, Math.ceil(T.zero - t - 1e-6));
  el("cd").textContent = String(left);
  el("bar").setAttribute("width", String(${PW - 90} * (1 - span(t, T.start, T.zero))));
  let n = 0;
  for (let i = 0; i < 5; i++) {
    const a = T.reveal + i * T.gap, v = span(t, a, a + 0.3); if (t >= a) n++;
    document.querySelectorAll(".r" + i).forEach((c) => { c.setAttribute("opacity", String(v)); c.style.transformBox = "fill-box"; c.style.transformOrigin = "center"; c.style.transform = "scale(" + back(v) + ")"; });
  }
  el("found").textContent = n + " of 5"; el("found").style.opacity = out(span(t, T.reveal, T.reveal + 0.3));
  el("msg").style.opacity = span(t, T.msg - 0.3, T.msg);
  const show = (id, a) => { const v = out(span(t, a, a + 0.45)); el(id).style.opacity = v; el(id).style.transform = "translateY(" + 18 * (1 - v) + "px)"; };
  show("m1", T.msg); show("m2", T.msg2); show("m3", T.msg2 + 0.9);
  el("end").style.opacity = span(t, T.end, T.end + 0.4);
  show("e1", T.end + 0.5); show("e2", T.end + 1.1);
};
window.cover = () => { window.render(0); el("cov").style.display = "block"; };
</script></body></html>`;

const file = join(OUT, "spot-reel.html");
writeFileSync(file, html);
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await tab.goto(pathToFileURL(file).href);
await tab.evaluate(() => document.fonts.ready);
await tab.waitForTimeout(300);
const frame = tab.locator("#f");
if (process.env.STILLS) {
  for (const t of [0.3, 6, 15.6, 18.6, 20.8]) {
    await tab.evaluate((x) => window.render(x), t);
    await frame.screenshot({ path: join(process.env.STILLS, `sp-${String(t).replace(".", "-")}.jpg`), type: "jpeg", quality: 80 });
  }
  await tab.evaluate(() => window.cover());
  await frame.screenshot({ path: join(process.env.STILLS, `sp-z-cover.jpg`), type: "jpeg", quality: 80 });
  if (process.env.STILLS_ONLY) { await browser.close(); process.exit(0); }
  await tab.goto(pathToFileURL(file).href); await tab.evaluate(() => document.fonts.ready);
}
const mp4 = join(OUT, "spot-reel.mp4"), silent = join(OUT, "spot-reel.silent.mp4");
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
await frame.screenshot({ path: join(OUT, "spot-reel-cover.jpg"), type: "jpeg", quality: 92 });
await browser.close();

// The sound track: a soft tick each second, a soft pop for each circle, the kestrel call at the logo.
const SR = 44100;
const pcm = (f) => { const b = execFileSync("ffmpeg", ["-loglevel", "error", "-i", f, "-f", "s16le", "-ac", "1", "-ar", String(SR), "-"], { maxBuffer: 1 << 26 }); const a = new Float32Array(b.length / 2); for (let i = 0; i < a.length; i++) a[i] = b.readInt16LE(i * 2) / 32768; return a; };
const tick = pcm(join(AUDIO, "wheel-tick.wav")), call = pcm(join(AUDIO, "kestrel-call.wav"));
const pop = new Float32Array(Math.round(SR * 0.16)); { let ph = 0; for (let i = 0; i < pop.length; i++) { const x = i / pop.length, f = 300 + 600 * x; ph += 2 * Math.PI * f / SR; pop[i] = 0.25 * Math.sin(ph) * Math.min(1, i / (SR * 0.004)) * Math.pow(1 - x, 2); } }
const track = new Float32Array(Math.round(SR * SECONDS));
const add = (src, at, g = 1) => { const s = Math.round(at * SR); for (let i = 0; i < src.length && s + i < track.length; i++) track[s + i] += g * src[i]; };
for (let k = 0; k < COUNT; k++) add(tick, T.start + k, 0.45);
for (let i = 0; i < 5; i++) add(pop, T.reveal + i * T.gap);
add(call, T.end);
const wavBuf = Buffer.alloc(44 + track.length * 2);
wavBuf.write("RIFF", 0); wavBuf.writeUInt32LE(36 + track.length * 2, 4); wavBuf.write("WAVE", 8); wavBuf.write("fmt ", 12); wavBuf.writeUInt32LE(16, 16);
wavBuf.writeUInt16LE(1, 20); wavBuf.writeUInt16LE(1, 22); wavBuf.writeUInt32LE(SR, 24); wavBuf.writeUInt32LE(SR * 2, 28); wavBuf.writeUInt16LE(2, 32); wavBuf.writeUInt16LE(16, 34);
wavBuf.write("data", 36); wavBuf.writeUInt32LE(track.length * 2, 40);
for (let i = 0; i < track.length; i++) wavBuf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, track[i])) * 32767), 44 + i * 2);
const wavFile = join(OUT, "spot-reel.track.wav"); writeFileSync(wavFile, wavBuf);
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", silent, "-i", wavFile, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "128k", "-ac", "2", "-shortest", "-movflags", "+faststart", mp4]);
unlinkSync(silent); unlinkSync(wavFile);
console.log(`Built ${mp4} (circles from ${T.reveal} s, logo at ${T.end} s)`);
