// "200 followers" Reel (Steve, 6th December 2026), seen from the exam chair: the screen is the view through a phoropter at an eye chart.
// It starts blurry; each click of the lens sharpens it (the big E on the top line flips to 200, then THANK YOU FOR FOLLOWING KESTREL);
// "Better 1... or 2?" flips the lenses; then the view pulls back to show the phoropter and the kestrel optometrist in a white coat
// (a dress up of our illustration, like the Christmas hat; no stethoscope), pointing at the bottom line, "Pre launch is open". The dial
// on the rim ends on +2.00, a quiet nod to 200. Nothing about 20/200 vision itself.
// Song: I Can See Clearly Now (Johnny Nash), Steve's recording: 122.5 beats a minute, B(n) = 0.411 + n x 0.4898 s. "I can see clearly
// now" B(4), "I can see all obstacles" B(20), "Gone are the dark clouds that had me blind" B(36), "It's gonna be a bright" B(48),
// "sunshiny day" B(56). The kestrel call is added at the logo by ../audio/add-kestrel-call.mjs.
// Run from the repo root: node design/social-and-merch/instagram-guides/build-200-chart-reel.mjs
// 1080 x 1920, 30 frames a second, 30.5 seconds. Needs ffmpeg. The cover is its own simple design.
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
const C = { navy: "#1B2B4B", dark: "#0F1829", body: "#2A3A57", chestnut: "#A4502C", cream: "#F7F1E6", paper: "#FBF8F2", buff: "#D8B48A", slate: "#5A6672", mist: "#DCE3E6" };
const FPS = 30;
const SECONDS = 30.5;
const BEAT = 0.4898, B = (n) => 0.411 + n * BEAT;
const T = { open: B(1), ask: B(1) + 0.2, flip: B(4), rows: B(8), step: 2 * BEAT, better: B(20), one: B(22), two: B(28), clear: B(36), def: B(37), back: B(42), bottom: B(44), end: B(48), pre: B(56) };
export const LOGO_AT = T.end;
// The chart, drawn at full size (its own coordinates): the top line, 5 lines of words, and the bottom line.
const CHW = 640, CHH = 990;
const TOP = { y: 160, size: 230 };
const ROWS = [["THANK", 104, 360], ["YOU", 88, 490], ["FOR", 72, 605], ["FOLLOWING", 56, 705], ["KESTREL", 44, 790]];
const BOTTOM = ["PRE LAUNCH IS OPEN", 30, 890];
// Small labels down the left of the chart, as on a real Snellen chart: the top line is 20/200, the bottom line 20/20.
const LABELS = [["20/200", TOP.y], ...["20/100", "20/70", "20/50", "20/40", "20/30"].map((x, i) => [x, ROWS[i][2]]), ["20/20", BOTTOM[2]]];
const L = { x: 450, y: 880, r: 400 }; // the lens window on screen
const READ = ["+0.25", "+0.50", "+0.75", "+1.00", "+1.25", "+1.50", "+1.75", "+1.75", "+2.00"];
// The kestrel in a white coat with lapels and a pen in the pocket, over the illustration's body.
const COAT = `<clipPath id="coatclip"><rect x="-90" y="-151" width="180" height="200"/></clipPath>
  <g clip-path="url(#coatclip)">
    <ellipse cx="0" cy="-102" rx="49" ry="78" fill="${C.paper}" stroke="#C9CED6" stroke-width="3" transform="rotate(-12 0 -104)"/>
    <path d="M-34 -160 C -60 -110, -56 -50, -26 -4 C -10 -50, -6 -112, -14 -164 Z" fill="#F1ECE3" stroke="#C9CED6" stroke-width="3"/>
    <path d="M-27 -120 C -36 -92, -34 -60, -24 -30" fill="none" stroke="#DAD3C7" stroke-width="2.5"/>
  </g>
  <path d="M-6 -151 L7 -106 L-2 -140 Z" fill="#E6DED1" stroke="#C9CED6" stroke-width="2"/>
  <path d="M24 -151 L11 -106 L21 -138 Z" fill="#E6DED1" stroke="#C9CED6" stroke-width="2"/>
  <circle cx="9" cy="-88" r="4" fill="#C9CED6"/><circle cx="8" cy="-66" r="4" fill="#C9CED6"/>
  <rect x="18" y="-132" width="17" height="19" rx="3" fill="none" stroke="#C9CED6" stroke-width="2.5"/><rect x="23" y="-143" width="4.5" height="18" rx="2" fill="${C.chestnut}"/>`;
