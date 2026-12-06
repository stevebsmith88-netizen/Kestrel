// "Spin the wheel" Reel (Steve, 6th December 2026), game Reels 8 of 8, for candidates. The kestrel stands on the wheel's pointer,
// pushes the wheel, and it settles on Optician on "If you could read my mind". The card tells the role's story: what you'd do, and
// the typical pay in Nova Scotia, $30.00 an hour, Job Bank's median (lib/pay-benchmark-data.ts). "You shouldn't have to."
// Song: If You Could Read My Mind (Gordon Lightfoot, Canadian), Steve's recording and transcript: the singing starts at 9.9 s,
// "What a tale my thoughts could tell" at about 13 s, "Just like an old time movie" at 17.2 s.
// Sound: this build makes the Reel's own sound track: a tick each time a peg passes the pointer, the ding when the wheel settles, and
// the kestrel call at the logo (audio/wheel-tick.wav, audio/wheel-ding.wav, audio/kestrel-call.wav). So it is NOT in the table in
// ../audio/add-kestrel-call.mjs, which would replace this track with the call alone.
// Run from the repo root: node design/social-and-merch/instagram-guides/build-wheel-reel.mjs
// 1080 x 1920, 30 frames a second, 25.5 seconds. Needs ffmpeg. The cover is its own simple design.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"); // the copy already installed on the machine
import { spawn, execFileSync } from "node:child_process";
import { writeFileSync, readFileSync, renameSync, unlinkSync } from "node:fs";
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
const SECONDS = 25.5;
// The wheel: 8 segments clockwise from the top; Optician first so it ends under the pointer, Practice manager just before it.
const SEGS = [["Optician"], ["Practice", "manager"], ["Front desk"], ["Optometric", "technician"], ["Optometrist"], ["Supplier", "sales rep"], ["Patient care"], ["Optometric", "assistant"]];
const FILL = [C.chestnut, C.navy, C.buff, C.soft, C.deep, C.navy, C.buff, C.soft];
const INK = [C.cream, C.cream, C.navy, C.cream, C.cream, C.cream, C.navy, C.cream];
const WX = 510, WY = 1010, R = 330;
const T = { title: 0.3, push: 1.1, spin: 1.3, land: 9.9, card: 13.0, line: 16.0, end: 20.6 };
const R0 = 157, R1 = 1440; // degrees: where the wheel starts, and 4 full turns, so Optician sits under the pointer
export const LOGO_AT = T.end;
// The wheel's angle at time t: an even slow down from the push to a stop on the line.
const angle = (t) => { const k = Math.max(0, Math.min(1, (t - T.spin) / (T.land - T.spin))); return R0 + (R1 - R0) * (1 - (1 - k) * (1 - k)); };
// Pegs every 15 degrees, offset 7.5, so the wheel stops halfway between 2 pegs. A tick each time 1 passes the pointer.
const TICKS = []; { let last = Math.floor((angle(0) - 7.5) / 15); for (let t = 0; t <= T.land; t += 1 / 4000) { const k = Math.floor((angle(t) - 7.5) / 15); if (k > last) { last = k; TICKS.push(t); } } }

const rad = (d) => (d * Math.PI) / 180;
const pt = (r, d) => [WX + r * Math.sin(rad(d)), WY - r * Math.cos(rad(d))];
const wedge = (i) => { const a = i * 45 - 22.5, b = a + 45, [x1, y1] = pt(R, a), [x2, y2] = pt(R, b);
  return `<path d="M${WX} ${WY} L${x1} ${y1} A${R} ${R} 0 0 1 ${x2} ${y2} Z" fill="${FILL[i]}"/>`; };
const label = (i) => { const lines = SEGS[i], d = i * 45; // text runs along the radius, reading outwards
  return `<g transform="rotate(${d - 90} ${WX} ${WY})">${lines.map((l, j) => `<text x="${WX + 190}" y="${WY + 9 + (j - (lines.length - 1) / 2) * 30}" text-anchor="middle" font-family="Poppins" font-weight="600" font-size="25" fill="${INK[i]}">${l}</text>`).join("")}</g>`; };
