// "My heart will go on" Reel (Steve, 30th November 2026), Canadian classics series, for everyone, deliberately over the top: pins for
// jobs near and far, then a simple ship sails in and the kestrel spreads its wings at the bow as the song swells (a nod to the famous
// scene, drawn as our own ship and our own bird). Timed to My Heart Will Go On (Celine Dion), the key change chorus from Steve's
// recording: "You're here" about 0.5 s, "there's nothing I fear" 4.7 s, "my heart will go on" held to about 19 s, "We'll stay forever
// this way" 20.3 s, "you are safe in my heart" about 25 s, "my heart will go on and on" from about 30 s. Words on screen are Kestrel's
// own. Steve adds the song in Instagram. The kestrel call is added at the logo by ../audio/add-kestrel-call.mjs.
// Run from the repo root: node design/social-and-merch/instagram-guides/build-heart-go-on-reel.mjs
// 1080 x 1920, 30 frames a second, 35 seconds. Needs ffmpeg. The cover is its own simple design.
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
const C = { navy: "#1B2B4B", soft: "#2B3F5F", chestnut: "#A4502C", deep: "#8C4024", cream: "#F7F1E6", paper: "#FBF8F2", buff: "#D8B48A", slate: "#5A6672", mist: "#DCE3E6", wing: "#8A9BB4" };
const FPS = 30;
const SECONDS = 35;
const T = { open: 0.5, pins: 4.7, ship: 9.6, spread: 14.2, alert: 20.3, pay: 25.0, wink: 27.6, end: 30.6 };
export const LOGO_AT = T.end;
const PINS = [["Down the street", 150, 820, 0], ["Across the province", 420, 740, 1.5], ["Coast to coast", 700, 820, 3.0]];
const STARS = Array.from({ length: 40 }, (_, i) => ({ x: (i * 271) % 1080, y: 120 + ((i * 457) % 1000), r: 2 + (i % 3) }));
const BOW = [330, 1235]; // the tip of the bow, where the kestrel stands
// Our own simple ship: the bow points left, hull in navy with a chestnut stripe and a cream rail.
const SHIP = `<g><path d="M330 1245 L1200 1180 L1200 1460 L520 1460 Z" fill="#14213A"/><path d="M360 1262 L1200 1206 L1200 1226 L388 1282 Z" fill="${C.chestnut}"/>
  <path d="M330 1245 L1200 1180" stroke="${C.cream}" stroke-width="6"/><path d="M345 1218 L1200 1150" stroke="${C.cream}" stroke-width="4"/>
  ${Array.from({ length: 22 }, (_, i) => { const x = 360 + i * 40, y1 = 1243 - (i * 40 + 30) * (65 / 870); return `<path d="M${x} ${y1} V${y1 - 28}" stroke="${C.cream}" stroke-width="3"/>`; }).join("")}
  <rect x="820" y="1040" width="300" height="140" fill="${C.soft}"/><rect x="870" y="940" width="90" height="110" fill="${C.chestnut}"/><rect x="870" y="940" width="90" height="26" fill="#14213A"/>
  ${[0, 1, 2, 3].map((i) => `<circle cx="${860 + i * 70}" cy="1110" r="16" fill="${C.buff}" opacity=".85"/>`).join("")}</g>`;
const WING = (id, flip) => `<g id="${id}"><path d="M0 0 C ${flip * 60} -40, ${flip * 170} -40, ${flip * 230} -10 C ${flip * 180} 0, ${flip * 150} 20, ${flip * 120} 26 C ${flip * 90} 36, ${flip * 50} 30, 0 14 Z" fill="${C.wing}"/>
  <path d="M${flip * 60} -6 L${flip * 200} -12 M${flip * 50} 6 L${flip * 170} 6" stroke="${C.cream}" stroke-width="3" opacity=".7"/></g>`;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>My heart will go on</title><style>