const chart = (id) => `<div id="${id}" style="position:absolute;left:0;top:0;width:${CHW}px;height:${CHH}px;background:${C.paper};border:14px solid ${C.body};border-radius:10px;box-sizing:border-box;transform-origin:0 0">
  <div id="${id}top" style="position:absolute;left:0;right:0;top:${TOP.y - 130}px;height:260px;perspective:900px"><div id="${id}big" style="text-align:center;font-family:Arial,Helvetica,sans-serif;font-weight:700;font-size:${TOP.size}px;line-height:260px;color:${C.navy}"><span id="${id}E">E</span><span id="${id}200" style="display:none;color:${C.chestnut}">200</span></div></div>
  ${ROWS.map((r, i) => `<p id="${id}r${i}" style="position:absolute;left:0;right:0;top:${r[2]}px;transform:translateY(-50%);margin:0;text-align:center;font-family:Arial,Helvetica,sans-serif;font-weight:700;letter-spacing:.18em;font-size:${r[1]}px;color:#C9CED6">${r[0]}</p>`).join("")}
  ${LABELS.map(([x, y]) => `<p style="position:absolute;left:34px;top:${y}px;transform:translateY(-50%);margin:0;font-family:Arial,Helvetica,sans-serif;font-size:20px;color:#A9B0BA">${x}</p>`).join("")}
  <p id="${id}rb" style="position:absolute;left:0;right:0;top:${BOTTOM[2]}px;transform:translateY(-50%);margin:0;text-align:center;font-family:Arial,Helvetica,sans-serif;font-weight:700;letter-spacing:.18em;font-size:${BOTTOM[1]}px;color:#C9CED6">${BOTTOM[0]}</p></div>`;
const PHOROPTER = `<g><path d="M-330 -120 Q-330 -190 -250 -190 L250 -190 Q330 -190 330 -120 L330 110 Q330 170 250 170 L-250 170 Q-330 170 -330 110 Z" fill="${C.body}"/>
  <rect x="-40" y="-260" width="80" height="80" rx="14" fill="${C.body}"/><rect x="-14" y="-420" width="28" height="170" fill="#22304A"/>
  ${[-160, 160].map((x) => `<circle cx="${x}" cy="-10" r="120" fill="#22304A"/><circle cx="${x}" cy="-10" r="78" fill="${C.mist}" opacity=".9"/><circle cx="${x}" cy="-10" r="78" fill="none" stroke="${C.slate}" stroke-width="6"/>
  ${Array.from({ length: 24 }, (_, i) => { const a = i * 15 * Math.PI / 180; return `<line x1="${x + Math.cos(a) * 96}" y1="${-10 + Math.sin(a) * 96}" x2="${x + Math.cos(a) * 110}" y2="${-10 + Math.sin(a) * 110}" stroke="${C.mist}" stroke-width="3" opacity=".6"/>`; }).join("")}`).join("")}
  <circle cx="0" cy="-120" r="30" fill="#22304A"/><circle cx="0" cy="110" r="26" fill="#22304A"/></g>`;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>200 followers</title><style>
