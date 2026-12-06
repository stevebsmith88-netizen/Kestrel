// "Job ad cornhole" Reel (Steve, 6th December 2026), game Reels 3 of 8, for candidates and clinics: in a clinic break room (a frame
// display wall behind), the kestrel throws bean bags labelled with job ad lines. "Rockstar wanted", "We're like a family" and "Must be
// flexible" miss; then "Pay shown", "Existing vacancy: Yes" and "AI screening: No" go in, 1 per chorus line: 3 for 3. Every Kestrel job
// must show its pay and answer both questions. Song: Takin' Care of Business (Bachman-Turner Overdrive), the chorus, Steve's recording
// (6th December 2026): 129.6 beats a minute, B(n) = 0.292 + n x 0.4629 s; "business" lands on B(3), B(11), B(19) and B(27). The 3
// misses are chucked fast in the first line; the 3 hits drop into the hole on the next 3 "business". Side margins follow the tall
// phone crop rule. The kestrel call is added at the logo by ../audio/add-kestrel-call.mjs. The bird is the illustration.
// Run from the repo root: node design/social-and-merch/instagram-guides/build-cornhole-reel.mjs
// 1080 x 1920, 30 frames a second, 21 seconds. Needs ffmpeg. The cover is its own simple design.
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
const C = { navy: "#1B2B4B", soft: "#2B3F5F", chestnut: "#A4502C", deep: "#8C4024", cream: "#F7F1E6", paper: "#FBF8F2", line: "#E3D9C8", buff: "#D8B48A", slate: "#5A6672", mist: "#DCE3E6" };
const FPS = 30;
const SECONDS = 21;
const BEAT = 0.4629, B = (n) => 0.292 + n * BEAT;
const FLIGHT = 0.8;
const HOLE = [670, 1075];
// Each throw: its label, when it leaves the wing, where it ends up, and how it misses.
const THROWS = [
  { t: "Rockstar wanted", at: B(3) - FLIGHT, to: [600, 1440], miss: "short" },
  { t: "We&apos;re like a family", at: B(5) - FLIGHT, to: [880, 1300], miss: "side" },
  { t: "Must be flexible", at: B(7) - FLIGHT, to: [700, 900], miss: "back" },
  { t: "Pay shown", at: B(11) - FLIGHT, to: HOLE, hit: 1 },
  { t: "Existing vacancy: Yes", at: B(19) - FLIGHT, to: HOLE, hit: 2 },
  { t: "AI screening: No", at: B(27) - FLIGHT, to: HOLE, hit: 3 },
];
const T = { title: 0.05, turn: B(8), win: B(29), end: B(36) };
export const LOGO_AT = T.end;
const FROM = [330, 1150]; // where the bag leaves the kestrel's wing
const frames = (x, y, c) => `<g transform="translate(${x} ${y})"><circle cx="-17" cy="0" r="14" fill="none" stroke="${c}" stroke-width="5"/><circle cx="17" cy="0" r="14" fill="none" stroke="${c}" stroke-width="5"/><path d="M-3 -2 h6" stroke="${c}" stroke-width="4"/></g>`;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Job ad cornhole</title><style>
@font-face{font-family:'DM Serif Display';src:url(${font("dm-serif-display/files/dm-serif-display-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:600;src:url(${font("poppins/files/poppins-latin-600-normal.woff2")})}
body{margin:0}p{margin:0}
#f{width:1080px;height:1920px;position:relative;overflow:hidden;background:${C.cream}}
.abs{position:absolute}
.head{left:120px;right:400px;top:290px;font-family:'DM Serif Display';font-size:76px;line-height:1.06;color:${C.navy};opacity:0}
#label{left:120px;right:180px;top:500px;text-align:center;font-family:'DM Serif Display';font-size:58px;opacity:0}
#score{left:710px;width:190px;top:280px;height:150px;border-radius:16px;background:${C.navy};display:flex;flex-direction:column;align-items:center;justify-content:center}
#end{position:absolute;inset:0;background:${C.cream};opacity:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 80px}
#cov{position:absolute;inset:0;background:${C.cream};display:none}
</style></head><body><div id="f">
<svg class="abs" style="left:0;top:0" width="1080" height="1920">
  <rect x="0" y="0" width="1080" height="1180" fill="${C.cream}"/>
  <rect x="0" y="600" width="1080" height="16" fill="${C.line}"/>
  ${[680, 800, 920].map((y) => `<rect x="60" y="${y + 52}" width="960" height="12" rx="4" fill="${C.buff}"/>${Array.from({ length: 8 }, (_, i) => frames(140 + i * 112, y + 30, i % 3 === 0 ? C.chestnut : i % 3 === 1 ? C.navy : C.slate)).join("")}`).join("")}
  <rect x="0" y="1180" width="1080" height="740" fill="${C.buff}" opacity=".55"/>
  <rect x="0" y="1176" width="1080" height="8" fill="${C.line}"/>
  <path d="M480 1400 L860 1400 L780 1000 L560 1000 Z" fill="${C.paper}" stroke="${C.deep}" stroke-width="8" stroke-linejoin="round"/>
  <path d="M480 1400 L860 1400 L860 1424 L480 1424 Z" fill="${C.deep}"/>
  <ellipse cx="${HOLE[0]}" cy="${HOLE[1]}" rx="46" ry="20" fill="${C.navy}"/>
  <path d="M670 1250 l8 -22 l8 14 l14 -4 l-4 14 l14 8 l-22 6 l2 14 h-24 l2 -14 l-22 -6 l14 -8 l-4 -14 l14 4 Z" fill="${C.chestnut}" transform="translate(-14 0)"/>
  <rect x="120" y="1210" width="250" height="18" rx="6" fill="${C.deep}"/><rect x="140" y="1228" width="14" height="200" fill="${C.deep}"/><rect x="336" y="1228" width="14" height="200" fill="${C.deep}"/>
  <g id="mugs"><rect x="150" y="1170" width="34" height="40" rx="6" fill="${C.navy}"/><path d="M184 1180 q16 0 16 12 q0 12 -16 12" fill="none" stroke="${C.navy}" stroke-width="5"/></g>
</svg>
<p class="abs head" id="h1">Job ad <span style="color:${C.chestnut}">cornhole.</span></p>
<p class="abs head" id="h2" style="font-size:66px">Now try a <span style="color:${C.chestnut}">Kestrel job ad.</span></p>
<p class="abs head" id="h3" style="font-size:66px">3 for 3. <span style="color:${C.chestnut}">Every job on Kestrel answers all 3.</span></p>
<div class="abs" id="score"><p style="font-family:Poppins;font-weight:600;font-size:22px;letter-spacing:.16em;color:${C.buff}">SCORE</p><p id="sc" style="font-family:'DM Serif Display';font-size:80px;line-height:1;color:${C.cream}">0</p></div>
<p class="abs" id="label"></p>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920">
  ${THROWS.map((x, i) => `<g id="bag${i}" opacity="0"><rect x="-36" y="-26" width="72" height="52" rx="12" fill="${x.hit ? C.chestnut : C.slate}" stroke="${x.hit ? C.deep : C.navy}" stroke-width="4"/><path d="M-24 -12 h48 M-24 0 h48 M-24 12 h48" stroke="${C.cream}" stroke-width="2" stroke-dasharray="4 6" opacity=".6"/></g>`).join("")}
  <g id="perch">${PERCH.replace('id="perch"', 'id="pb"')}${BEAK(16, -186)}</g>
</svg>
<div id="end">
<img src="${brand("kestrel-lockup-full.svg")}" alt="" style="width:820px;display:block">
<p id="e1" style="font-family:'DM Serif Display';font-size:60px;color:${C.navy};margin-top:80px">Business, taken care of.</p>
<p id="e2" style="font-family:Poppins;font-weight:600;font-size:40px;line-height:1.45;color:${C.chestnut};margin-top:40px">Pre launch is open: link in bio</p>
</div>
<div id="cov">
<svg class="abs" style="left:0;top:0" width="1080" height="1920">
  <rect x="0" y="1180" width="1080" height="740" fill="${C.buff}" opacity=".55"/>
  <path d="M400 1460 L860 1460 L770 980 L490 980 Z" fill="${C.paper}" stroke="${C.deep}" stroke-width="8" stroke-linejoin="round"/>
  <ellipse cx="630" cy="1060" rx="54" ry="24" fill="${C.navy}"/>
  <g transform="translate(630 1040) rotate(-14)"><rect x="-40" y="-29" width="80" height="58" rx="13" fill="${C.chestnut}" stroke="${C.deep}" stroke-width="4"/></g></svg>
<p class="abs" style="left:120px;right:120px;top:320px;text-align:center;font-family:'DM Serif Display';font-size:104px;line-height:1.04;color:${C.navy}">Job ad <span style="color:${C.chestnut}">cornhole.</span></p>
<p class="abs" style="left:120px;right:120px;top:640px;text-align:center;font-family:Poppins;font-weight:600;font-size:44px;color:${C.chestnut}">Can you go 3 for 3?</p>
</div>
</div>
<script>
const T = ${JSON.stringify(T)}, THROWS = ${JSON.stringify(THROWS)}, FROM = ${JSON.stringify(FROM)}, HOLE = ${JSON.stringify(HOLE)}, FLIGHT = ${FLIGHT};
const BEAT = ${BEAT}, B = (n) => 0.292 + n * BEAT;
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const out = (x) => 1 - Math.pow(1 - x, 3);
const back = (x) => { const c = 1.8; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const lerp = (a, b, k) => a + (b - a) * k;
const el = (id) => document.getElementById(id);
window.render = (t) => {
  const fade = (id, a, gone) => { const v = out(span(t, a, a + 0.35)); el(id).style.opacity = v * (1 - span(t, gone - 0.25, gone)); el(id).style.transform = "translateY(" + 18 * (1 - v) + "px)"; };
  fade("h1", T.title, T.turn); fade("h2", T.turn, T.win); fade("h3", T.win, T.end);
  // The label of the bag in the air, big enough to read, in grey for the misses and chestnut for the hits.
  let lab = null; THROWS.forEach((x) => { if (t >= x.at - 0.15 && t < x.at + FLIGHT + (x.hit ? 0.7 : 0.15)) lab = x; });
  el("label").innerHTML = lab ? (lab.hit ? "" : "&ldquo;") + lab.t + (lab.hit ? " ✓" : "&rdquo;") : "";
  el("label").style.color = lab && lab.hit ? "${C.chestnut}" : "${C.slate}";
  el("label").style.opacity = lab ? out(span(t, lab.at - 0.15, lab.at)) * (lab.hit ? 1 - span(t, lab.at + FLIGHT + 0.45, lab.at + FLIGHT + 0.7) : 1) : 0;
  let score = 0, windup = 0;
  THROWS.forEach((x, i) => {
    const g = el("bag" + i), k = span(t, x.at, x.at + FLIGHT), landed = t >= x.at + FLIGHT;
    windup += 18 * Math.sin(Math.PI * span(t, x.at - 0.3, x.at + 0.1));
    let px, py, rot;
    const peak = x.miss === "short" ? 220 : 380;
    px = lerp(FROM[0], x.to[0], k); py = lerp(FROM[1], x.to[1], k) - peak * Math.sin(Math.PI * k); rot = 540 * k;
    if (landed) { const a = t - x.at - FLIGHT;
      if (x.hit) { const s = span(a, 0, 0.25); px = x.to[0]; py = x.to[1] + 10 * s; rot = 540; g.setAttribute("opacity", 1 - s); if (a >= 0) score = Math.max(score, x.hit); }
      else if (x.miss === "short") { const s = out(span(a, 0, 0.4)); px = x.to[0] - 20 * s; py = x.to[1]; rot = 540 + 30 * s; }
      else if (x.miss === "side") { const s = out(span(a, 0, 0.5)); px = x.to[0] + 70 * s; py = x.to[1] + 120 * s; rot = 540 + 90 * s; }
      else { const s = span(a, 0, 0.6); px = x.to[0] + 40 * s; py = x.to[1] - 120 * Math.sin(Math.PI * Math.min(1, s * 1.4)) + 0 * s; rot = 540 + 200 * s; if (s >= 0.7) py = x.to[1] - 150; }
    }
    g.setAttribute("transform", "translate(" + px + " " + py + ") rotate(" + rot + ") scale(" + (1.35 - 0.4 * k) + ")");
    if (!x.hit || !landed) g.setAttribute("opacity", t >= x.at ? 1 : 0);
    if (!x.hit && x.miss === "back" && landed && t - x.at - FLIGHT > 0.6) g.setAttribute("opacity", 0);
  });
  el("sc").textContent = score;
  const sp = THROWS.filter((x) => x.hit).map((x) => span(t, x.at + FLIGHT, x.at + FLIGHT + 0.3)).reduce((a, b) => a + Math.sin(Math.PI * b), 0);
  el("score").style.transform = "scale(" + (1 + 0.15 * sp) + ")"; el("score").style.background = t >= T.win ? "${C.chestnut}" : "${C.navy}";
  // The kestrel on the break room table: winds up for each throw, droops after the misses, a hop on 3 for 3.
  const droop = 8 * span(t, THROWS[2].at + FLIGHT, THROWS[2].at + FLIGHT + 0.6) * (1 - span(t, T.turn, T.turn + 0.4));
  const hop = 34 * Math.sin(Math.PI * span(t, T.win, T.win + 0.35));
  el("perch").setAttribute("transform", "translate(250 " + (1210 - hop) + ") scale(1.05) rotate(" + (droop - windup) + " 0 -100)");
  el("end").style.opacity = span(t, T.end, T.end + 0.4);
  const show = (id, a) => { const v = out(span(t, a, a + 0.45)); el(id).style.opacity = v; el(id).style.transform = "translateY(" + 18 * (1 - v) + "px)"; };
  show("e1", T.end + 0.5); show("e2", T.end + 1.1);
};
window.cover = () => { window.render(0); el("cov").style.display = "block"; };
</script></body></html>`;

const file = join(OUT, "cornhole-reel.html");
writeFileSync(file, html);
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await tab.goto(pathToFileURL(file).href);
await tab.evaluate(() => document.fonts.ready);
await tab.waitForTimeout(300);
const frame = tab.locator("#f");
if (process.env.STILLS) {
  for (const t of [1.3, 2.3, 3.2, 4.4, 5.6, 9.3, 13.0, 14.2, 18.0]) {
    await tab.evaluate((x) => window.render(x), t);
    await frame.screenshot({ path: join(process.env.STILLS, `co-${String(t).replace(".", "-")}.jpg`), type: "jpeg", quality: 80 });
  }
  await tab.evaluate(() => window.cover());
  await frame.screenshot({ path: join(process.env.STILLS, `co-z-cover.jpg`), type: "jpeg", quality: 80 });
  if (process.env.STILLS_ONLY) { await browser.close(); process.exit(0); }
  await tab.goto(pathToFileURL(file).href); await tab.evaluate(() => document.fonts.ready);
}
const mp4 = join(OUT, "cornhole-reel.mp4");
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
await frame.screenshot({ path: join(OUT, "cornhole-reel-cover.jpg"), type: "jpeg", quality: 92 });
await browser.close();
console.log(`Built ${mp4} (logo at ${T.end.toFixed(2)} s)`);
