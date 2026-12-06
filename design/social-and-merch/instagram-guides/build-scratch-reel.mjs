// "Rockstar wanted" scratch card Reel (Steve, 6th December 2026), game Reels 4 of 8, for candidates: a lottery style ticket, "Scratch
// to reveal the pay"; a coin scratches 3 foil panels ("Competitive salary", "Pay: DOE", "Depends on the candidate"), NO WIN, "Why waste
// time scratching for the pay?", then on "I know I can treat you better" the ticket flips to a Kestrel job card with the pay printed
// (an Example: patient care coordinator in Ontario, $20 to $24 an hour, around Job Bank's $21.03 median for patient care and reception).
// Song: Treat You Better (Shawn Mendes, Canadian), Steve's recording: 83 beats a minute, B(n) = 0.123 + n x 0.7227 s; "I know I can treat
// you better" B(1) and B(26), "Tell me why are we wasting time" B(18); the logo comes in 3 beats after the flip, B(29). Not Rockstar (Photograph is already Nickelback). Side margins
// follow the tall phone crop rule. The kestrel call is added at the logo by ../audio/add-kestrel-call.mjs.
// Run from the repo root: node design/social-and-merch/instagram-guides/build-scratch-reel.mjs
// 1080 x 1920, 30 frames a second, 27 seconds. Needs ffmpeg. The cover is its own simple design.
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
const C = { navy: "#1B2B4B", chestnut: "#A4502C", deep: "#8C4024", cream: "#F7F1E6", paper: "#FBF8F2", line: "#E3D9C8", buff: "#D8B48A", slate: "#5A6672", mist: "#DCE3E6" };
const FPS = 30;
const SECONDS = 25;
const BEAT = 0.7227, B = (n) => 0.123 + n * BEAT;
const TX = 120, TY = 540, TW = 740, TH = 900;
const PANELS = [
  { t: "Competitive salary", at: B(3), dur: 0.7 },
  { t: "Pay: DOE", at: B(7), dur: 0.7 },
  { t: "Depends on the candidate", at: B(11), dur: 1.3 },
].map((p, i) => ({ ...p, x: TX + 40, y: TY + 190 + i * 230, w: TW - 80, h: 190 }));
const T = { title: 0.1, nowin: B(14), waste: B(18), flip: B(26), end: B(29) };
export const LOGO_AT = T.end;
const zig = (p) => { const pts = []; const rows = 4; for (let r = 0; r <= rows; r++) { const y = p.y + 20 + (r * (p.h - 40)) / rows; pts.push(r % 2 ? [p.x + p.w - 30, y] : [p.x + 30, y]); } return "M" + pts.map((q) => q.join(" ")).join(" L"); };

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Scratch to reveal the pay</title><style>
@font-face{font-family:'DM Serif Display';src:url(${font("dm-serif-display/files/dm-serif-display-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:600;src:url(${font("poppins/files/poppins-latin-600-normal.woff2")})}
body{margin:0}p{margin:0}
#f{width:1080px;height:1920px;position:relative;overflow:hidden;background:${C.navy}}
.abs{position:absolute}
.head{left:120px;right:330px;top:290px;font-family:'DM Serif Display';font-size:74px;line-height:1.06;color:${C.cream};opacity:0}
#tk{left:0;top:0;width:1080px;height:1920px;perspective:1800px}
.face{position:absolute;left:${TX}px;top:${TY}px;width:${TW}px;height:${TH}px;backface-visibility:hidden;border-radius:24px}
#back{background:${C.paper};transform:rotateY(180deg);padding:60px 56px;box-sizing:border-box}
#end{position:absolute;inset:0;background:${C.cream};opacity:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 80px}
#cov{position:absolute;inset:0;background:${C.navy};display:none}
</style></head><body><div id="f">
<p class="abs head" id="h1">Job ads <span style="color:${C.buff}">promise a lot.</span></p>
<p class="abs head" id="h2" style="font-size:68px">Why waste time <span style="color:${C.buff}">scratching for the pay?</span></p>
<p class="abs head" id="h3" style="font-size:68px">On Kestrel, <span style="color:${C.buff}">no scratching required.</span></p>
<div class="abs" id="tk"><div id="spin" style="position:absolute;inset:0;transform-style:preserve-3d;transform-origin:${TX + TW / 2}px ${TY + TH / 2}px">
 <div class="face" id="front" style="left:0;top:0;width:1080px;height:1920px;border-radius:0">
  <svg width="1080" height="1920" style="position:absolute;left:0;top:0;overflow:visible">
   <defs>${PANELS.map((p, i) => `<mask id="m${i}" maskUnits="userSpaceOnUse"><rect x="0" y="0" width="1080" height="1920" fill="white"/><path id="sp${i}" d="${zig(p)}" fill="none" stroke="black" stroke-width="86" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></mask>`).join("")}
   <pattern id="foil" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#C9CED6"/><path d="M0 24 L24 0" stroke="#E3E6EA" stroke-width="5"/><circle cx="6" cy="6" r="2" fill="#F4F5F7"/></pattern></defs>
   <rect x="${TX}" y="${TY}" width="${TW}" height="${TH}" rx="24" fill="${C.paper}"/>
   <rect x="${TX + 14}" y="${TY + 14}" width="${TW - 28}" height="${TH - 28}" rx="16" fill="none" stroke="${C.buff}" stroke-width="4" stroke-dasharray="14 10"/>
   <rect x="${TX + 30}" y="${TY + 30}" width="${TW - 60}" height="130" rx="14" fill="${C.chestnut}"/>
   <text x="${TX + TW / 2}" y="${TY + 100}" text-anchor="middle" font-family="DM Serif Display" font-size="62" fill="${C.cream}">ROCKSTAR WANTED</text>
   <text x="${TX + TW / 2}" y="${TY + 140}" text-anchor="middle" font-family="Poppins" font-weight="600" font-size="26" letter-spacing="3" fill="${C.buff}">SCRATCH TO REVEAL THE PAY</text>
   ${PANELS.map((p, i) => `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="14" fill="${C.cream}" stroke="${C.line}" stroke-width="3"/>
   <text x="${p.x + p.w / 2}" y="${p.y + p.h / 2 + 4}" text-anchor="middle" font-family="DM Serif Display" font-size="${i === 2 ? 50 : 58}" fill="${C.navy}">${p.t}</text>
   <text id="ta${i}" x="${p.x + p.w - 24}" y="${p.y + p.h - 22}" text-anchor="end" font-family="Poppins" font-weight="600" font-size="26" fill="${C.chestnut}" opacity="0">Try again</text>
   <rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="14" fill="url(#foil)" mask="url(#m${i})"/>`).join("")}
   <g id="nowin" opacity="0" transform="translate(${TX + TW / 2} ${TY + 520}) rotate(-12)"><rect x="-230" y="-70" width="460" height="140" rx="18" fill="${C.paper}" fill-opacity=".85" stroke="${C.chestnut}" stroke-width="10"/><text x="0" y="28" text-anchor="middle" font-family="DM Serif Display" font-size="96" fill="${C.chestnut}">NO WIN</text></g>
  </svg></div>
 <div class="face" id="back">
  <p style="font-family:Poppins;font-weight:600;font-size:26px;letter-spacing:.16em;color:${C.slate};text-align:right">EXAMPLE</p>
  <p style="font-family:Poppins;font-weight:600;font-size:30px;letter-spacing:.12em;color:${C.chestnut};margin-top:10px">KESTREL EYE CARE JOBS</p>
  <p style="font-family:'DM Serif Display';font-size:74px;line-height:1.05;color:${C.navy};margin-top:24px">Patient care coordinator</p>
  <p style="font-family:Poppins;font-weight:600;font-size:34px;color:${C.slate};margin-top:26px">Full time &middot; Ontario</p>
  <p id="bpay" style="font-family:'DM Serif Display';font-size:76px;color:${C.chestnut};margin-top:40px;white-space:nowrap;transform-origin:left center">$20 to $24 an hour</p>
  <p id="bt0" style="font-family:'DM Serif Display';font-size:46px;color:${C.navy};margin-top:40px">&check; Existing vacancy: Yes</p>
  <p id="bt1" style="font-family:'DM Serif Display';font-size:46px;color:${C.navy};margin-top:16px">&check; The pay, printed on the job</p>
 </div>
</div></div>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920">
  <g id="coin"><circle r="34" fill="${C.buff}" stroke="${C.deep}" stroke-width="5"/><circle r="24" fill="none" stroke="${C.deep}" stroke-width="2" opacity=".5"/><text y="12" text-anchor="middle" font-family="DM Serif Display" font-size="34" fill="${C.deep}">$</text></g>
  ${Array.from({ length: 24 }, (_, i) => `<rect id="fk${i}" width="10" height="6" fill="#C9CED6" opacity="0"/>`).join("")}
  ${Array.from({ length: 40 }, (_, i) => `<rect id="cf${i}" width="16" height="10" fill="${[C.buff, C.chestnut, C.cream][i % 3]}" opacity="0"/>`).join("")}
  <g id="perch">${PERCH.replace('id="perch"', 'id="pb"')}${BEAK(16, -186)}</g>
</svg>
<div id="end">
<img src="${brand("kestrel-lockup-full.svg")}" alt="" style="width:820px;display:block">
<p id="e1" style="font-family:'DM Serif Display';font-size:60px;color:${C.navy};margin-top:80px">Every job shows its pay.</p>
<p id="e2" style="font-family:Poppins;font-weight:600;font-size:40px;line-height:1.45;color:${C.chestnut};margin-top:40px">Pre launch is open: link in bio</p>
</div>
<div id="cov">
<p class="abs" style="left:120px;right:120px;top:300px;text-align:center;font-family:'DM Serif Display';font-size:100px;line-height:1.04;color:${C.cream}">Scratch to reveal <span style="color:${C.buff}">the pay?</span></p>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><g transform="translate(50 40)">
  <rect x="${TX}" y="${TY + 120}" width="${TW}" height="620" rx="24" fill="${C.paper}"/>
  <rect x="${TX + 30}" y="${TY + 150}" width="${TW - 60}" height="130" rx="14" fill="${C.chestnut}"/>
  <text x="${TX + TW / 2}" y="${TY + 225}" text-anchor="middle" font-family="DM Serif Display" font-size="62" fill="${C.cream}">ROCKSTAR WANTED</text>
  <rect x="${TX + 40}" y="${TY + 320}" width="${TW - 80}" height="190" rx="14" fill="${C.cream}" stroke="${C.line}" stroke-width="3"/>
  <text x="${TX + TW / 2}" y="${TY + 432}" text-anchor="middle" font-family="DM Serif Display" font-size="58" fill="${C.navy}">Pay: DOE</text>
  <rect x="${TX + 40}" y="${TY + 320}" width="${TW - 80}" height="190" rx="14" fill="#C9CED6" opacity=".93" style="clip-path:inset(0 0 0 52%)"/>
  <rect x="${TX + 40}" y="${TY + 540}" width="${TW - 80}" height="160" rx="14" fill="#C9CED6"/>
  <g transform="translate(${TX + 380} ${TY + 410})"><circle r="40" fill="${C.buff}" stroke="${C.deep}" stroke-width="5"/><text y="14" text-anchor="middle" font-family="DM Serif Display" font-size="40" fill="${C.deep}">$</text></g></g></svg>
</div>
</div>
<script>
const T = ${JSON.stringify(T)}, PANELS = ${JSON.stringify(PANELS)}, BEAT = ${BEAT}, TX = ${TX}, TY = ${TY}, TW = ${TW}, TH = ${TH};
const B = (n) => 0.123 + n * BEAT;
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const out = (x) => 1 - Math.pow(1 - x, 3);
const io = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const back = (x) => { const c = 1.8; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const el = (id) => document.getElementById(id);
window.render = (t) => {
  const fade = (id, a, gone) => { const v = out(span(t, a, a + 0.35)); el(id).style.opacity = v * (1 - span(t, gone - 0.25, gone)); el(id).style.transform = "translateY(" + 18 * (1 - v) + "px)"; };
  fade("h1", T.title, T.waste); fade("h2", T.waste, T.flip); fade("h3", T.flip, T.end);
  const drop = out(span(t, 0, 0.5));
  el("tk").style.transform = "translateY(" + (-1300 * (1 - drop)) + "px)";
  // The coin scratches each panel along a zigzag; foil flakes fly off it.
  let coin = null, scratching = false;
  PANELS.forEach((p, i) => {
    const k = span(t, p.at, p.at + p.dur), path = el("sp" + i);
    path.setAttribute("stroke-dashoffset", 1 - k);
    if (t >= p.at - 0.3 && t < p.at + p.dur + 0.2) { const L = path.getTotalLength(), q = path.getPointAtLength(L * k); coin = [q.x, q.y]; scratching = k > 0 && k < 1; }
    el("ta" + i).setAttribute("opacity", out(span(t, p.at + p.dur + 0.1, p.at + p.dur + 0.4)));
  });
  const c = el("coin");
  if (coin && t < T.flip) { c.setAttribute("transform", "translate(" + coin[0] + " " + (coin[1] - 6 * Math.abs(Math.sin(t * 30))) + ") rotate(" + (t * 400 % 360) + ")"); c.setAttribute("opacity", 1); }
  else c.setAttribute("opacity", 0);
  for (let i = 0; i < 24; i++) { const f = el("fk" + i), ph = ((t * 3 + i / 24) % 1);
    if (scratching && coin) { f.setAttribute("x", coin[0] + Math.cos(i * 2.3) * 120 * ph); f.setAttribute("y", coin[1] - 40 * ph + 260 * ph * ph); f.setAttribute("opacity", 0.9 * (1 - ph)); f.setAttribute("transform", "rotate(" + i * 37 + " " + coin[0] + " " + coin[1] + ")"); }
    else f.setAttribute("opacity", 0); }
  // NO WIN, then the flip to the Kestrel card on "I know I can treat you better", with confetti.
  const nw = span(t, T.nowin, T.nowin + 0.25), ng = span(t, T.flip - 0.3, T.flip);
  el("nowin").setAttribute("opacity", clamp(nw * 3) * (1 - ng));
  el("nowin").setAttribute("transform", "translate(" + (TX + TW / 2) + " " + (TY + 520) + ") rotate(-12) scale(" + (nw <= 0 ? 2 : 2 - out(nw)) + ")");
  const fl = io(span(t, T.flip, T.flip + 0.7));
  el("spin").style.transform = "rotateY(" + 180 * fl + "deg)";
  // The card's pay and ticks arrive one by one on the beat after the flip, so it keeps moving.
  const pv = span(t, T.flip + BEAT, T.flip + BEAT + 0.3); el("bpay").style.opacity = clamp(pv * 2); el("bpay").style.transform = "scale(" + (pv <= 0 ? 0.6 : 0.6 + 0.4 * back(pv)) + ")";
  [0, 1].forEach((i) => { const v = out(span(t, T.flip + BEAT * (1.7 + i * 0.6), T.flip + BEAT * (1.7 + i * 0.6) + 0.3)); el("bt" + i).style.opacity = v; el("bt" + i).style.transform = "translateX(" + -30 * (1 - v) + "px)"; });
  for (let i = 0; i < 40; i++) { const cf = el("cf" + i), k = span(t, T.flip + 0.4 + (i % 5) * 0.05, T.flip + 3.0);
    const x = TX + 40 + ((i * 97) % (TW - 80)), y = TY - 80 + 1100 * k + 40 * Math.sin(i + t * 5);
    cf.setAttribute("x", x); cf.setAttribute("y", y); cf.setAttribute("transform", "rotate(" + (i * 41 + t * 200) + " " + (x + 8) + " " + (y + 5) + ")"); cf.setAttribute("opacity", k > 0 && k < 1 ? 1 - k * 0.6 : 0); }
  // The kestrel on the ticket's top edge: leans in to watch each scratch, droops at NO WIN, hops at the flip.
  let lean = 0; PANELS.forEach((p) => { lean += 10 * Math.sin(Math.PI * span(t, p.at, p.at + p.dur)); });
  const droop = 9 * span(t, T.nowin, T.nowin + 0.5) * (1 - span(t, T.flip - 0.2, T.flip)), hop = 34 * Math.sin(Math.PI * span(t, T.flip + 0.2, T.flip + 0.55));
  el("perch").setAttribute("transform", "translate(780 " + (TY + 4 - 1300 * (1 - drop) - hop) + ") scale(0.85) rotate(" + (-lean + droop) + " 0 -100)");
  el("end").style.opacity = span(t, T.end, T.end + 0.4);
  const show = (id, a) => { const v = out(span(t, a, a + 0.45)); el(id).style.opacity = v; el(id).style.transform = "translateY(" + 18 * (1 - v) + "px)"; };
  show("e1", T.end + 0.5); show("e2", T.end + 1.1);
};
window.cover = () => { window.render(0); el("perch").style.opacity = 0; el("cov").style.display = "block"; };
</script></body></html>`;

const file = join(OUT, "scratch-reel.html");
writeFileSync(file, html);
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await tab.goto(pathToFileURL(file).href);
await tab.evaluate(() => document.fonts.ready);
await tab.waitForTimeout(300);
const frame = tab.locator("#f");
if (process.env.STILLS) {
  for (const t of [1.5, 2.6, 5.6, 8.6, 11.4, 14.0, 19.2, 20.5, 25.0]) {
    await tab.evaluate((x) => window.render(x), t);
    await frame.screenshot({ path: join(process.env.STILLS, `sc-${String(t).replace(".", "-")}.jpg`), type: "jpeg", quality: 80 });
  }
  await tab.evaluate(() => window.cover());
  await frame.screenshot({ path: join(process.env.STILLS, `sc-z-cover.jpg`), type: "jpeg", quality: 80 });
  if (process.env.STILLS_ONLY) { await browser.close(); process.exit(0); }
  await tab.goto(pathToFileURL(file).href); await tab.evaluate(() => document.fonts.ready);
}
const mp4 = join(OUT, "scratch-reel.mp4");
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
await frame.screenshot({ path: join(OUT, "scratch-reel-cover.jpg"), type: "jpeg", quality: 92 });
await browser.close();
console.log(`Built ${mp4} (logo at ${T.end.toFixed(2)} s)`);