const WHEEL = `<circle cx="${WX}" cy="${WY}" r="${R + 22}" fill="${C.navy}" stroke="${C.chestnut}" stroke-width="10"/>
  ${SEGS.map((_, i) => wedge(i)).join("")}${SEGS.map((_, i) => label(i)).join("")}
  ${Array.from({ length: 24 }, (_, k) => { const [x, y] = pt(R + 8, 22.5 + 15 * k); return `<circle cx="${x}" cy="${y}" r="7" fill="${C.cream}"/>`; }).join("")}
  <circle cx="${WX}" cy="${WY}" r="44" fill="${C.cream}" stroke="${C.chestnut}" stroke-width="8"/>`;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Spin the wheel</title><style>
@font-face{font-family:'DM Serif Display';src:url(${font("dm-serif-display/files/dm-serif-display-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:400;src:url(${font("poppins/files/poppins-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:600;src:url(${font("poppins/files/poppins-latin-600-normal.woff2")})}
body{margin:0}p{margin:0}
#f{width:1080px;height:1920px;position:relative;overflow:hidden;background:${C.dark}}
.abs{position:absolute}
.head{left:120px;right:180px;top:280px;font-family:'DM Serif Display';font-size:68px;line-height:1.06;color:${C.cream};opacity:0}
#card{left:170px;width:680px;top:700px;box-sizing:border-box;padding:44px 48px;background:${C.paper};border:8px solid ${C.chestnut};border-radius:26px;opacity:0;transform-origin:340px 0}
.k{font-family:Poppins;font-weight:600;font-size:22px;letter-spacing:.16em;color:${C.chestnut}}
#end{position:absolute;inset:0;background:${C.cream};opacity:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 80px}
#cov{position:absolute;inset:0;background:${C.dark};display:none}
</style></head><body><div id="f">
<p class="abs head" id="h1">Spin for your <span style="color:${C.buff}">next role.</span></p>
<p class="abs head" id="h2">Can&apos;t read a <span style="color:${C.buff}">job ad&apos;s mind?</span></p>
<p class="abs head" id="h3">You shouldn&apos;t <span style="color:${C.buff}">have to.</span></p>
<p class="abs" id="sub" style="left:120px;right:180px;top:380px;font-family:Poppins;font-size:32px;line-height:1.35;color:${C.mist};opacity:0">Every job on Kestrel Eye Care Jobs shows its pay.</p>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920">
  <g id="wheel">${WHEEL}</g>
  <g id="flap"><path d="M${WX - 26} ${WY - R - 70} h52 l-26 64 Z" fill="${C.cream}" stroke="${C.chestnut}" stroke-width="6" stroke-linejoin="round"/></g>
  <rect x="${WX - 40}" y="${WY - R - 84}" width="80" height="22" rx="8" fill="${C.chestnut}"/>
  <g id="bird">${PERCH}</g>
</svg>
<div class="abs" id="card">
  <p class="k">OPTICIAN · NOVA SCOTIA</p>
  <p style="font-family:'DM Serif Display';font-size:64px;color:${C.navy};margin-top:10px">Optician</p>
  <p class="k" style="margin-top:26px;color:${C.slate}">WHAT YOU&apos;D DO</p>
  <p style="font-family:Poppins;font-size:30px;line-height:1.4;color:${C.navy};margin-top:8px">Help patients choose frames, fit and adjust glasses and contact lenses, and explain lens options.</p>
  <p class="k" style="margin-top:30px;color:${C.slate}">TYPICAL PAY</p>
  <p style="font-family:'DM Serif Display';font-size:82px;line-height:1.05;color:${C.chestnut};margin-top:6px">$30.00 an hour</p>
  <p style="font-family:Poppins;font-size:24px;color:${C.slate};margin-top:8px">Job Bank median for opticians in Nova Scotia</p>
</div>
<div id="end">
<img src="${brand("kestrel-lockup-full.svg")}" alt="" style="width:820px;display:block">
<p id="e1" style="font-family:'DM Serif Display';font-size:60px;color:${C.navy};margin-top:80px">Every job shows its pay.</p>
<p id="e2" style="font-family:Poppins;font-weight:600;font-size:40px;line-height:1.45;color:${C.chestnut};margin-top:40px">Pre launch is open: link in bio</p>
</div>
<div id="cov">
<p class="abs" style="left:120px;right:120px;top:290px;text-align:center;font-family:'DM Serif Display';font-size:96px;line-height:1.04;color:${C.cream}">Spin for your<br><span style="color:${C.buff}">next role?</span></p>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><g transform="translate(30 60)">
  <g transform="rotate(-20 ${WX} ${WY})">${WHEEL}</g>
  <path d="M${WX - 26} ${WY - R - 70} h52 l-26 64 Z" fill="${C.cream}" stroke="${C.chestnut}" stroke-width="6" stroke-linejoin="round"/>
  <rect x="${WX - 40}" y="${WY - R - 84}" width="80" height="22" rx="8" fill="${C.chestnut}"/></g></svg>
</div>
</div>
<script>
const T = ${JSON.stringify(T)}, R0 = ${R0}, R1 = ${R1}, TICKS = ${JSON.stringify(TICKS)}, WX = ${WX}, WY = ${WY}, RR = ${R};
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const out = (x) => 1 - Math.pow(1 - x, 3);
const back = (x) => { const c = 1.5; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const el = (id) => document.getElementById(id);
const angle = (t) => { const k = clamp((t - T.spin) / (T.land - T.spin)); return R0 + (R1 - R0) * (1 - (1 - k) * (1 - k)); };
window.render = (t) => {
  const fade = (id, a, gone) => { const v = out(span(t, a, a + 0.4)); el(id).style.opacity = v * (1 - span(t, gone - 0.25, gone)); el(id).style.transform = "translateY(" + 16 * (1 - v) + "px)"; };
  fade("h1", T.title, T.land); fade("h2", T.land, T.line); fade("h3", T.line, T.end); fade("sub", T.line + 0.6, T.end);
  el("wheel").setAttribute("transform", "rotate(" + angle(t) + " " + WX + " " + WY + ")");
  // The pointer's flapper kicks on each tick and springs back; the kestrel bobs with it.
  let last = -9; for (const x of TICKS) { if (x <= t) last = x; else break; }
  const kick = Math.exp(-(t - last) / 0.05) * (t - last < 0.3 ? 1 : 0);
  el("flap").setAttribute("transform", "rotate(" + (-16 * kick) + " " + WX + " " + (WY - RR - 70) + ")");
  // The kestrel: leans in to push the wheel, bobs on the ticks, hops when it lands, then steps aside for the card.
  const push = Math.sin(Math.PI * span(t, T.push - 0.3, T.spin + 0.3));
  const hop = 40 * Math.abs(Math.sin(Math.PI * span(t, T.land, T.land + 0.8) * 2)) * (t < T.land + 0.8 ? 1 : 0);
  el("bird").setAttribute("transform", "translate(" + WX + " " + (WY - RR - 84 - 5 * kick - hop) + ") scale(0.72) rotate(" + (24 * push) + " 0 -100)");
  // The card: opens from the top of the wheel on "what a tale", the wheel and kestrel dim behind it.
  const c = span(t, T.card, T.card + 0.6), cd = el("card");
  cd.style.opacity = clamp(c * 3) * (t < T.end ? 1 : 0); cd.style.transform = "scale(" + (0.3 + 0.7 * back(c)) + ")";
  const dim = 1 - 0.75 * span(t, T.card, T.card + 0.5);
  el("wheel").style.opacity = dim; el("bird").style.opacity = dim; el("flap").style.opacity = dim;
  el("end").style.opacity = span(t, T.end, T.end + 0.4);
  const show = (id, a) => { const v = out(span(t, a, a + 0.45)); el(id).style.opacity = v; el(id).style.transform = "translateY(" + 18 * (1 - v) + "px)"; };
  show("e1", T.end + 0.5); show("e2", T.end + 1.1);
};
window.cover = () => { window.render(0); el("bird").style.opacity = 0; el("cov").style.display = "block"; };
</script></body></html>`;

const file = join(OUT, "wheel-reel.html");
writeFileSync(file, html);
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await tab.goto(pathToFileURL(file).href);
await tab.evaluate(() => document.fonts.ready);
await tab.waitForTimeout(300);
const frame = tab.locator("#f");
if (process.env.STILLS) {
  for (const t of [0.8, 1.2, 4.0, 9.0, 10.2, 13.3, 15.0, 17.5, 22.5]) {
    await tab.evaluate((x) => window.render(x), t);
    await frame.screenshot({ path: join(process.env.STILLS, `wl-${String(t).replace(".", "-")}.jpg`), type: "jpeg", quality: 80 });
  }
  await tab.evaluate(() => window.cover());
  await frame.screenshot({ path: join(process.env.STILLS, `wl-z-cover.jpg`), type: "jpeg", quality: 80 });
  if (process.env.STILLS_ONLY) { await browser.close(); process.exit(0); }
  await tab.goto(pathToFileURL(file).href); await tab.evaluate(() => document.fonts.ready);
}
const mp4 = join(OUT, "wheel-reel.mp4"), silent = join(OUT, "wheel-reel.silent.mp4");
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
await frame.screenshot({ path: join(OUT, "wheel-reel-cover.jpg"), type: "jpeg", quality: 92 });
await browser.close();

// The sound track: ticks (a touch quieter as the wheel slows), the ding as it settles, the kestrel call at the logo.
const SR = 44100;
const pcm = (f) => { const b = execFileSync("ffmpeg", ["-loglevel", "error", "-i", f, "-f", "s16le", "-ac", "1", "-ar", String(SR), "-"], { maxBuffer: 1 << 26 }); const a = new Float32Array(b.length / 2); for (let i = 0; i < a.length; i++) a[i] = b.readInt16LE(i * 2) / 32768; return a; };
const tick = pcm(join(AUDIO, "wheel-tick.wav")), ding = pcm(join(AUDIO, "wheel-ding.wav")), call = pcm(join(AUDIO, "kestrel-call.wav"));
const track = new Float32Array(Math.round(SR * SECONDS));
const add = (src, at, g = 1) => { const s = Math.round(at * SR); for (let i = 0; i < src.length && s + i < track.length; i++) track[s + i] += g * src[i]; };
TICKS.forEach((x, i) => add(tick, x, 1 - 0.25 * (i / TICKS.length)));
add(ding, T.land + 0.05);
add(call, T.end);
const wavBuf = Buffer.alloc(44 + track.length * 2);
wavBuf.write("RIFF", 0); wavBuf.writeUInt32LE(36 + track.length * 2, 4); wavBuf.write("WAVE", 8); wavBuf.write("fmt ", 12); wavBuf.writeUInt32LE(16, 16);
wavBuf.writeUInt16LE(1, 20); wavBuf.writeUInt16LE(1, 22); wavBuf.writeUInt32LE(SR, 24); wavBuf.writeUInt32LE(SR * 2, 28); wavBuf.writeUInt16LE(2, 32); wavBuf.writeUInt16LE(16, 34);
wavBuf.write("data", 36); wavBuf.writeUInt32LE(track.length * 2, 40);
for (let i = 0; i < track.length; i++) wavBuf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, track[i])) * 32767), 44 + i * 2);
const wavFile = join(OUT, "wheel-reel.track.wav"); writeFileSync(wavFile, wavBuf);
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", silent, "-i", wavFile, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "128k", "-ac", "2", "-shortest", "-movflags", "+faststart", mp4]);
unlinkSync(silent); unlinkSync(wavFile);
console.log(`Built ${mp4} (${TICKS.length} ticks, lands at ${T.land} s, logo at ${T.end} s)`);
