// "Job hunt bingo" Reel (Steve, 6th December 2026), game Reels 1 of 8, for candidates: a bingo card of eye care job hunt pains stamped
// one by one; the first 4 stamps land on Feist's "1, 2, 3, 4"; a row makes BINGO ("...unfortunately"), "Comment your score", then the
// card flips to Kestrel bingo, 3 squares already stamped with what Kestrel does today. Song: 1234 (Feist, Canadian), Steve's recording:
// 110 beats a minute, B(n) = 0.535 + n x 0.5457 s, the count "1, 2, 3, 4" on B(1) to B(4); the tempo carries on past his 14.8 s clip.
// Words are Kestrel's own. Side margins follow the tall phone crop rule (120 left, 180 right). The kestrel call is added at the logo by
// ../audio/add-kestrel-call.mjs. The bird is the illustration, not the logo.
// Run from the repo root: node design/social-and-merch/instagram-guides/build-bingo-reel.mjs
// 1080 x 1920, 30 frames a second, 21.5 seconds. Needs ffmpeg. The cover is its own simple design.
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
const C = { navy: "#1B2B4B", chestnut: "#A4502C", deep: "#8C4024", cream: "#F7F1E6", paper: "#FBF8F2", line: "#E3D9C8", buff: "#D8B48A", slate: "#5A6672" };
const FPS = 30;
const SECONDS = 21.5;
const BEAT = 0.5457, B = (n) => 0.535 + n * BEAT;
const SQUARES = ["No pay listed", "&quot;Competitive salary&quot;", "Applied, then silence", "5 years for entry level",
  "Retyped your resume into a portal", "&quot;Fast paced environment&quot;", "Interview, then nothing", "Same ad up for 3 months",
  "&quot;We&apos;re like a family&quot;", "Unpaid working interview", "Pay revealed at the offer", "&quot;Weekends as needed&quot;",
  "Recruiter call for a job 2 hours away", "&quot;Must be flexible&quot;", "FREE: updated your resume (again)", "Asked for &quot;Canadian experience&quot;"];
