// "Look at this job ad" Reel (Steve, 30th November 2026), Canadian classics series, for candidates and clinics. A vague job ad (an
// example, no real clinic; Steve, 30th November 2026: mix the roles across Reels, so this one is an optometric assistant) is pinned up like an old photo and marked up line by line, then a Kestrel style ad (also an example) shows
// the pay, the existing vacancy answer and the AI screening answer. Timed to Photograph (Nickelback), Steve's recording from where
// Instagram's picker starts it, using his breakdown: lines start at 1.6, 4.6, 8.0, 10.9, 14.5, 17.4, 20.8 and 24.0 seconds (about 146
// beats a minute). Words on screen are Kestrel's own. Steve adds the song in Instagram. The kestrel call is added at the logo by
// ../audio/add-kestrel-call.mjs. The bird is the illustration, not the logo.
// Run from the repo root: node design/social-and-merch/instagram-guides/build-photograph-reel.mjs
// 1080 x 1920, 30 frames a second, 25.8 seconds. Needs ffmpeg. The cover is its own simple design.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"); // the copy already installed on the machine
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { PERCH } from "./kestrel-bird-side.mjs";
import { BEAK, BRANCH } from "./kestrel-christmas.mjs";

const ROOT = resolve(".");
const OUT = join(ROOT, "design/social-and-merch/instagram-guides");
const font = (f) => pathToFileURL(join(ROOT, "node_modules/@fontsource", f)).href;
const brand = (f) => pathToFileURL(join(ROOT, "public/brand", f)).href;
const C = { navy: "#1B2B4B", chestnut: "#A4502C", cream: "#F7F1E6", paper: "#FBF8F2", line: "#E3D9C8", buff: "#D8B48A", slate: "#5A6672" };
const FPS = 30;
const SECONDS = 25.8;
const L = [1.6, 4.6, 8.0, 10.9, 14.5, 17.4, 20.8, 24.0]; // the start of each sung line
const END = 23.2;
export const LOGO_AT = END;
// The old ad's rows (top within the card), and which line circles which row, with a sticky note.
const ROWS = [
  { t: "Fast paced environment", y: 200, w: 520 },
  { t: "Competitive salary", y: 290, w: 440 },
  { t: "5+ years required", y: 380, w: 400 },
  { t: "Entry level position", y: 470, w: 440 },
  { t: "Send your resume", y: 560, w: 400 },
];
const MARKS = [
  { row: 1, at: L[1], note: "So what does it pay?", nx: 370, ny: 1110, r: -3 },
  { row: 0, at: L[2], note: "Translation: short staffed", nx: 385, ny: 1215, r: 2 },
  { row: 2, at: L[3], note: "5 years, for entry level?", nx: 365, ny: 1320, r: -2 },
];

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Look at this job ad</title><style>
@font-face{font-family:'DM Serif Display';src:url(${font("dm-serif-display/files/dm-serif-display-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:600;src:url(${font("poppins/files/poppins-latin-600-normal.woff2")})}
body{margin:0}p{margin:0}
#f{width:1080px;height:1920px;position:relative;overflow:hidden;background:${C.cream}}
.abs{position:absolute}
.head{left:80px;right:160px;top:270px;font-family:'DM Serif Display';font-size:80px;line-height:1.04;color:${C.navy};opacity:0}
.card{position:absolute;left:90px;width:720px;top:470px;border-radius:10px;box-sizing:border-box;opacity:0}
#old{height:620px;background:#fff;border:3px solid ${C.line};box-shadow:0 22px 48px rgba(27,43,75,.16);padding:50px 48px}
.tape{position:absolute;width:170px;height:46px;background:rgba(216,180,138,.55);top:-20px}
.ex{position:absolute;right:30px;top:28px;font-family:Poppins;font-weight:600;font-size:24px;letter-spacing:.16em;color:${C.slate}}
.oldt{font-family:Arial,Helvetica,sans-serif;font-weight:700;font-size:50px;color:#3E4550}
.row{position:absolute;left:48px;font-family:Arial,Helvetica,sans-serif;font-size:46px;color:#5F6670}
.note{position:absolute;width:500px;padding:18px 24px;box-sizing:border-box;background:${C.buff};box-shadow:0 10px 20px rgba(27,43,75,.15);font-family:Poppins;font-weight:600;font-size:31px;line-height:1.25;color:${C.navy};opacity:0;z-index:3}
#new{background:${C.paper};border:3px solid ${C.line};box-shadow:0 22px 48px rgba(27,43,75,.16);padding:54px 50px}
.tk{display:flex;align-items:center;gap:18px;margin-top:26px;font-family:'DM Serif Display';font-size:44px;color:${C.navy};opacity:0}
#end{position:absolute;inset:0;background:${C.cream};opacity:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 80px}
#cov{position:absolute;inset:0;background:${C.cream};display:none}
</style></head><body><div id="f">
<p class="abs head" id="h1">Look at this job ad.</p>
<p class="abs head" id="h2">Now look at this one.</p>
<p class="abs head" id="h3">Every job on Kestrel <span style="color:${C.chestnut}">shows its pay.</span></p>
<div class="card" id="old"><div class="tape" style="left:40px;transform:rotate(-8deg)"></div><div class="tape" style="right:40px;transform:rotate(7deg)"></div>
<p class="ex">EXAMPLE</p><p class="oldt">Optometric assistant</p>
${ROWS.map((r) => `<p class="row" style="top:${r.y}px">${r.t}</p>`).join("")}
<svg class="abs" style="left:0;top:0;overflow:visible" width="720" height="680">${MARKS.map((m, i) => { const r = ROWS[m.row]; return `<ellipse id="cir${i}" cx="${48 + r.w / 2 - 10}" cy="${r.y + 28}" rx="${r.w / 2 + 26}" ry="44" fill="none" stroke="${C.chestnut}" stroke-width="6" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" transform="rotate(-3 ${48 + r.w / 2} ${r.y + 28})"/>`; }).join("")}</svg>
</div>
<div class="card" id="new"><p class="ex">EXAMPLE</p>
<p style="font-family:'DM Serif Display';font-size:68px;color:${C.navy}">Optometric assistant</p>
<p style="font-family:Poppins;font-weight:600;font-size:32px;color:${C.slate};margin-top:6px">Full time</p>
<p id="pay" style="white-space:nowrap;font-family:'DM Serif Display';font-size:72px;color:${C.chestnut};margin-top:30px;opacity:0">$20 to $24 an hour</p>
${["Existing vacancy: Yes", "Uses AI to screen candidates: No"].map((t, i) => `<div class="tk" id="tk${i}"><svg viewBox="0 0 24 24" width="52" height="52" fill="none" stroke="${C.chestnut}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>${t}</div>`).join("")}
</div>
${MARKS.map((m, i) => `<div class="note" id="nt${i}" style="left:${m.nx}px;top:${m.ny}px">${m.note}</div>`).join("")}
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><g id="perch">${BRANCH}${PERCH.replace('id="perch"', 'id="pb"')}${BEAK(16, -186)}</g></svg>
<div id="end">
<img src="${brand("kestrel-lockup-full.svg")}" alt="" style="width:820px;display:block">
<p id="e1" style="font-family:'DM Serif Display';font-size:60px;color:${C.navy};margin-top:80px">Job ads worth a second look.</p>
<p id="e2" style="font-family:Poppins;font-weight:600;font-size:40px;line-height:1.45;color:${C.chestnut};margin-top:40px">Pre launch is open: link in bio</p>
</div>
<div id="cov">
<p class="abs" style="left:90px;right:180px;top:330px;font-family:'DM Serif Display';font-size:110px;line-height:1.04;color:${C.navy}">Look at this <span style="color:${C.chestnut}">job ad.</span></p>
<div class="abs" style="left:110px;top:720px;width:640px;padding:44px 44px 60px;background:#fff;border:3px solid ${C.line};border-radius:10px;box-shadow:0 22px 48px rgba(27,43,75,.16);transform:rotate(-3deg)">
<div class="tape" style="left:40px;transform:rotate(-8deg)"></div>
<p class="oldt">Optometric assistant</p>
<p style="font-family:Arial,Helvetica,sans-serif;font-size:46px;color:#5F6670;margin-top:40px;position:relative">Competitive salary<svg class="abs" style="left:-24px;top:-22px;overflow:visible" width="10" height="10"><ellipse cx="220" cy="48" rx="250" ry="48" fill="none" stroke="${C.chestnut}" stroke-width="6" transform="rotate(-3 220 48)"/></svg></p>
<p style="font-family:Arial,Helvetica,sans-serif;font-size:46px;color:#5F6670;margin-top:30px">Fast paced environment</p></div>
</div>
</div>
<script>
const L = ${JSON.stringify(L)}, END = ${END}, MARKS = ${JSON.stringify(MARKS)};
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const out = (x) => 1 - Math.pow(1 - x, 3);
const back = (x) => { const c = 1.8; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const el = (id) => document.getElementById(id);
window.render = (t) => {
  const fade = (id, a, gone) => { const v = out(span(t, a, a + 0.45)); el(id).style.opacity = v * (1 - span(t, gone - 0.3, gone)); el(id).style.transform = "translateY(" + 22 * (1 - v) + "px)"; };
  fade("h1", L[0] - 0.1, L[4]); fade("h2", L[4], L[6]); fade("h3", L[6], END);
  // The old ad drops in like a photo being pinned up, then slides away for the new one.
  const o = span(t, 0.3, 0.9), oGone = span(t, L[4] - 0.2, L[4] + 0.4);
  el("old").style.opacity = clamp(o * 2) * (1 - oGone);
  el("old").style.transform = "translateX(" + (-1000 * out(oGone)) + "px) rotate(" + (-2.5 + 6 * oGone) + "deg) scale(" + (0.85 + 0.15 * back(o)) + ")";
  MARKS.forEach((m, i) => {
    el("cir" + i).setAttribute("stroke-dashoffset", 1 - out(span(t, m.at, m.at + 0.5)));
    const n = span(t, m.at + 0.35, m.at + 0.7), e = el("nt" + i);
    e.style.opacity = clamp(n * 2) * (1 - oGone); e.style.transform = "rotate(" + m.r + "deg) scale(" + (n <= 0 ? 0.6 : 0.6 + 0.4 * back(n)) + ")";
  });
  // The Kestrel style ad.
  const nw = span(t, L[4] + 0.1, L[4] + 0.7);
  el("new").style.opacity = clamp(nw * 2); el("new").style.transform = "translateX(" + (900 * (1 - out(nw))) + "px) rotate(1.5deg)";
  const p = span(t, L[4] + 1.0, L[4] + 1.4); el("pay").style.opacity = clamp(p * 2); el("pay").style.transform = "scale(" + (p <= 0 ? 0.7 : 0.7 + 0.3 * back(p)) + ")"; el("pay").style.transformOrigin = "left center";
  [L[5], L[5] + 1.2].forEach((a, i) => { const v = out(span(t, a, a + 0.4)); el("tk" + i).style.opacity = v; el("tk" + i).style.transform = "translateX(" + -24 * (1 - v) + "px)"; });
  // The kestrel: a laugh (a quick bob) as each mark lands, a happy hop when the pay appears.
  let bob = 0; MARKS.forEach((m) => { const s = span(t, m.at, m.at + 0.8); bob += 10 * Math.abs(Math.sin(s * Math.PI * 4)) * (1 - s); });
  const hop = 30 * Math.sin(Math.PI * span(t, L[4] + 1.0, L[4] + 1.4));
  const tilt = 9 * Math.sin(Math.PI * span(t, L[0], L[0] + 1.2));
  el("perch").setAttribute("transform", "translate(200 " + (1420 - bob - hop) + ") scale(1.2) rotate(" + tilt + " 0 -100)");
  el("end").style.opacity = span(t, END, END + 0.4);
  const show = (id, a) => { const v = out(span(t, a, a + 0.45)); el(id).style.opacity = v; el(id).style.transform = "translateY(" + 18 * (1 - v) + "px)"; };
  show("e1", END + 0.5); show("e2", END + 1.0);
};
window.cover = () => { window.render(0); el("cov").style.display = "block"; };
</script></body></html>`;

const file = join(OUT, "photograph-reel.html");
writeFileSync(file, html);
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await tab.goto(pathToFileURL(file).href);
await tab.evaluate(() => document.fonts.ready);
await tab.waitForTimeout(300);
const frame = tab.locator("#f");
if (process.env.STILLS) {
  for (const t of [2.5, 6.0, 9.5, 13.5, 16.5, 20.0, 22.5, 25.0]) {
    await tab.evaluate((x) => window.render(x), t);
    await frame.screenshot({ path: join(process.env.STILLS, `ph-${String(t).replace(".", "-")}.jpg`), type: "jpeg", quality: 80 });
  }
  await tab.evaluate(() => window.cover());
  await frame.screenshot({ path: join(process.env.STILLS, `ph-z-cover.jpg`), type: "jpeg", quality: 80 });
  if (process.env.STILLS_ONLY) { await browser.close(); process.exit(0); }
  await tab.goto(pathToFileURL(file).href); await tab.evaluate(() => document.fonts.ready);
}
const mp4 = join(OUT, "photograph-reel.mp4");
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
await frame.screenshot({ path: join(OUT, "photograph-reel-cover.jpg"), type: "jpeg", quality: 92 });
await browser.close();
console.log(`Built ${mp4} (logo at ${END} s)`);
