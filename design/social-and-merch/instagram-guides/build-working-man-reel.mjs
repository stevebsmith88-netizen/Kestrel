// "Working man" Reel (Steve, 30th November 2026), Canadian classics series, for candidates: a clinic day on a clock, timed to Working
// Man (Rush), from where the music starts in Steve's recording (about 2.3 s into the file): "I get up at 7… go to work at 9" from the
// start, "no time for livin'" about 3.4 s, "It seems to me" about 7.3 s, "they call me the working man" about 10.5 s, the riff from about
// 14 s. Kestrel jobs show the pay and the type of work (full time, part time, contract, locum), not shifts, so the message is what your
// time is worth. Words on screen are Kestrel's own. Steve adds the song in Instagram. The kestrel call is added at the logo by
// ../audio/add-kestrel-call.mjs. The bird is the illustration, not the logo.
// Run from the repo root: node design/social-and-merch/instagram-guides/build-working-man-reel.mjs
// 1080 x 1920, 30 frames a second, 29 seconds. Needs ffmpeg. The cover is its own simple design.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"); // the copy already installed on the machine
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { PERCH } from "./kestrel-bird-side.mjs";
import { BEAK } from "./kestrel-christmas.mjs";

const ROOT = resolve(".");
const OUT = join(ROOT, "design/social-and-merch/instagram-guides");
const font = (f) => pathToFileURL(join(ROOT, "node_modules/@fontsource", f)).href;
const brand = (f) => pathToFileURL(join(ROOT, "public/brand", f)).href;
// Steve's skyline artwork (public/skyline.png, 2000 x 462), used as is: the Toronto half, along the bottom of the screen, so the kestrel
// can perch on the tip of the CN Tower (at about x 1547, y 10 in the artwork). Steve, 30th November 2026: no more branch.
const SKY = pathToFileURL(join(ROOT, "public/skyline.png")).href, SKX = 1050, SKS = 1080 / (2000 - SKX), SKH = 462 * SKS;
const TIPX = (1547 - SKX) * SKS, TIPY = 1920 - SKH + 10 * SKS;
const C = { navy: "#1B2B4B", chestnut: "#A4502C", deep: "#8C4024", cream: "#F7F1E6", paper: "#FBF8F2", line: "#E3D9C8", buff: "#D8B48A", slate: "#5A6672" };
const FPS = 30;
const SECONDS = 29;
const T = { seven: 0.05, nine: 1.75, spin: 3.4, lived: 7.3, man: 10.5, pay: 14.0, type: 15.8, women: 19.6, fit: 22.4, end: 25.0 };
export const LOGO_AT = T.end;
const CX = 470, CY = 860, R = 240; // the clock
const CARDS = [
  { t: "First patient", at: T.nine + 0.2, x: 600, y: 600, r: 4 },
  { t: "Pre tests", at: T.spin + 0.2, x: 90, y: 640, r: -5 },
  { t: "Fittings", at: T.spin + 1.0, x: 640, y: 960, r: 5 },
  { t: "Lunch at the desk", at: T.spin + 1.8, x: 60, y: 930, r: -3 },
  { t: "Last patient, 6:15", at: T.spin + 2.6, x: 80, y: 1200, r: -3 },
];
const TYPES = ["Full time", "Part time", "Contract", "Locum"];

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Working man</title><style>
@font-face{font-family:'DM Serif Display';src:url(${font("dm-serif-display/files/dm-serif-display-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:600;src:url(${font("poppins/files/poppins-latin-600-normal.woff2")})}
body{margin:0}p{margin:0}
#f{width:1080px;height:1920px;position:relative;overflow:hidden;background:${C.cream}}
.abs{position:absolute}
.head{left:80px;right:180px;top:290px;font-family:'DM Serif Display';font-size:84px;line-height:1.05;color:${C.navy};opacity:0}
.card{position:absolute;padding:18px 26px;background:${C.paper};border:3px solid ${C.line};border-radius:12px;box-shadow:0 12px 24px rgba(27,43,75,.12);font-family:Poppins;font-weight:600;font-size:36px;color:${C.navy};white-space:nowrap;opacity:0}
.chip{display:inline-block;margin:0 16px 18px 0;padding:16px 30px;border-radius:999px;background:${C.paper};border:3px solid ${C.chestnut};font-family:Poppins;font-weight:600;font-size:40px;color:${C.chestnut};opacity:0}
#end{position:absolute;inset:0;background:${C.cream};opacity:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 80px}
#cov{position:absolute;inset:0;background:${C.cream};display:none}
</style></head><body><div id="f">
<p class="abs head" id="h1">A day in <span style="color:${C.deep}">eye care.</span></p>
<p class="abs head" id="h2">Working all the time? <span style="color:${C.deep}">You should at least know what it pays.</span></p>
<div class="abs head" id="h3">Every job on Kestrel <span style="color:${C.deep}">shows its pay,</span>
<p id="h3b" style="font-family:'DM Serif Display';font-size:56px;line-height:1.15;color:${C.navy};margin-top:30px;opacity:0">and the type of work:</p>
<div id="chips" style="margin-top:24px">${TYPES.map((x, i) => `<span class="chip" id="ch${i}">${x}</span>`).join("")}</div></div>
<div class="abs" id="ex" style="left:80px;width:740px;top:840px;padding:40px 44px;box-sizing:border-box;background:${C.paper};border:3px solid ${C.line};border-radius:14px;box-shadow:0 18px 36px rgba(27,43,75,.12);opacity:0">
<p style="position:absolute;right:30px;top:24px;font-family:Poppins;font-weight:600;font-size:24px;letter-spacing:.16em;color:${C.slate}">EXAMPLE</p>
<p style="font-family:'DM Serif Display';font-size:60px;color:${C.navy}">Practice manager</p>
<p style="font-family:Poppins;font-weight:600;font-size:34px;color:${C.slate};margin-top:8px">Full time</p>
<p style="font-family:'DM Serif Display';font-size:56px;color:${C.chestnut};margin-top:18px;white-space:nowrap">$55,000 to $65,000 a year</p></div>
<p class="abs head" id="h4" style="top:420px;font-size:92px">Working man? <span style="color:${C.deep}">Most of eye care is working women.</span></p>
<p class="abs head" id="h5" style="top:500px;font-size:100px">Find a role that <span style="color:${C.deep}">fits your life.</span></p>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><g id="clock">
<circle cx="${CX}" cy="${CY}" r="${R}" fill="${C.paper}" stroke="${C.navy}" stroke-width="12"/>
${Array.from({ length: 12 }, (_, i) => { const a = (i * 30 - 90) * Math.PI / 180, r1 = R - 26, r2 = R - (i % 3 ? 44 : 64); return `<line x1="${CX + Math.cos(a) * r1}" y1="${CY + Math.sin(a) * r1}" x2="${CX + Math.cos(a) * r2}" y2="${CY + Math.sin(a) * r2}" stroke="${i % 3 ? C.slate : C.navy}" stroke-width="${i % 3 ? 6 : 10}" stroke-linecap="round"/>`; }).join("")}
<line id="hh" x1="${CX}" y1="${CY}" x2="${CX}" y2="${CY - 120}" stroke="${C.navy}" stroke-width="16" stroke-linecap="round"/>
<line id="mh" x1="${CX}" y1="${CY}" x2="${CX}" y2="${CY - 185}" stroke="${C.chestnut}" stroke-width="10" stroke-linecap="round"/>
<circle cx="${CX}" cy="${CY}" r="16" fill="${C.navy}"/>
<text id="dig" x="${CX}" y="${CY + R + 70}" text-anchor="middle" font-family="Poppins" font-weight="600" font-size="52" fill="${C.chestnut}">7:00 am</text>
</g></svg>
${CARDS.map((c, i) => `<div class="card" id="cd${i}" style="left:${c.x}px;top:${c.y}px">${c.t}</div>`).join("")}
<div class="abs" style="left:0;bottom:0;width:1080px;height:${SKH}px;overflow:hidden"><img src="${SKY}" alt="" style="position:absolute;left:${-SKX * SKS}px;bottom:0;width:${2000 * SKS}px"></div>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><g id="perch">${PERCH.replace('id="perch"', 'id="pb"')}${BEAK(16, -186)}</g></svg>
<div id="end">
<img src="${brand("kestrel-lockup-full.svg")}" alt="" style="width:820px;display:block">
<p id="e1" style="font-family:'DM Serif Display';font-size:60px;color:${C.navy};margin-top:80px">Know what your time is worth.</p>
<p id="e2" style="font-family:Poppins;font-weight:600;font-size:40px;line-height:1.45;color:${C.chestnut};margin-top:40px">Pre launch is open: link in bio</p>
</div>
<div id="cov">
<p class="abs" style="left:90px;right:180px;top:320px;font-family:'DM Serif Display';font-size:104px;line-height:1.04;color:${C.navy}">Working all <span style="color:${C.deep}">the time?</span></p>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><g transform="translate(70 40)">
<circle cx="${CX}" cy="${CY}" r="${R}" fill="${C.paper}" stroke="${C.navy}" stroke-width="12"/>
${Array.from({ length: 12 }, (_, i) => { const a = (i * 30 - 90) * Math.PI / 180, r1 = R - 26, r2 = R - (i % 3 ? 44 : 64); return `<line x1="${CX + Math.cos(a) * r1}" y1="${CY + Math.sin(a) * r1}" x2="${CX + Math.cos(a) * r2}" y2="${CY + Math.sin(a) * r2}" stroke="${i % 3 ? C.slate : C.navy}" stroke-width="${i % 3 ? 6 : 10}" stroke-linecap="round"/>`; }).join("")}
<line x1="${CX}" y1="${CY}" x2="${CX + 104}" y2="${CY + 60}" stroke="${C.navy}" stroke-width="16" stroke-linecap="round"/>
<line x1="${CX}" y1="${CY}" x2="${CX - 160}" y2="${CY + 92}" stroke="${C.chestnut}" stroke-width="10" stroke-linecap="round"/><circle cx="${CX}" cy="${CY}" r="16" fill="${C.navy}"/></g></svg>
<div class="abs" style="left:0;bottom:0;width:1080px;height:${SKH}px;overflow:hidden"><img src="${SKY}" alt="" style="position:absolute;left:${-SKX * SKS}px;bottom:0;width:${2000 * SKS}px"></div>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><g transform="translate(${TIPX} ${TIPY + 4}) scale(0.85)">${PERCH.replace('id="perch"', 'id="cpb"')}${BEAK(16, -186)}</g></svg>
</div>
</div>
<script>
const TIPX = ${TIPX}, TIPY = ${TIPY}, T = ${JSON.stringify(T)}, CARDS = ${JSON.stringify(CARDS)}, CX = ${CX}, CY = ${CY}, N = ${TYPES.length};
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const out = (x) => 1 - Math.pow(1 - x, 3);
const io = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const back = (x) => { const c = 2.2; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const el = (id) => document.getElementById(id);
const fmt = (mins) => { const h = Math.floor(mins / 60) % 24, m = Math.floor(mins % 60); return ((h % 12) || 12) + ":" + String(m).padStart(2, "0") + (h < 12 ? " am" : " pm"); };
window.render = (t) => {
  const fade = (id, a, gone) => { const v = out(span(t, a, a + 0.45)); el(id).style.opacity = v * (1 - span(t, gone - 0.3, gone)); el(id).style.transform = "translateY(" + 22 * (1 - v) + "px)"; };
  fade("h1", 0.0, T.lived); fade("h2", T.lived, T.pay); fade("h3", T.pay, T.women); fade("h3b", T.type, T.women); fade("h4", T.women, T.fit); fade("h5", T.fit, T.end);
  { const v = span(t, T.type + 2.4, T.type + 2.9); el("ex").style.opacity = clamp(v * 2) * (1 - span(t, T.women - 0.3, T.women)); el("ex").style.transform = "translateY(" + 40 * (1 - out(v)) + "px) rotate(-1.5deg)"; }
  for (let i = 0; i < N; i++) { const v = span(t, T.type + 0.6 + i * 0.38, T.type + 0.9 + i * 0.38), e = el("ch" + i); e.style.opacity = clamp(v * 2); e.style.transform = "scale(" + (v <= 0 ? 0.6 : 0.6 + 0.4 * back(v)) + ")"; }
  // The clock: 7:00, snaps to 9:00, then spins through the day to 6:15 pm.
  let mins = 7 * 60;
  if (t >= T.nine) mins = 7 * 60 + 120 * back(span(t, T.nine, T.nine + 0.35));
  if (t >= T.spin) mins = 9 * 60 + (18 * 60 + 15 - 9 * 60) * io(span(t, T.spin, T.spin + 3.0));
  const ma = (mins % 60) * 6 * Math.PI / 180, ha = ((mins / 60) % 12) * 30 * Math.PI / 180;
  el("mh").setAttribute("x2", CX + Math.sin(ma) * 185); el("mh").setAttribute("y2", CY - Math.cos(ma) * 185);
  el("hh").setAttribute("x2", CX + Math.sin(ha) * 120); el("hh").setAttribute("y2", CY - Math.cos(ha) * 120);
  el("dig").textContent = fmt(mins);
  const ring = t < 1.2 ? 4 * Math.sin(t * 60) * (1 - span(t, 0.05, 1.2)) : 0;
  const cg = 1 - span(t, T.lived - 0.3, T.lived + 0.2);
  el("clock").setAttribute("opacity", cg * out(span(t, -0.1, 0.25)));
  el("clock").setAttribute("transform", "rotate(" + ring + " " + CX + " " + CY + ")");
  CARDS.forEach((c, i) => { const v = span(t, c.at, c.at + 0.3), e = el("cd" + i);
    e.style.opacity = clamp(v * 2) * cg; e.style.transform = "rotate(" + c.r + "deg) scale(" + (v <= 0 ? 0.6 : 0.6 + 0.4 * back(v)) + ")"; });
  // The kestrel: jolted awake at 7, a nod at 9, droops as the day spins, perks up for the pay.
  const jolt = 22 * Math.sin(Math.PI * span(t, 0.05, 0.4));
  const droop = 10 * span(t, T.spin, T.spin + 3) * (1 - span(t, T.pay, T.pay + 0.4));
  const hop = 28 * Math.sin(Math.PI * span(t, T.pay, T.pay + 0.35)) + 20 * Math.sin(Math.PI * span(t, T.women, T.women + 0.35));
  el("perch").setAttribute("transform", "translate(" + TIPX + " " + (TIPY + 4 - jolt - hop) + ") scale(0.85) rotate(" + droop + " 0 -100)");
  el("end").style.opacity = span(t, T.end, T.end + 0.4);
  const show = (id, a) => { const v = out(span(t, a, a + 0.45)); el(id).style.opacity = v; el(id).style.transform = "translateY(" + 18 * (1 - v) + "px)"; };
  show("e1", T.end + 0.6); show("e2", T.end + 1.2);
};
window.cover = () => { window.render(0); el("cov").style.display = "block"; };
</script></body></html>`;

const file = join(OUT, "working-man-reel.html");
writeFileSync(file, html);
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await tab.goto(pathToFileURL(file).href);
await tab.evaluate(() => document.fonts.ready);
await tab.waitForTimeout(300);
const frame = tab.locator("#f");
if (process.env.STILLS) {
  for (const t of [0.6, 6.6, 19.0, 21.0]) {
    await tab.evaluate((x) => window.render(x), t);
    await frame.screenshot({ path: join(process.env.STILLS, `wm-${String(t).replace(".", "-")}.jpg`), type: "jpeg", quality: 80 });
  }
  await tab.evaluate(() => window.cover());
  await frame.screenshot({ path: join(process.env.STILLS, `wm-z-cover.jpg`), type: "jpeg", quality: 80 });
  if (process.env.STILLS_ONLY) { await browser.close(); process.exit(0); }
  await tab.goto(pathToFileURL(file).href); await tab.evaluate(() => document.fonts.ready);
}
const mp4 = join(OUT, "working-man-reel.mp4");
const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-movflags", "+faststart", mp4], { stdio: ["pipe", "inherit", "inherit"] });
const done = new Promise((res, rej) => ff.on("close", (code) => (code === 0 ? res() : rej(new Error("ffmpeg " + code)))));
for (let i = 0; i < FPS * SECONDS; i++) {
  await tab.evaluate((t) => window.render(t), i / FPS);
  const jpg = await frame.screenshot({ type: "jpeg", quality: 95 });
  if (!ff.stdin.write(jpg)) await new Promise((r) => ff.stdin.once("drain", r));
}
ff.stdin.end();
await done;
await tab.evaluate(() => window.cover());
await frame.screenshot({ path: join(OUT, "working-man-reel-cover.jpg"), type: "jpeg", quality: 92 });
await browser.close();
console.log(`Built ${mp4} (logo at ${T.end} s)`);