const FREE = 14, ROW = [4, 5, 6, 7];
// Which square is stamped on which beat: the count first, then every 2 beats; square 7 finishes row 2 for BINGO.
const STAMPS = [[0, 1], [6, 2], [9, 3], [2, 4], [4, 6], [13, 8], [5, 10], [15, 12], [10, 14], [7, 16]];
const T = { title: 0.25, bingo: B(16), sadly: B(18), comment: B(20), flip: B(24), back: [B(26), B(27), B(28)], end: B(32) };
export const LOGO_AT = T.end;
const BACK = ["Pay on every job", "Existing vacancy answered", "Track every application"];
const CX = 120, CY = 560, CW = 760, CELL = 184;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Job hunt bingo</title><style>
@font-face{font-family:'DM Serif Display';src:url(${font("dm-serif-display/files/dm-serif-display-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:600;src:url(${font("poppins/files/poppins-latin-600-normal.woff2")})}
body{margin:0}p{margin:0}
#f{width:1080px;height:1920px;position:relative;overflow:hidden;background:${C.navy}}
.abs{position:absolute}
.head{left:120px;right:330px;top:290px;font-family:'DM Serif Display';font-size:80px;line-height:1.05;color:${C.cream};opacity:0}
.sub{font-family:Poppins;font-weight:600;font-size:40px;color:${C.buff};margin-top:14px;opacity:0}
#card{left:${CX}px;top:${CY}px;width:${CW}px;perspective:1600px}
.face{position:absolute;left:0;top:0;width:${CW}px;background:${C.paper};border-radius:22px;box-shadow:0 26px 60px rgba(0,0,0,.35);backface-visibility:hidden;padding:18px;box-sizing:border-box}
.hd{height:96px;border-radius:12px;background:${C.chestnut};color:${C.cream};font-family:'DM Serif Display';font-size:58px;display:flex;align-items:center;justify-content:center;letter-spacing:.02em}
.grid{display:grid;grid-template-columns:repeat(4,${CELL}px);grid-auto-rows:${CELL}px;gap:0;margin-top:14px;border-top:3px solid ${C.line};border-left:3px solid ${C.line}}
.sq{position:relative;border-right:3px solid ${C.line};border-bottom:3px solid ${C.line};display:flex;align-items:center;justify-content:center;text-align:center;padding:8px;box-sizing:border-box;font-family:Poppins;font-weight:600;font-size:25px;line-height:1.16;color:${C.navy}}
.st{position:absolute;left:50%;top:50%;width:168px;height:168px;margin:-84px 0 0 -84px;border-radius:50%;background:${C.chestnut};opacity:0}
.bk{display:flex;align-items:center;gap:26px;margin:26px 10px 0;padding:22px 26px;border:3px solid ${C.line};border-radius:16px;font-family:'DM Serif Display';font-size:52px;line-height:1.1;color:${C.navy}}
.dot{flex:none;width:86px;height:86px;border-radius:50%;background:${C.chestnut};display:flex;align-items:center;justify-content:center;transform:scale(0)}
#end{position:absolute;inset:0;background:${C.cream};opacity:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 80px}
#cov{position:absolute;inset:0;background:${C.navy};display:none}
</style></head><body><div id="f">
<div class="abs head" id="h1">Job hunt bingo.<p class="sub" id="h1b">How many have you had?</p></div>
<div class="abs head" id="h2" style="font-size:120px;color:${C.buff}">BINGO.<p class="sub" id="h2b" style="font-size:46px;color:${C.cream}">&hellip;unfortunately.</p></div>
<div class="abs head" id="h3" style="font-size:74px">How many did you get? <span style="color:${C.buff}">Comment your score.</span></div>
<p class="abs head" id="h4" style="font-size:74px">Now try <span style="color:${C.buff}">Kestrel bingo.</span></p>
<div class="abs" id="card"><div id="spin" style="position:relative;width:${CW}px;height:${96 + 14 + 4 * CELL + 3 + 36}px;transform-style:preserve-3d">
  <div class="face" id="front"><div class="hd">JOB HUNT BINGO</div><div class="grid">${SQUARES.map((t, i) => `<div class="sq" id="q${i}"><div class="st" id="s${i}"></div><span style="position:relative">${t}</span></div>`).join("")}</div></div>
  <div class="face" id="backf" style="transform:rotateY(180deg);height:100%"><div class="hd">KESTREL BINGO</div>
    ${BACK.map((t, i) => `<div class="bk"><div class="dot" id="bd${i}"><svg viewBox="0 0 24 24" width="54" height="54" fill="none" stroke="${C.cream}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>${t}</div>`).join("")}
    <p style="margin:34px 10px 0;font-family:Poppins;font-weight:600;font-size:34px;color:${C.chestnut}">Every job on Kestrel Eye Care Jobs.</p></div>
</div></div>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><g id="perch">${PERCH.replace('id="perch"', 'id="pb"')}${BEAK(16, -186)}</g></svg>
<div id="end">
<img src="${brand("kestrel-lockup-full.svg")}" alt="" style="width:820px;display:block">
<p id="e1" style="font-family:'DM Serif Display';font-size:60px;color:${C.navy};margin-top:80px">A job hunt with no bingo card.</p>
<p id="e2" style="font-family:Poppins;font-weight:600;font-size:40px;line-height:1.45;color:${C.chestnut};margin-top:40px">Pre launch is open: link in bio</p>
</div>
<div id="cov">
<p class="abs" style="left:120px;right:120px;top:300px;text-align:center;font-family:'DM Serif Display';font-size:100px;line-height:1.04;color:${C.cream}">Job hunt <span style="color:${C.buff}">bingo.</span></p>
<div class="abs" style="left:150px;top:560px;width:780px;background:${C.paper};border-radius:22px;padding:18px;box-sizing:border-box">
  <div class="hd">JOB HUNT BINGO</div>
  <div class="grid" style="grid-template-columns:repeat(3,248px);grid-auto-rows:220px">${[0, 2, 3, 6, 9, 5].map((i) => `<div class="sq" style="font-size:28px"><div class="st" style="opacity:.42;width:190px;height:190px;margin:-95px 0 0 -95px;${[0, 6, 9].includes(i) ? "" : "display:none"}"></div><span style="position:relative">${SQUARES[i]}</span></div>`).join("")}</div></div>
<p class="abs" style="left:120px;right:120px;top:1290px;text-align:center;font-family:Poppins;font-weight:600;font-size:44px;color:${C.buff}">How many have you had?</p>
</div>
</div>
<script>
const T = ${JSON.stringify(T)}, STAMPS = ${JSON.stringify(STAMPS)}, ROW = ${JSON.stringify(ROW)}, FREE = ${FREE};
const BEAT = ${BEAT}, B = (n) => 0.535 + n * BEAT, CX = ${CX}, CY = ${CY}, CW = ${CW};
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const out = (x) => 1 - Math.pow(1 - x, 3);
const io = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const back = (x) => { const c = 2.0; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const el = (id) => document.getElementById(id);
const stampAt = {}; STAMPS.forEach(([i, n]) => { stampAt[i] = B(n); }); stampAt[FREE] = 0.6;
window.render = (t) => {
  const fade = (id, a, gone) => { const v = out(span(t, a, a + 0.3)); el(id).style.opacity = v * (1 - span(t, gone - 0.25, gone)); el(id).style.transform = "translateY(" + 16 * (1 - v) + "px)"; };
  fade("h1", T.title, T.bingo); fade("h1b", B(0), T.bingo); fade("h2", T.bingo, T.comment); fade("h2b", T.sadly, T.comment); fade("h3", T.comment, T.flip); fade("h4", T.flip, T.end);
  // The card drops in, then flips over to Kestrel bingo.
  const din = span(t, 0, 0.45);
  const fl = io(span(t, T.flip, T.flip + 0.7));
  el("card").style.transform = "translateY(" + (-1400 * (1 - out(din))) + "px)";
  el("spin").style.transform = "rotateY(" + 180 * fl + "deg) scale(" + (1 - 0.08 * Math.sin(Math.PI * fl)) + ")";
  // The stamps: a quick squash as each lands, the square text turns cream.
  for (let i = 0; i < 16; i++) {
    const a = stampAt[i], s = a === undefined ? 0 : span(t, a, a + 0.18), st = el("s" + i), q = el("q" + i);
    st.style.opacity = s > 0 ? 0.42 : 0; st.style.transform = "scale(" + (s <= 0 ? 0 : 1.35 - 0.35 * out(s)) + ")";
    
    q.style.transform = "scale(" + (1 + 0.1 * Math.sin(Math.PI * s)) + ")"; q.style.zIndex = s > 0 && s < 1 ? 2 : 1;
  }
  // BINGO: the finished row glows and pulses on the beat.
  const bg = span(t, T.bingo, T.bingo + 0.3);
  ROW.forEach((i) => { const q = el("q" + i); q.style.background = bg > 0 ? "rgba(216,180,138," + (0.55 + 0.25 * Math.sin((t - T.bingo) * Math.PI * 2 / BEAT)) + ")" : "transparent"; });
  T.back.forEach((a, i) => { const v = span(t, a, a + 0.25); el("bd" + i).style.transform = "scale(" + (v <= 0 ? 0 : back(v)) + ")"; });
  // The kestrel on the top right corner of the card: flinches at each stamp, a sigh at BINGO, a hop for Kestrel bingo.
  let fli = 0; STAMPS.forEach(([i, n]) => { fli += 7 * Math.sin(Math.PI * span(t, B(n), B(n) + 0.3)); });
  const sigh = 12 * Math.sin(Math.PI * span(t, T.sadly, T.sadly + 1.0)), hop = 30 * Math.sin(Math.PI * span(t, T.back[2], T.back[2] + 0.35));
  el("perch").setAttribute("transform", "translate(800 " + (CY + 4 - (1400 * (1 - out(din))) - hop) + ") scale(0.85) rotate(" + (fli + sigh) + " 0 -100)");
  el("end").style.opacity = span(t, T.end, T.end + 0.4);
  const show = (id, a) => { const v = out(span(t, a, a + 0.45)); el(id).style.opacity = v; el(id).style.transform = "translateY(" + 18 * (1 - v) + "px)"; };
  show("e1", T.end + 0.5); show("e2", T.end + 1.1);
};
window.cover = () => { window.render(0); el("perch").style.opacity = 0; el("cov").style.display = "block"; };
</script></body></html>`;

const file = join(OUT, "bingo-reel.html");
writeFileSync(file, html);
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await tab.goto(pathToFileURL(file).href);
await tab.evaluate(() => document.fonts.ready);
await tab.waitForTimeout(300);
const frame = tab.locator("#f");
if (process.env.STILLS) {
  for (const t of [1.3, 2.9, 7.0, 9.6, 11.0, 12.5, 14.0, 16.5, 19.0]) {
    await tab.evaluate((x) => window.render(x), t);
    await frame.screenshot({ path: join(process.env.STILLS, `bg-${String(t).replace(".", "-")}.jpg`), type: "jpeg", quality: 80 });
  }
  await tab.evaluate(() => window.cover());
  await frame.screenshot({ path: join(process.env.STILLS, `bg-z-cover.jpg`), type: "jpeg", quality: 80 });
  if (process.env.STILLS_ONLY) { await browser.close(); process.exit(0); }
  await tab.goto(pathToFileURL(file).href); await tab.evaluate(() => document.fonts.ready);
}
const mp4 = join(OUT, "bingo-reel.mp4");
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
await frame.screenshot({ path: join(OUT, "bingo-reel-cover.jpg"), type: "jpeg", quality: 92 });
await browser.close();
console.log(`Built ${mp4} (logo at ${T.end.toFixed(2)} s)`);
