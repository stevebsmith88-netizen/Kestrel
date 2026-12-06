// "200 followers" Reel (Steve, 6th December 2026): an eye chart in a dim exam room. The big E on the top line (the line everyone can
// read) flips to 200, the chart spells THANK YOU FOR FOLLOWING KESTREL line by line, a phoropter asks "Better 1... or 2?" (lens 1 blurry,
// lens 2 clear), and the bottom line reads "Pre launch is open". Nothing about 20/200 vision itself. Song: I Can See Clearly Now
// (Johnny Nash), Steve's recording, timed below. The kestrel perches on the
// chart's frame (a new perch). The kestrel call is added at the logo by ../audio/add-kestrel-call.mjs.
// Run from the repo root: node design/social-and-merch/instagram-guides/build-200-chart-reel.mjs
// 1080 x 1920, 30 frames a second. Needs ffmpeg. The cover is its own simple design.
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
const C = { navy: "#1B2B4B", dark: "#121D33", chestnut: "#A4502C", cream: "#F7F1E6", paper: "#FBF8F2", buff: "#D8B48A", slate: "#5A6672", mist: "#DCE3E6" };
const FPS = 30;
const SECONDS = 30.5;
// Timed to Steve's recording (6th December 2026): 122.5 beats a minute, B(n) = 0.411 + n x 0.4898 s. "I can see clearly now" B(4)
// (the E flips to 200), "I can see all obstacles" B(20) (the phoropter), "Gone are the dark clouds that had me blind" B(36) (lens 2
// clears), "It's gonna be a bright" B(48) (the logo), "sunshiny day" B(56) (Pre launch is open).
const BEAT = 0.4898, B = (n) => 0.411 + n * BEAT;
const T = { on: B(1), ask: B(1) + 0.1, e: B(2), laser: B(2) + 0.25, flip: B(4), rows: B(8), step: 2 * BEAT, phor: B(19), better: B(20), lens1: B(24), lens2: B(30), clear: B(36), two: B(37), away: B(42), bottom: B(43), end: B(48), pre: B(56) };
export const LOGO_AT = T.end;
const CH = { x: 120, y: 480, w: 640, h: 990 }; // the chart panel
const ROWS = [["THANK", 104, 840], ["YOU", 88, 970], ["FOR", 72, 1085], ["FOLLOWING", 56, 1185], ["KESTREL", 44, 1270]];
const BOTTOM = ["PRE LAUNCH IS OPEN", 30, 1370];

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>200 followers</title><style>
@font-face{font-family:'DM Serif Display';src:url(${font("dm-serif-display/files/dm-serif-display-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:600;src:url(${font("poppins/files/poppins-latin-600-normal.woff2")})}
body{margin:0}p{margin:0}
#f{width:1080px;height:1920px;position:relative;overflow:hidden;background:radial-gradient(circle at 440px 900px, ${C.navy} 0%, ${C.dark} 70%)}
.abs{position:absolute}
.head{left:80px;right:420px;top:290px;font-family:'DM Serif Display';font-size:64px;line-height:1.08;color:${C.cream};opacity:0}
#chart{left:${CH.x}px;top:${CH.y}px;width:${CH.w}px;height:${CH.h}px;background:${C.paper};border:14px solid #2A3A57;border-radius:10px;box-sizing:border-box;box-shadow:0 0 120px rgba(251,248,242,.25);opacity:0}
.row{position:absolute;left:0;right:0;text-align:center;font-family:Arial,Helvetica,sans-serif;font-weight:700;color:#C9CED6;letter-spacing:.18em;transform:translateY(-50%)}
#big{position:absolute;left:0;right:0;top:${330 - CH.y + CH.y}px;text-align:center;font-family:Arial,Helvetica,sans-serif;font-weight:700;color:${C.navy};font-size:230px;line-height:1;opacity:0}
#lens1,#lens2{position:absolute;width:300px;height:300px;border-radius:50%;overflow:hidden;background:${C.paper};box-shadow:inset 0 0 0 16px #2A3A57}
.lt{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;font-family:Arial,Helvetica,sans-serif;font-weight:700;font-size:48px;line-height:1.05;color:${C.navy}}
#end{position:absolute;inset:0;background:${C.cream};opacity:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 80px}
#cov{position:absolute;inset:0;display:none;background:radial-gradient(circle at 440px 900px, ${C.navy} 0%, ${C.dark} 70%)}
</style></head><body><div id="f">
<p class="abs head" id="h1">Can you read the top line?</p>
<p class="abs head" id="h2">200 of you. <span style="color:${C.buff}">Thank you.</span></p>
<p class="abs head" id="h3">Better 1&hellip; or 2?</p>
<p class="abs head" id="h4">2. <span style="color:${C.buff}">Definitely 2.</span></p>
<p class="abs head" id="h5" style="font-size:56px">The bottom line: <span style="color:${C.buff}">launch is weeks away.</span></p>
<div class="abs" id="chart">
  <div id="bigwrap" style="position:absolute;left:0;right:0;top:40px;height:250px;perspective:900px"><div id="big" style="top:0"><span id="bigE">E</span><span id="big200" style="display:none;color:${C.chestnut}">200</span></div></div>
  ${ROWS.map((r, i) => `<p class="row" id="r${i}" style="top:${r[2] - CH.y}px;font-size:${r[1]}px">${r[0]}</p>`).join("")}
  <p class="row" id="rb" style="top:${BOTTOM[2] - CH.y}px;font-size:${BOTTOM[1]}px">${BOTTOM[0]}</p>
  <div id="line" style="position:absolute;left:40px;right:40px;height:4px;background:${C.chestnut};opacity:0"></div>
</div>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><circle id="laser" r="14" fill="${C.chestnut}" opacity="0"/><circle id="laser2" r="30" fill="${C.chestnut}" opacity="0"/>
<g id="perch">${PERCH.replace('id="perch"', 'id="pb"')}${BEAK(16, -186)}</g></svg>
<div class="abs" id="phor" style="left:100px;top:860px;width:680px;height:420px;opacity:0">
  <div style="position:absolute;left:0;right:0;top:130px;height:120px;background:#2A3A57;border-radius:44px"></div>
  <div id="lens1" style="left:20px;top:40px"><div class="lt" id="l1t" style="filter:blur(9px)">200<br>followers</div></div>
  <div id="lens2" style="left:360px;top:40px"><div class="lt" id="l2t">200<br>followers</div></div>
  <p id="n1" style="position:absolute;left:150px;top:352px;font-family:Poppins;font-weight:600;font-size:44px;color:${C.navy}">1</p>
  <p id="n2" style="position:absolute;left:490px;top:352px;font-family:Poppins;font-weight:600;font-size:44px;color:${C.navy}">2</p>
</div>
<div id="end">
<img src="${brand("kestrel-lockup-full.svg")}" alt="" style="width:820px;display:block">
<p id="e1" style="font-family:'DM Serif Display';font-size:60px;color:${C.navy};margin-top:80px">Thank you for 200.</p>
<p id="e2" style="font-family:Poppins;font-weight:600;font-size:40px;line-height:1.45;color:${C.chestnut};margin-top:40px">Pre launch is open: link in bio</p>
</div>
<div id="cov">
<div class="abs" style="left:${CH.x}px;top:${CH.y}px;width:${CH.w}px;height:${CH.h}px;background:${C.paper};border:14px solid #2A3A57;border-radius:10px;box-sizing:border-box;box-shadow:0 0 120px rgba(251,248,242,.25)">
  <p style="position:absolute;left:0;right:0;top:60px;text-align:center;font-family:Arial,Helvetica,sans-serif;font-weight:700;font-size:230px;line-height:1;color:${C.chestnut}">200</p>
  ${ROWS.map((r) => `<p class="row" style="top:${r[2] - CH.y}px;font-size:${r[1]}px;color:${C.navy}">${r[0]}</p>`).join("")}</div>
<p class="abs" style="left:90px;right:420px;top:290px;font-family:'DM Serif Display';font-size:84px;line-height:1.04;color:${C.cream}">Thank you <span style="color:${C.buff}">for 200.</span></p>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><g transform="translate(690 ${CH.y + 6}) scale(0.9)">${PERCH.replace('id="perch"', 'id="cpb"')}${BEAK(16, -186)}</g></svg>
</div>
</div>
<script>
const T = ${JSON.stringify(T)}, CH = ${JSON.stringify(CH)}, ROWS = ${JSON.stringify(ROWS)}, BOTTOM = ${JSON.stringify(BOTTOM)};
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const out = (x) => 1 - Math.pow(1 - x, 3);
const io = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const back = (x) => { const c = 1.8; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const el = (id) => document.getElementById(id);
window.render = (t) => {
  const fade = (id, a, gone) => { const v = out(span(t, a, a + 0.35)); el(id).style.opacity = v * (1 - span(t, gone - 0.25, gone)); el(id).style.transform = "translateY(" + 18 * (1 - v) + "px)"; };
  fade("h1", T.ask, T.flip); fade("h2", T.flip, T.phor); fade("h3", T.better, T.two); fade("h4", T.two, T.away + 0.3); fade("h5", T.bottom + 0.2, T.end);
  // The chart flickers on like a projector.
  const fl = t < T.on ? 0 : t < T.on + 0.4 ? (Math.sin(t * 90) > 0 ? 1 : 0.3) : 1;
  el("chart").style.opacity = fl;
  const ev = span(t, T.e, T.e + 0.35); el("big").style.opacity = clamp(ev * 2); el("big").style.transform = "scale(" + (ev <= 0 ? 0.6 : 0.6 + 0.4 * back(ev)) + ")";
  // The E flips to 200.
  const fp = span(t, T.flip, T.flip + 0.5), ang = 180 * io(fp);
  el("bigwrap").firstElementChild.style.transform = "rotateY(" + (ang > 90 ? ang - 180 : ang) + "deg)";
  el("bigE").style.display = ang > 90 ? "none" : "inline"; el("big200").style.display = ang > 90 ? "inline" : "none";
  // The laser dot circles the E, then underlines each line as it lights up.
  const lz = span(t, T.laser, T.flip), lx = 440 + 150 * Math.cos(lz * 2 * Math.PI * 1.2), ly = CH.y + 165 + 110 * Math.sin(lz * 2 * Math.PI * 1.2);
  let dx = lx, dy = ly, dOn = t >= T.laser && t < T.flip + 0.2;
  ROWS.forEach((r, i) => { const a = T.rows + i * T.step, v = span(t, a, a + 0.25), e = el("r" + i);
    e.style.color = v > 0 ? "${C.navy}" : "#C9CED6"; e.style.transform = "translateY(-50%) scale(" + (1 + 0.12 * Math.sin(Math.PI * v)) + ")";
    if (t >= a && t < a + T.step) { dOn = true; dx = 440 - 260 + 520 * span(t, a, a + 0.5); dy = r[2] + r[1] * 0.62; } });
  const bv = span(t, T.bottom, T.bottom + 0.3); el("rb").style.color = bv > 0 ? "${C.chestnut}" : "#C9CED6"; el("rb").style.transform = "translateY(-50%) scale(" + (1 + 0.25 * Math.sin(Math.PI * bv)) + ")";
  if (t >= T.bottom && t < T.bottom + 1.0) { dOn = true; dx = 440 - 180 + 360 * span(t, T.bottom, T.bottom + 0.9); dy = BOTTOM[2] + 26; }
  el("laser").setAttribute("cx", dx); el("laser").setAttribute("cy", dy); el("laser2").setAttribute("cx", dx); el("laser2").setAttribute("cy", dy);
  el("laser").setAttribute("opacity", dOn ? 1 : 0); el("laser2").setAttribute("opacity", dOn ? 0.25 : 0);
  // The phoropter swings down over the chart: lens 1 blurry, lens 2 clear.
  const pin = io(span(t, T.phor, T.phor + 0.6)), pout = io(span(t, T.away, T.away + 0.5));
  el("phor").style.opacity = pin * (1 - pout); el("phor").style.transform = "translateY(" + (-500 * (1 - pin) - 600 * pout) + "px) rotate(" + (-8 * (1 - pin)) + "deg)";
  const s1 = span(t, T.lens1, T.lens1 + 0.3), s2 = span(t, T.lens2, T.lens2 + 0.3);
  el("lens1").style.boxShadow = "inset 0 0 0 16px #2A3A57" + (s1 > 0 && t < T.lens2 ? ", 0 0 0 10px ${C.buff}" : "");
  el("lens2").style.boxShadow = "inset 0 0 0 16px #2A3A57" + (s2 > 0 ? ", 0 0 0 10px ${C.buff}" : "");
  el("l2t").style.filter = "blur(" + (9 * (1 - out(span(t, T.clear, T.clear + 0.5)))) + "px)";
  // The kestrel on the chart's frame: peers at the E, nods along the lines, a hop on "2".
  const peer = 12 * Math.sin(Math.PI * span(t, T.e, T.e + 1.2)), hop = 26 * Math.sin(Math.PI * span(t, T.two, T.two + 0.35)) + 20 * Math.sin(Math.PI * span(t, T.flip, T.flip + 0.35));
  let nod = 0; ROWS.forEach((r, i) => { nod += 6 * Math.sin(Math.PI * span(t, T.rows + i * T.step, T.rows + i * T.step + 0.3)); });
  el("perch").setAttribute("transform", "translate(690 " + (CH.y + 6 - hop) + ") scale(0.9) rotate(" + (peer + nod) + " 0 -100)");
  el("perch").style.opacity = fl;
  el("end").style.opacity = span(t, T.end, T.end + 0.4);
  const show = (id, a) => { const v = out(span(t, a, a + 0.45)); el(id).style.opacity = v; el(id).style.transform = "translateY(" + 18 * (1 - v) + "px)"; };
  show("e1", T.end + 0.5); show("e2", T.pre);
};
window.cover = () => { window.render(0); el("cov").style.display = "block"; };
</script></body></html>`;

const file = join(OUT, "200-chart-reel.html");
writeFileSync(file, html);
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await tab.goto(pathToFileURL(file).href);
await tab.evaluate(() => document.fonts.ready);
await tab.waitForTimeout(300);
const frame = tab.locator("#f");
if (process.env.STILLS) {
  for (const t of [2.0, 3.0, 8.5, 13.0, 16.0, 18.8, 22.5, 28.5]) {
    await tab.evaluate((x) => window.render(x), t);
    await frame.screenshot({ path: join(process.env.STILLS, `ch-${String(t).replace(".", "-")}.jpg`), type: "jpeg", quality: 80 });
  }
  await tab.evaluate(() => window.cover());
  await frame.screenshot({ path: join(process.env.STILLS, `ch-z-cover.jpg`), type: "jpeg", quality: 80 });
  if (process.env.STILLS_ONLY) { await browser.close(); process.exit(0); }
  await tab.goto(pathToFileURL(file).href); await tab.evaluate(() => document.fonts.ready);
}
const mp4 = join(OUT, "200-chart-reel.mp4");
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
await frame.screenshot({ path: join(OUT, "200-chart-reel-cover.jpg"), type: "jpeg", quality: 92 });
await browser.close();
console.log(`Built ${mp4} (logo at ${T.end} s)`);