@font-face{font-family:'DM Serif Display';src:url(${font("dm-serif-display/files/dm-serif-display-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:600;src:url(${font("poppins/files/poppins-latin-600-normal.woff2")})}
body{margin:0}p{margin:0}
#f{width:1080px;height:1920px;position:relative;overflow:hidden;background:${C.navy}}
.abs{position:absolute}
.head{left:80px;right:180px;top:280px;font-family:'DM Serif Display';font-size:68px;line-height:1.06;color:${C.cream};opacity:0;z-index:5}
#end{position:absolute;inset:0;background:${C.cream};opacity:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 80px;z-index:9}
#cov{position:absolute;inset:0;display:none;background:${C.navy};z-index:10}
</style></head><body><div id="f">
<!-- The room, seen once the view pulls back: the chart on the far wall, the phoropter in front, the kestrel optometrist beside it. -->
<div class="abs" id="room" style="inset:0;background:radial-gradient(circle at 450px 700px, ${C.navy} 0%, ${C.dark} 75%);opacity:0">
  <svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><g transform="translate(430 1260) scale(0.95)">${PHOROPTER}</g>
  <g id="opt" transform="translate(790 1330) scale(1.15)">${PERCH.replace('id="perch"', 'id="opb"')}${COAT}${BEAK(16, -186)}</g>
  <circle id="dot" r="9" fill="${C.chestnut}"/><circle id="dot2" r="22" fill="${C.chestnut}" opacity=".25"/></svg>
</div>
<!-- The world inside the lens: the chart, moved and scaled so the line being read sits in the middle of the lens. -->
<div class="abs" id="world" style="left:0;top:0;width:1080px;height:1920px;transform-origin:0 0">${chart("c")}</div>
<!-- The phoropter's lens: dark all round, a round window, a rim with dial marks and a reading. -->
<svg class="abs" id="lensmask" style="left:0;top:0" width="1080" height="1920">
  <defs><mask id="hole"><rect width="1080" height="1920" fill="white"/><circle id="holec" cx="${L.x}" cy="${L.y}" r="${L.r}" fill="black"/></mask>
  <radialGradient id="vig" cx="${L.x}" cy="${L.y}" r="${L.r}" gradientUnits="userSpaceOnUse"><stop offset=".78" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient></defs>
  <rect width="1080" height="1920" fill="${C.dark}" mask="url(#hole)"/>
  <circle id="vigc" cx="${L.x}" cy="${L.y}" r="${L.r}" fill="url(#vig)"/>
  <circle id="rim" cx="${L.x}" cy="${L.y}" r="${L.r + 18}" fill="none" stroke="${C.body}" stroke-width="40"/>
  <g id="dial">${Array.from({ length: 72 }, (_, i) => { const a = i * 5 * Math.PI / 180, r1 = L.r + 6, r2 = L.r + (i % 6 ? 20 : 30); return `<line x1="${L.x + Math.cos(a) * r1}" y1="${L.y + Math.sin(a) * r1}" x2="${L.x + Math.cos(a) * r2}" y2="${L.y + Math.sin(a) * r2}" stroke="${C.mist}" stroke-width="${i % 6 ? 2 : 4}" opacity=".7"/>`; }).join("")}</g>
  <rect x="${L.x - 90}" y="${L.y + L.r + 52}" width="180" height="62" rx="10" fill="${C.body}"/>
  <text id="read" x="${L.x}" y="${L.y + L.r + 96}" text-anchor="middle" font-family="Poppins" font-weight="600" font-size="38" fill="${C.buff}">+0.25</text>
  <text id="which" x="${L.x - L.r + 40}" y="${L.y - L.r + 90}" font-family="Poppins" font-weight="600" font-size="90" fill="${C.chestnut}" opacity="0">1</text>
</svg>
<p class="abs head" id="h1">Can you read the top line?</p>
<p class="abs head" id="h2">200 of you. <span style="color:${C.buff}">Thank you.</span></p>
<p class="abs head" id="h3">Better 1&hellip; or 2?</p>
<p class="abs head" id="h4">2. <span style="color:${C.buff}">Definitely 2.</span></p>
<p class="abs head" id="h5" style="font-size:60px">The bottom line: <span style="color:${C.buff}">launch is weeks away.</span></p>
<div id="end">
<img src="${brand("kestrel-lockup-full.svg")}" alt="" style="width:820px;display:block">
<p id="e1" style="font-family:'DM Serif Display';font-size:60px;color:${C.navy};margin-top:80px">Thank you for 200.</p>
<p id="e2" style="font-family:Poppins;font-weight:600;font-size:40px;line-height:1.45;color:${C.chestnut};margin-top:40px">Pre launch is open: link in bio</p>
</div>
<div id="cov">
<div class="abs" style="left:${540 - L.r}px;top:${L.y - L.r + 70}px;width:${2 * L.r}px;height:${2 * L.r}px;border-radius:50%;overflow:hidden;background:${C.paper};box-shadow:0 0 0 40px ${C.body}">
  <p style="position:absolute;left:0;right:0;top:170px;text-align:center;font-family:Arial,Helvetica,sans-serif;font-weight:700;font-size:250px;line-height:1;color:${C.chestnut}">200</p>
  <p style="position:absolute;left:0;right:0;top:470px;text-align:center;font-family:Arial,Helvetica,sans-serif;font-weight:700;letter-spacing:.18em;font-size:96px;color:${C.navy}">THANK</p>
  <p style="position:absolute;left:0;right:0;top:590px;text-align:center;font-family:Arial,Helvetica,sans-serif;font-weight:700;letter-spacing:.18em;font-size:80px;color:${C.navy}">YOU</p></div>
<p class="abs" style="left:90px;right:90px;top:290px;text-align:center;font-family:'DM Serif Display';font-size:84px;line-height:1.04;color:${C.cream}">Can you read <span style="color:${C.buff}">the top line?</span></p>
</div>
</div>
<script>
const T = ${JSON.stringify(T)}, L = ${JSON.stringify(L)}, ROWS = ${JSON.stringify(ROWS)}, TOP = ${JSON.stringify(TOP)}, BOTTOM = ${JSON.stringify(BOTTOM)}, READ = ${JSON.stringify(READ)};
const CHW = ${CHW}, CHH = ${CHH};
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const out = (x) => 1 - Math.pow(1 - x, 3);
const io = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const back = (x) => { const c = 1.8; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const lerp = (a, b, k) => a + (b - a) * k;
const el = (id) => document.getElementById(id);
window.render = (t) => {
  const fade = (id, a, gone) => { const v = out(span(t, a, a + 0.35)); el(id).style.opacity = v * (1 - span(t, gone - 0.25, gone)); el(id).style.transform = "translateY(" + 18 * (1 - v) + "px)"; };
  fade("h1", T.ask, T.flip); fade("h2", T.flip, T.better); fade("h3", T.better, T.def); fade("h4", T.def, T.back); fade("h5", T.bottom, T.end);
  // Where the lens looks: the top line, then each line as it is read, then the top again for 1 or 2.
  const rowAt = (i) => T.rows + i * T.step;
  let fy = TOP.y + 70, prev = TOP.y + 70, k = 1;
  for (let i = 0; i < ROWS.length; i++) { const a = rowAt(i) - 0.35; if (t >= a) { prev = fy; fy = ROWS[i][2]; k = io(span(t, a, a + 0.35)); } }
  if (t >= T.better - 0.4) { prev = ROWS[ROWS.length - 1][2]; fy = TOP.y + 120; k = io(span(t, T.better - 0.4, T.better)); }
  const focusY = lerp(prev, fy, k);
  // Blur: soft until the first click, a little soft as the lens moves to each line, then 1 soft, 2 softer, 2 clear.
  const steps = [26, 15, 11, 8, 6, 4, 3]; // before the first click, after it, then after each of the 5 lines
  let level = steps[0];
  if (t >= T.flip) level = steps[1];
  for (let i = 0; i < ROWS.length; i++) if (t >= rowAt(i)) level = steps[2 + i];
  const ease = (from, to, a) => lerp(from, to, out(span(t, a, a + 0.18)));
  let blur = t < T.flip ? steps[0] : ease(steps[0], steps[1], T.flip);
  for (let i = 0; i < ROWS.length; i++) { const a = rowAt(i); if (t >= a - 0.35 && t < a) blur = steps[1 + i] + 1.5; if (t >= a) blur = ease(steps[1 + i] + 1.5, steps[2 + i], a); }
  if (t >= T.one) blur = 3; if (t >= T.two) blur = 6; if (t >= T.clear) blur = 6 * (1 - out(span(t, T.clear, T.clear + 0.5)));
  // The world: inside the lens the chart is big and centred on the line being read; on the pull back it shrinks onto the far wall.
  const pb = io(span(t, T.back, T.back + 1.2));
  const sIn = 1.22, sOut = 0.5, s = lerp(sIn, sOut, pb);
  const cx = lerp(L.x, 430, pb), cy = lerp(L.y, 720, pb), fyy = lerp(focusY, CHH / 2, pb);
  el("world").style.transform = "translate(" + (cx - (CHW / 2) * s) + "px," + (cy - fyy * s) + "px) scale(" + s + ")";
  el("world").style.filter = "blur(" + blur * (1 - pb) + "px)";
  // The top line: E, then 200 on "I can see clearly now".
  const fp = span(t, T.flip, T.flip + 0.45), ang = 180 * io(fp);
  el("cbig").style.transform = "rotateY(" + (ang > 90 ? ang - 180 : ang) + "deg)";
  el("cE").style.display = ang > 90 ? "none" : "inline"; el("c200").style.display = ang > 90 ? "inline" : "none";
  ROWS.forEach((r, i) => { el("cr" + i).style.color = t >= rowAt(i) ? "${C.navy}" : "#C9CED6"; });
  el("crb").style.color = t >= T.bottom ? "${C.chestnut}" : "#C9CED6";
  // The lens: opens like an iris, its dial clicks round with each change, then it opens wide and fades on the pull back.
  const op = out(span(t, T.open - 0.3, T.open + 0.4));
  const r = L.r * op + 1600 * pb;
  el("holec").setAttribute("r", r); el("vigc").setAttribute("r", r); el("rim").setAttribute("r", r + 18);
  el("lensmask").style.opacity = 1 - span(t, T.back + 0.3, T.back + 1.0);
  const clicks = [T.flip, ...ROWS.map((_, i) => rowAt(i)), T.two, T.clear];
  let n = 0; clicks.forEach((c) => { if (t >= c) n++; });
  let turn = 0; clicks.forEach((c) => { turn += 15 * out(span(t, c, c + 0.15)); });
  el("dial").setAttribute("transform", "rotate(" + turn + " " + L.x + " " + L.y + ")");
  el("read").textContent = READ[Math.min(n, READ.length - 1)];
  const w1 = t >= T.one && t < T.two, w2 = t >= T.two && t < T.back;
  el("which").textContent = w2 ? "2" : "1"; el("which").setAttribute("opacity", w1 || w2 ? 1 : 0);
  // The room and the kestrel optometrist, pointing a light at the bottom line.
  el("room").style.opacity = span(t, T.back + 0.2, T.back + 0.9);
  const nod = 6 * Math.sin(Math.PI * span(t, T.bottom, T.bottom + 0.4));
  el("opt").setAttribute("transform", "translate(790 1330) scale(1.15) rotate(" + (-nod) + " 0 -100)");
  const dotOn = t >= T.bottom - 0.3 && t < T.end;
  const dx = 430 - 140 + 280 * span(t, T.bottom, T.bottom + 1.2), dy = 720 + (BOTTOM[2] - CHH / 2) * sOut + 4;
  el("dot").setAttribute("cx", dx); el("dot").setAttribute("cy", dy); el("dot2").setAttribute("cx", dx); el("dot2").setAttribute("cy", dy);
  el("dot").setAttribute("opacity", dotOn ? 1 : 0); el("dot2").setAttribute("opacity", dotOn ? 0.25 : 0);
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
if (process.env.COVER_ONLY) { await tab.evaluate(() => window.cover()); await frame.screenshot({ path: join(OUT, "200-chart-reel-cover.jpg"), type: "jpeg", quality: 92 }); await browser.close(); process.exit(0); }
if (process.env.STILLS) {
  for (const t of [1.6, 3.2, 4.7, 5.7, 6.7, 7.7, 8.7, 19.0, 23.0]) {
    await tab.evaluate((x) => window.render(x), t);
    await frame.screenshot({ path: join(process.env.STILLS, `pv-${String(t).replace(".", "-")}.jpg`), type: "jpeg", quality: 80 });
  }
  await tab.evaluate(() => window.cover());
  await frame.screenshot({ path: join(process.env.STILLS, `pv-z-cover.jpg`), type: "jpeg", quality: 80 });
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