@font-face{font-family:'DM Serif Display';src:url(${font("dm-serif-display/files/dm-serif-display-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:600;src:url(${font("poppins/files/poppins-latin-600-normal.woff2")})}
body{margin:0}p{margin:0}
#f{width:1080px;height:1920px;position:relative;overflow:hidden;background:${C.navy}}
.abs{position:absolute}
.head{left:80px;right:180px;top:290px;font-family:'DM Serif Display';font-size:82px;line-height:1.06;color:${C.cream};opacity:0}
.sub{font-family:Poppins;font-weight:600;font-size:40px;line-height:1.4;color:${C.buff};margin-top:26px;opacity:0}
.pin{position:absolute;font-family:Poppins;font-weight:600;font-size:34px;color:${C.cream};transform:translateX(-50%);white-space:nowrap;opacity:0}
#end{position:absolute;inset:0;background:${C.cream};opacity:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 80px}
#cov{position:absolute;inset:0;background:${C.navy};display:none}
</style></head><body><div id="f">
<svg class="abs" style="left:0;top:0" width="1080" height="1920">${STARS.map((s, i) => `<circle id="st${i}" cx="${s.x}" cy="${s.y}" r="${s.r}" fill="${C.cream}" opacity=".5"/>`).join("")}
<circle cx="900" cy="180" r="60" fill="${C.cream}" opacity=".9"/><circle cx="926" cy="162" r="55" fill="${C.navy}"/></svg>
<div class="abs head" id="h1">Looking for your next role <span style="color:${C.buff}">in eye care?</span></div>
<div class="abs head" id="h2" style="font-size:72px">Set a job alert for your role and province. <span style="color:${C.buff}">We&apos;ll find you wherever you are.</span></div>
<div class="abs head" id="h3" style="font-size:96px">Every job <span style="color:${C.buff}">shows its pay.</span><p class="sub" id="h3b">Yes, this is dramatic. So is finding the right clinic.</p></div>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920">
${PINS.map((p, i) => `<g id="pn${i}" opacity="0"><path d="M${p[1]} ${p[2]} c-22 -32 -32 -50 -32 -66 a32 32 0 0 1 64 0 c0 16 -10 34 -32 66 Z" fill="${C.chestnut}"/><circle cx="${p[1]}" cy="${p[2] - 66}" r="11" fill="${C.cream}"/></g>`).join("")}
<g id="ship">${SHIP}</g>
<g id="spark">${Array.from({ length: 18 }, (_, i) => `<circle id="sp${i}" r="${4 + (i % 3) * 3}" fill="${C.buff}" opacity="0"/>`).join("")}</g>
<g id="kb"><g transform="scale(-1 1)">${WING("wfar", 1)}${WING("wnear", -1)}${PERCH.replace('id="perch"', 'id="pb"')}${BEAK(16, -186)}</g></g>
<path id="sea" d="" fill="${C.soft}"/><path id="sea2" d="" fill="#22344F"/>
</svg>
${PINS.map((p, i) => `<p class="pin" id="pl${i}" style="left:${p[1]}px;top:${p[2] + 14}px">${p[0]}</p>`).join("")}
<div id="end">
<img src="${brand("kestrel-lockup-full.svg")}" alt="" style="width:820px;display:block">
<p id="e1" style="font-family:'DM Serif Display';font-size:60px;color:${C.navy};margin-top:80px">Near, far, wherever you are.</p>
<p id="e2" style="font-family:Poppins;font-weight:600;font-size:40px;line-height:1.45;color:${C.chestnut};margin-top:40px">Pre launch is open: link in bio</p>
</div>
<div id="cov">
<svg class="abs" style="left:0;top:0" width="1080" height="1920">${STARS.map((s) => `<circle cx="${s.x}" cy="${s.y}" r="${s.r}" fill="${C.cream}" opacity=".45"/>`).join("")}
<g transform="translate(-60 -60)">${SHIP}</g>
<g transform="translate(${BOW[0] - 60} ${BOW[1] - 60}) scale(-1 1)"><g transform="translate(-6 -118) rotate(-25)">${WING("cwf", 1)}</g><g transform="translate(6 -118) rotate(25)">${WING("cwn", -1)}</g>${PERCH.replace('id="perch"', 'id="cpb"')}${BEAK(16, -186)}</g>
<path d="M0 1400 Q135 1370 270 1400 T540 1400 T810 1400 T1080 1400 V1920 H0 Z" fill="${C.soft}"/></svg>
<div class="abs" style="left:90px;right:180px;top:300px;font-family:'DM Serif Display';font-size:100px;line-height:1.04;color:${C.cream}">Your next role, <span style="color:${C.buff}">near or far.</span></div>
</div>
</div>
<script>
const T = ${JSON.stringify(T)}, PINS = ${JSON.stringify(PINS)}, BOW = ${JSON.stringify(BOW)};
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const out = (x) => 1 - Math.pow(1 - x, 3);
const io = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const back = (x) => { const c = 1.8; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const el = (id) => document.getElementById(id);
const wave = (y, amp, ph) => { let d = "M0 " + y; for (let x = 0; x <= 1080; x += 30) d += " L" + x + " " + (y + amp * Math.sin(x / 90 + ph)); return d + " V1920 H0 Z"; };
window.render = (t) => {
  for (let i = 0; i < 40; i++) el("st" + i).setAttribute("opacity", 0.3 + 0.3 * Math.abs(Math.sin(t * 1.3 + i)));
  const fade = (id, a, gone) => { const v = out(span(t, a, a + 0.6)); el(id).style.opacity = v * (1 - span(t, gone - 0.4, gone)); el(id).style.transform = "translateY(" + 22 * (1 - v) + "px)"; };
  fade("h1", T.open, T.alert); fade("h2", T.alert, T.pay); fade("h3", T.pay, T.end); fade("h3b", T.wink, T.end);
  const pinGone = span(t, T.ship - 0.3, T.ship + 0.4);
  PINS.forEach((p, i) => { const a = T.pins + p[3], v = span(t, a, a + 0.35), g = el("pn" + i);
    g.setAttribute("opacity", clamp(v * 2) * (1 - pinGone)); g.setAttribute("transform", "translate(0 " + (-50 * (1 - out(v))) + ")");
    el("pl" + i).style.opacity = out(v) * (1 - pinGone); });
  // The ship sails in from the right and rocks on the swell; it surges forward a little as the wings open.
  const sail = io(span(t, T.ship, T.ship + 3.4)), surge = 40 * io(span(t, T.spread, T.spread + 1.5));
  const rock = 6 * Math.sin(t * 1.6), dx = 900 * (1 - sail) - surge;
  el("ship").setAttribute("transform", "translate(" + dx + " " + rock + ")");
  el("sea").setAttribute("d", wave(1400, 14, t * 1.8)); el("sea2").setAttribute("d", wave(1470, 10, t * 2.4 + 1));
  // The kestrel at the bow: it arrives with the ship, then spreads its wings wide on the swell.
  const op = io(span(t, T.spread, T.spread + 1.2));
  const flutter = 4 * Math.sin(t * 2.4) * op, ws = 0.35 + 0.65 * op;
  el("wfar").setAttribute("transform", "translate(-6 -118) rotate(" + (55 - 80 * op + flutter) + ") scale(" + ws + ")");
  el("wnear").setAttribute("transform", "translate(6 -118) rotate(" + (-55 + 80 * op - flutter) + ") scale(" + ws + ")");
  el("wfar").setAttribute("opacity", op); el("wnear").setAttribute("opacity", op);
  el("kb").setAttribute("transform", "translate(" + (BOW[0] + dx) + " " + (BOW[1] + rock - 6) + ") scale(1.05) rotate(" + (-6 * op) + ")");
  for (let i = 0; i < 18; i++) { const a = i * 20 * Math.PI / 180, k = span(t, T.spread + 0.3 + (i % 3) * 0.2, T.spread + 2.0 + (i % 3) * 0.2), r = 90 + 260 * out(k);
    const c = el("sp" + i); c.setAttribute("cx", BOW[0] + dx + Math.cos(a) * r); c.setAttribute("cy", BOW[1] - 140 + Math.sin(a) * r * 0.8); c.setAttribute("opacity", k > 0 ? 0.9 * (1 - k) : 0); }
  el("end").style.opacity = span(t, T.end, T.end + 0.5);
  const show = (id, a) => { const v = out(span(t, a, a + 0.5)); el(id).style.opacity = v; el(id).style.transform = "translateY(" + 18 * (1 - v) + "px)"; };
  show("e1", T.end + 0.7); show("e2", T.end + 1.4);
};
window.cover = () => { window.render(0); el("cov").style.display = "block"; };
</script></body></html>`;

const file = join(OUT, "heart-go-on-reel.html");
writeFileSync(file, html);
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await tab.goto(pathToFileURL(file).href);
await tab.evaluate(() => document.fonts.ready);
await tab.waitForTimeout(300);
const frame = tab.locator("#f");
if (process.env.STILLS) {
  for (const t of [3.0, 8.5, 12.0, 15.0, 16.5, 22.0, 28.5, 33.0]) {
    await tab.evaluate((x) => window.render(x), t);
    await frame.screenshot({ path: join(process.env.STILLS, `hg2-${String(t).replace(".", "-")}.jpg`), type: "jpeg", quality: 80 });
  }
  await tab.evaluate(() => window.cover());
  await frame.screenshot({ path: join(process.env.STILLS, `hg2-z-cover.jpg`), type: "jpeg", quality: 80 });
  if (process.env.STILLS_ONLY) { await browser.close(); process.exit(0); }
  await tab.goto(pathToFileURL(file).href); await tab.evaluate(() => document.fonts.ready);
}
const mp4 = join(OUT, "heart-go-on-reel.mp4");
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
await frame.screenshot({ path: join(OUT, "heart-go-on-reel-cover.jpg"), type: "jpeg", quality: 92 });
await browser.close();
console.log(`Built ${mp4} (logo at ${T.end} s)`);
