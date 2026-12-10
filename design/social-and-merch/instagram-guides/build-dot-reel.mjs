// "Stare at the dot" Reel (Steve, 10th December 2026), option A of docs/marketing/reel-ideas-2026-12-10.md, for candidates.
// A navy dot on cream and an 8 second countdown. At 0 the kestrel rises from the bottom and its eye lands exactly on the dot: the dot
// was its pupil all along. It tilts its head, the camera zooms into the eye, which reflects a blur of job ad clichés, then "That glazed
// over feeling after your 50th job ad? We see it too." and "Every job on Kestrel Eye Care Jobs shows its pay."
// Gentle on purpose: no flashing and no loud jump scare, only a soft pop.
// Sound: this build makes the Reel's own track (a soft tick each second, a pop, a whoosh into the eye, the kestrel call at the logo),
// all made by Kestrel, so it is NOT in the table in ../audio/add-kestrel-call.mjs. Steve can add a song quietly in Instagram if wanted.
// Run from the repo root: node design/social-and-merch/instagram-guides/build-dot-reel.mjs
// 1080 x 1920, 30 frames a second, 19.5 seconds. Needs ffmpeg. The cover is its own simple design.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"); // the copy already installed on the machine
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
const C = { navy: "#1B2B4B", dark: "#121D33", chestnut: "#A4502C", deep: "#8C4024", cream: "#F7F1E6", paper: "#FBF8F2", line: "#E3D9C8", buff: "#D8B48A", slate: "#5A6672", mist: "#DCE3E6", soft: "#2B3F5F" };
const FPS = 30;
const SECONDS = 19.5;
// The dot, and the kestrel scaled so its pupil (radius 7 in kestrel-bird-side.mjs, at 28, -192 from its feet) is exactly the dot.
const DX = 540, DY = 900, DR = 40, S = DR / 7, EX = 28, EY = -192;
const T = { start: 0.4, zero: 8.4, rise: 8.7, arrive: 9.6, tilt: 9.6, zoom: 10.2, zoomed: 11.6, line: 11.6, pay: 13.5, end: 15.5 };
const ZOOM = 10;
export const LOGO_AT = T.end;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Stare at the dot</title><style>
@font-face{font-family:'DM Serif Display';src:url(${font("dm-serif-display/files/dm-serif-display-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:400;src:url(${font("poppins/files/poppins-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:600;src:url(${font("poppins/files/poppins-latin-600-normal.woff2")})}
body{margin:0}p{margin:0}
#f{width:1080px;height:1920px;position:relative;overflow:hidden;background:${C.cream}}
.abs{position:absolute}
.top{left:120px;right:120px;text-align:center}
#cd{left:0;right:0;top:1080px;text-align:center;font-family:'DM Serif Display';font-size:170px;line-height:1;color:${C.chestnut}}
#bird{filter:drop-shadow(0 0 3px rgba(27,43,75,.45)) drop-shadow(0 10px 24px rgba(27,43,75,.18))}
#refl{left:${DX - 330}px;top:${DY - 330}px;width:660px;height:660px;border-radius:50%;overflow:hidden;opacity:0}
#refl p{position:absolute;font-family:Poppins;font-weight:600;color:${C.mist};white-space:nowrap;filter:blur(2.4px)}
#msg{left:220px;right:220px;top:${DY + 40}px;text-align:center;font-family:'DM Serif Display';font-size:60px;line-height:1.12;color:${C.cream};opacity:0}
#pay{position:absolute;inset:0;background:${C.cream};opacity:0}
#end{position:absolute;inset:0;background:${C.cream};opacity:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 80px}
#cov{position:absolute;inset:0;background:${C.cream};display:none}
</style></head><body><div id="f">
<p class="abs top" id="h1" style="top:330px;font-family:'DM Serif Display';font-size:92px;color:${C.navy}">Stare at the dot.</p>
<p class="abs top" id="h2" style="top:460px;font-family:Poppins;font-size:44px;color:${C.slate}">Don&apos;t blink.</p>
<p class="abs top" id="h3" style="top:460px;font-family:Poppins;font-size:44px;color:${C.slate};opacity:0">Keep staring.</p>
<p class="abs top" id="h4" style="top:460px;font-family:Poppins;font-size:44px;color:${C.slate};opacity:0">Almost...</p>
<p class="abs" id="cd">8</p>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920">
  <circle cx="${DX}" cy="${DY}" r="120" fill="none" stroke="${C.line}" stroke-width="10" id="track"/>
  <circle cx="${DX}" cy="${DY}" r="120" fill="none" stroke="${C.chestnut}" stroke-width="10" stroke-linecap="round" id="ring"
    stroke-dasharray="${2 * Math.PI * 120}" transform="rotate(-90 ${DX} ${DY})"/>
  <g id="cam"><g id="tilt"><g id="rise"><g id="bird" transform="translate(${DX - EX * S} ${DY - EY * S}) scale(${S})">${PERCH}</g></g></g></g>
  <circle cx="${DX}" cy="${DY}" r="${DR}" fill="${C.navy}" id="dot"/>
</svg>
<div class="abs" id="refl">
  <p style="left:80px;top:150px;font-size:44px;transform:rotate(-8deg)">Competitive pay.</p>
  <p style="left:200px;top:240px;font-size:34px;transform:rotate(-4deg)">Fast paced.</p>
  <p style="left:60px;top:330px;font-size:52px;transform:rotate(2deg)">DOE.</p>
  <p style="left:250px;top:400px;font-size:38px;transform:rotate(6deg)">Rockstar wanted.</p>
  <p style="left:110px;top:480px;font-size:30px;transform:rotate(9deg)">Wear many hats.</p>
</div>
<p class="abs" id="msg">That glazed over feeling after your 50th job ad?<span id="see" style="display:block;color:${C.buff};margin-top:26px;opacity:0">We see it too.</span></p>
<div id="pay"><p class="abs" style="left:120px;right:180px;top:700px;font-family:'DM Serif Display';font-size:82px;line-height:1.1;color:${C.navy}">Every job on Kestrel Eye Care Jobs <span style="color:${C.chestnut}">shows its pay.</span></p>
<p class="abs" id="pay2" style="left:120px;right:180px;top:1060px;font-family:Poppins;font-size:36px;line-height:1.4;color:${C.slate};opacity:0">So you can see what matters, before your eyes glaze over.</p></div>
<div id="end">
<img src="${brand("kestrel-lockup-full.svg")}" alt="" style="width:820px;display:block">
<p id="e1" style="font-family:'DM Serif Display';font-size:60px;color:${C.navy};margin-top:80px">Opening early 2027.</p>
<p id="e2" style="font-family:Poppins;font-weight:600;font-size:40px;line-height:1.45;color:${C.chestnut};margin-top:40px">Pre launch is open: link in bio</p>
</div>
<div id="cov">
<p class="abs top" style="top:520px;font-family:'DM Serif Display';font-size:108px;line-height:1.05;color:${C.navy}">Stare at<br>the dot.</p>
<svg class="abs" style="left:0;top:0" width="1080" height="1920">
  <circle cx="${DX}" cy="1060" r="120" fill="none" stroke="${C.chestnut}" stroke-width="10"/>
  <circle cx="${DX}" cy="1060" r="${DR}" fill="${C.navy}"/></svg>
<p class="abs top" style="top:1260px;font-family:Poppins;font-size:40px;color:${C.slate}">Don&apos;t blink.</p>
</div>
</div>
<script>
const T = ${JSON.stringify(T)}, DX = ${DX}, DY = ${DY}, ZOOM = ${ZOOM}, CIRC = ${2 * Math.PI * 120};
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const out = (x) => 1 - Math.pow(1 - x, 3);
const inout = (x) => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const back = (x) => { const c = 1.4; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const el = (id) => document.getElementById(id);
window.render = (t) => {
  // The countdown: 8 at 0.4 s, down to 0 at 8.4 s, the ring draining with it.
  const left = Math.max(0, Math.ceil(T.zero - t - 1e-6) - (t < T.start ? 0 : 0));
  el("cd").textContent = t < T.start ? "8" : String(Math.min(8, left));
  const tick = t >= T.start && t < T.zero ? (t - T.start) % 1 : 1;
  el("cd").style.transform = "scale(" + (1 + 0.08 * Math.exp(-tick / 0.12)) + ")";
  el("ring").setAttribute("stroke-dashoffset", String(CIRC * span(t, T.start, T.zero)));
  const quiet = 1 - span(t, T.rise, T.rise + 0.3);
  for (const id of ["cd", "ring", "track", "h1"]) el(id).style.opacity = quiet;
  el("h2").style.opacity = (t < T.start + 3 ? 1 : 0) * quiet;
  el("h3").style.opacity = (t >= T.start + 3 && t < T.start + 6 ? 1 : 0) * quiet;
  el("h4").style.opacity = (t >= T.start + 6 ? 1 : 0) * quiet;
  // The kestrel rises from the bottom; its pupil meets the dot, then the dot is hidden (they are the same).
  const r = back(span(t, T.rise, T.arrive));
  el("rise").setAttribute("transform", "translate(0 " + (1300 * (1 - r)) + ")");
  el("dot").style.opacity = t < T.arrive ? 1 : 0;
  // Head tilt about the eye, then the zoom into the eye.
  const tl = out(span(t, T.tilt, T.tilt + 0.5)), wob = Math.sin(Math.PI * span(t, T.tilt + 0.5, T.zoom)) * 3;
  el("tilt").setAttribute("transform", "rotate(" + (-14 * tl + wob) + " " + DX + " " + DY + ")");
  const z = Math.pow(ZOOM, inout(span(t, T.zoom, T.zoomed)));
  el("cam").setAttribute("transform", "translate(" + DX + " " + DY + ") scale(" + z + ") translate(" + (-DX) + " " + (-DY) + ")");
  // In the eye: the blurred job ad words, then the line over them.
  const rf = span(t, T.zoomed - 0.5, T.zoomed + 0.3);
  el("refl").style.opacity = 0.6 * rf * (1 - 0.6 * span(t, T.line + 0.3, T.line + 0.8));
  el("refl").style.transform = "rotate(" + (-14 * tl) + "deg) scale(" + (0.85 + 0.15 * rf) + ")";
  const m = out(span(t, T.line + 0.2, T.line + 0.7)); el("msg").style.opacity = m; el("msg").style.transform = "translateY(" + 16 * (1 - m) + "px)";
  el("see").style.opacity = out(span(t, T.line + 1.0, T.line + 1.4));
  const p = span(t, T.pay - 0.3, T.pay); el("pay").style.opacity = p;
  el("pay2").style.opacity = out(span(t, T.pay + 0.7, T.pay + 1.1));
  el("end").style.opacity = span(t, T.end, T.end + 0.4);
  const show = (id, a) => { const v = out(span(t, a, a + 0.45)); el(id).style.opacity = v; el(id).style.transform = "translateY(" + 18 * (1 - v) + "px)"; };
  show("e1", T.end + 0.5); show("e2", T.end + 1.1);
};
window.cover = () => { window.render(0); el("cov").style.display = "block"; };
</script></body></html>`;

const file = join(OUT, "dot-reel.html");
writeFileSync(file, html);
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await tab.goto(pathToFileURL(file).href);
await tab.evaluate(() => document.fonts.ready);
await tab.waitForTimeout(300);
const frame = tab.locator("#f");
if (process.env.STILLS) {
  for (const t of [0.2, 2.0, 4.0, 7.0, 8.5, 9.1, 9.7, 10.2, 10.9, 12.0, 13.2, 14.6, 17.5]) {
    await tab.evaluate((x) => window.render(x), t);
    await frame.screenshot({ path: join(process.env.STILLS, `dt-${String(t).replace(".", "-")}.jpg`), type: "jpeg", quality: 80 });
  }
  await tab.evaluate(() => window.cover());
  await frame.screenshot({ path: join(process.env.STILLS, `dt-z-cover.jpg`), type: "jpeg", quality: 80 });
  if (process.env.STILLS_ONLY) { await browser.close(); process.exit(0); }
  await tab.goto(pathToFileURL(file).href); await tab.evaluate(() => document.fonts.ready);
}
const mp4 = join(OUT, "dot-reel.mp4"), silent = join(OUT, "dot-reel.silent.mp4");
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
await frame.screenshot({ path: join(OUT, "dot-reel-cover.jpg"), type: "jpeg", quality: 92 });
await browser.close();

// The sound track: a soft tick each second of the countdown, a soft pop as the kestrel arrives, a whoosh into the eye, the call.
const SR = 44100;
const pcm = (f) => { const b = execFileSync("ffmpeg", ["-loglevel", "error", "-i", f, "-f", "s16le", "-ac", "1", "-ar", String(SR), "-"], { maxBuffer: 1 << 26 }); const a = new Float32Array(b.length / 2); for (let i = 0; i < a.length; i++) a[i] = b.readInt16LE(i * 2) / 32768; return a; };
const tick = pcm(join(AUDIO, "wheel-tick.wav")), call = pcm(join(AUDIO, "kestrel-call.wav"));
// A soft pop: a short rising sine with a quick fade, about -12 dB.
const pop = new Float32Array(Math.round(SR * 0.16)); { let ph = 0; for (let i = 0; i < pop.length; i++) { const x = i / pop.length, f = 260 + 700 * x; ph += 2 * Math.PI * f / SR; pop[i] = 0.25 * Math.sin(ph) * Math.min(1, i / (SR * 0.004)) * Math.pow(1 - x, 2); } }
// A whoosh: noise through a moving low pass, swelling and fading over 1.3 seconds, about -18 dB.
const whoosh = new Float32Array(Math.round(SR * 1.3)); { let y = 0, seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647 * 2 - 1;
  for (let i = 0; i < whoosh.length; i++) { const x = i / whoosh.length, a = 0.02 + 0.2 * Math.sin(Math.PI * x); y += a * (rnd() - y); whoosh[i] = 0.5 * y * Math.sin(Math.PI * x); } }
const track = new Float32Array(Math.round(SR * SECONDS));
const add = (src, at, g = 1) => { const s = Math.round(at * SR); for (let i = 0; i < src.length && s + i < track.length; i++) track[s + i] += g * src[i]; };
for (let k = 0; k < 8; k++) add(tick, T.start + k, 0.55);
add(pop, T.arrive - 0.05);
add(whoosh, T.zoom - 0.1);
add(call, T.end);
const wavBuf = Buffer.alloc(44 + track.length * 2);
wavBuf.write("RIFF", 0); wavBuf.writeUInt32LE(36 + track.length * 2, 4); wavBuf.write("WAVE", 8); wavBuf.write("fmt ", 12); wavBuf.writeUInt32LE(16, 16);
wavBuf.writeUInt16LE(1, 20); wavBuf.writeUInt16LE(1, 22); wavBuf.writeUInt32LE(SR, 24); wavBuf.writeUInt32LE(SR * 2, 28); wavBuf.writeUInt16LE(2, 32); wavBuf.writeUInt16LE(16, 34);
wavBuf.write("data", 36); wavBuf.writeUInt32LE(track.length * 2, 40);
for (let i = 0; i < track.length; i++) wavBuf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, track[i])) * 32767), 44 + i * 2);
const wavFile = join(OUT, "dot-reel.track.wav"); writeFileSync(wavFile, wavBuf);
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", silent, "-i", wavFile, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "128k", "-ac", "2", "-shortest", "-movflags", "+faststart", mp4]);
unlinkSync(silent); unlinkSync(wavFile);
console.log(`Built ${mp4} (kestrel arrives at ${T.arrive} s, logo at ${T.end} s)`);
