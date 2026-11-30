// "Heart of gold" Reel (Steve, 30th November 2026), Canadian classics series, for candidates and clinics: the kestrel searches coast
// to coast (example towns), a gold heart draws itself and the bird lands on it, then what a heart of gold looks like on Kestrel, and
// the turn to clinics. Timed to Heart of Gold (Neil Young), Steve's recording and breakdown: "Hollywood… Redwood" from 1.5 s, "crossed
// the ocean" from 7.2 s, "I've been in my mind" from 12.8 s to 23.1 s, "And I'm getting old" at 24.5 s, "Keeps me searchin'" at 30.3 s.
// Words on screen are Kestrel's own; every claim is something Kestrel does. Steve adds the song in Instagram. The kestrel call is
// added at the logo by ../audio/add-kestrel-call.mjs. The bird is the illustration, not the logo.
// Run from the repo root: node design/social-and-merch/instagram-guides/build-heart-of-gold-reel.mjs
// 1080 x 1920, 30 frames a second, 32.2 seconds. Needs ffmpeg. The cover is its own simple design.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"); // the copy already installed on the machine
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { FLY, PERCH } from "./kestrel-bird-side.mjs";
import { BEAK } from "./kestrel-christmas.mjs";

const ROOT = resolve(".");
const OUT = join(ROOT, "design/social-and-merch/instagram-guides");
const font = (f) => pathToFileURL(join(ROOT, "node_modules/@fontsource", f)).href;
const brand = (f) => pathToFileURL(join(ROOT, "public/brand", f)).href;
const C = { navy: "#1B2B4B", chestnut: "#A4502C", deep: "#8C4024", cream: "#F7F1E6", paper: "#FBF8F2", line: "#E3D9C8", buff: "#D8B48A", slate: "#5A6672" };
const FPS = 30;
const SECONDS = 32.2;
const T = { road: 1.5, ocean: 7.2, mind: 12.8, clinics: 24.5, find: 26.6, end: 28.6 };
export const LOGO_AT = T.end;
const PINS = [["Victoria", 150, 1150], ["Calgary", 320, 1060], ["Winnipeg", 490, 1120], ["Toronto", 660, 1030], ["Halifax", 820, 1110]];
const PIN_AT = (i) => (i === 0 ? 0.5 : T.road + 0.3 + i * 0.95);
const ITEMS = ["The pay, up front", "The clinic&apos;s own page to look around", "Follow the clinics you&apos;d love to work for"];
const ITEM_AT = (i) => T.mind + 0.4 + i * 3.2;
const HX = 450, HY = 640, HS = 1.5; // the heart: its dip (where the bird lands) is at (0, 80) before scaling
const HEART = "M0 80 C0 20 -60 -10 -110 20 C-170 60 -150 140 -100 180 L0 260 L100 180 C150 140 170 60 110 20 C60 -10 0 20 0 80 Z";

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Heart of gold</title><style>
@font-face{font-family:'DM Serif Display';src:url(${font("dm-serif-display/files/dm-serif-display-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:600;src:url(${font("poppins/files/poppins-latin-600-normal.woff2")})}
body{margin:0}p{margin:0}
#f{width:1080px;height:1920px;position:relative;overflow:hidden;background:${C.cream}}
.abs{position:absolute}
.head{left:80px;right:160px;font-family:'DM Serif Display';font-size:84px;line-height:1.05;color:${C.navy};opacity:0}
.sub{font-family:Poppins;font-weight:600;font-size:40px;color:${C.chestnut};margin-top:26px;opacity:0}
.pin{position:absolute;font-family:Poppins;font-weight:600;font-size:30px;color:${C.slate};transform:translateX(-50%);opacity:0;white-space:nowrap}
.it{display:flex;align-items:center;gap:18px;margin-top:26px;font-family:'DM Serif Display';font-size:52px;line-height:1.1;color:${C.navy};opacity:0}
#end{position:absolute;inset:0;background:${C.cream};opacity:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 80px}
#cov{position:absolute;inset:0;background:${C.cream};display:none}
</style></head><body><div id="f">
<div class="abs head" id="h1" style="top:290px">Looking for a clinic with a <span style="color:${C.deep}">heart of gold?</span><p class="sub" id="h1b">Searching coast to coast.</p></div>
<p class="abs head" id="h2" style="top:290px">A heart of gold, <span style="color:${C.deep}">on Kestrel:</span></p>
<div class="abs head" id="h3" style="top:290px;font-size:76px">Clinics, the people with hearts of gold are <span style="color:${C.deep}">looking for you too.</span></div>
<p class="abs head" id="h4" style="top:330px;font-size:96px">Find each other <span style="color:${C.deep}">on Kestrel.</span></p>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920">
<path id="route" d="M${PINS.map((p) => `${p[1]} ${p[2]}`).join(" L")}" fill="none" stroke="${C.buff}" stroke-width="6" stroke-dasharray="4 18" stroke-linecap="round" opacity="0"/>
${PINS.map((p, i) => `<g id="pn${i}" opacity="0"><path d="M${p[1]} ${p[2]} c-18 -26 -26 -40 -26 -54 a26 26 0 0 1 52 0 c0 14 -8 28 -26 54 Z" fill="${C.chestnut}"/><circle cx="${p[1]}" cy="${p[2] - 54}" r="9" fill="${C.cream}"/></g>`).join("")}
<g id="hg" transform="translate(${HX} ${HY}) scale(${HS})"><path id="heart" d="${HEART}" fill="${C.buff}" fill-opacity="0" stroke="${C.chestnut}" stroke-width="5" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></g>
</svg>
${PINS.map((p, i) => `<p class="pin" id="pl${i}" style="left:${p[1]}px;top:${p[2] + 14}px">${p[0]}</p>`).join("")}
<div class="abs" id="list" style="left:80px;right:160px;top:1060px">${ITEMS.map((t, i) => `<div class="it" id="it${i}"><svg viewBox="0 0 24 24" width="50" height="50" fill="none" stroke="${C.chestnut}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>${t}</div>`).join("")}</div>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><g id="perch">${PERCH.replace('id="perch"', 'id="pb"')}${BEAK(16, -186)}</g></svg>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><g id="bird">${FLY}${BEAK(96, -14)}</g></svg>
<div id="end">
<img src="${brand("kestrel-lockup-full.svg")}" alt="" style="width:820px;display:block">
<p id="e1" style="font-family:'DM Serif Display';font-size:60px;color:${C.navy};margin-top:80px">Good people, good clinics.</p>
<p id="e2" style="font-family:Poppins;font-weight:600;font-size:40px;line-height:1.45;color:${C.chestnut};margin-top:40px">Pre launch is open: link in bio</p>
</div>
<div id="cov">
<p class="abs" style="left:90px;right:160px;top:300px;font-family:'DM Serif Display';font-size:100px;line-height:1.04;color:${C.navy}">Looking for a clinic with a <span style="color:${C.deep}">heart of gold?</span></p>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><g transform="translate(450 900) scale(1.5)"><path d="${HEART}" fill="${C.buff}" stroke="${C.chestnut}" stroke-width="5" stroke-linejoin="round"/></g>
<g transform="translate(450 1020)">${PERCH.replace('id="perch"', 'id="cpb"')}${BEAK(16, -186)}</g></svg>
</div>
</div>
<script>
const T = ${JSON.stringify(T)}, PINS = ${JSON.stringify(PINS)}, N = ${ITEMS.length}, HX = ${HX}, HY = ${HY}, HS = ${HS};
const PIN_AT = (i) => (i === 0 ? 0.5 : T.road + 0.3 + i * 0.95), ITEM_AT = (i) => T.mind + 0.4 + i * 3.2;
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const out = (x) => 1 - Math.pow(1 - x, 3);
const io = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const back = (x) => { const c = 1.8; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const el = (id) => document.getElementById(id);
const lerp = (a, b, k) => a + (b - a) * k;
window.render = (t) => {
  const fade = (id, a, gone) => { const v = out(span(t, a, a + 0.5)); el(id).style.opacity = v * (1 - span(t, gone - 0.35, gone)); el(id).style.transform = "translateY(" + 22 * (1 - v) + "px)"; };
  fade("h1", 0.7, T.ocean); fade("h1b", T.road + 0.8, T.ocean); fade("h2", T.mind, T.clinics); fade("h3", T.clinics, T.find); fade("h4", T.find, T.end);
  // The road: pins drop as the kestrel flies past them, Victoria to Halifax.
  const roadGone = span(t, T.ocean, T.ocean + 0.5);
  el("route").setAttribute("opacity", 0.9 * span(t, T.road, T.road + 0.4) * (1 - roadGone));
  PINS.forEach((p, i) => { const v = span(t, PIN_AT(i), PIN_AT(i) + 0.3), g = el("pn" + i);
    g.setAttribute("opacity", clamp(v * 2) * (1 - roadGone)); g.setAttribute("transform", "translate(0 " + (-40 * (1 - out(v))) + ")");
    el("pl" + i).style.opacity = out(v) * (1 - roadGone); });
  // The heart draws itself on "crossed the ocean", and fills with gold.
  const hd = span(t, T.ocean + 0.2, T.ocean + 2.4), hGone = span(t, T.clinics - 0.4, T.clinics);
  el("heart").setAttribute("stroke-dashoffset", 1 - io(hd)); el("heart").setAttribute("fill-opacity", 0.55 * span(t, T.ocean + 2.2, T.ocean + 3.2));
  const dropK = io(span(t, T.clinics - 0.5, T.clinics + 0.3)), hy = HY + 270 * dropK; // the heart steps down for the clinic lines
  el("hg").setAttribute("transform", "translate(" + HX + " " + hy + ") scale(" + HS + ")");
  el("hg").setAttribute("opacity", 1 - span(t, T.end - 0.2, T.end));
  for (let i = 0; i < N; i++) { const v = out(span(t, ITEM_AT(i), ITEM_AT(i) + 0.45)), e = el("it" + i); e.style.opacity = v * (1 - hGone); e.style.transform = "translateX(" + -26 * (1 - v) + "px)"; }
  // The kestrel: flies the road from the west, swoops up to the heart and lands in its dip.
  const flap = Math.sin(t * 2 * Math.PI * 3), kk = 0.1 + 0.9 * flap;
  const wing = (dx, dy, m) => "translate(" + (10 + dx) + " " + (-18 + dy) + ") scale(" + 1.5 * m + " " + 1.5 * kk * m + ") rotate(28) translate(-10 18)";
  el("nearwing").setAttribute("transform", wing(0, 0, 1)); el("farwing").setAttribute("transform", wing(16, -6, 0.9));
  const landAt = T.ocean + 3.0, lx = HX, ly = HY + 80 * HS + 270 * io(span(t, T.clinics - 0.5, T.clinics + 0.3));
  let bx, by, flying = t >= T.road - 0.2 && t < landAt;
  if (t < T.ocean) { const k = span(t, T.road - 0.2, T.road + 0.3 + 4 * 0.95 + 0.4); bx = lerp(150, 700, k); by = 860 + 30 * Math.sin(k * Math.PI * 4); }
  else { const k = io(span(t, T.ocean, landAt)); bx = lerp(700, lx, k); by = lerp(860, ly - 40, k) - 200 * Math.sin(Math.PI * k); }
  el("bird").setAttribute("transform", "translate(" + bx + " " + by + ") scale(1.0) rotate(" + (t < T.ocean ? -6 : -6 + 12 * span(t, T.ocean, landAt)) + ")");
  el("bird").style.opacity = flying ? 1 : 0;
  // Perched: before it takes off (on the left, by the first pin), and on the heart once it lands.
  const nod = 6 * Math.sin(Math.PI * span(t, T.clinics, T.clinics + 0.8));
  if (t < T.road - 0.2) el("perch").setAttribute("transform", "translate(150 1070) scale(0.9)");
  else el("perch").setAttribute("transform", "translate(" + lx + " " + ly + ") scale(1.1) rotate(" + (-nod) + " 0 -100)");
  el("perch").style.opacity = t < T.road - 0.2 || (t >= landAt && t < T.end) ? 1 - (t >= landAt ? span(t, T.clinics - 0.4, T.clinics) * 0 : 0) : 0;
  el("end").style.opacity = span(t, T.end, T.end + 0.4);
  const show = (id, a) => { const v = out(span(t, a, a + 0.45)); el(id).style.opacity = v; el(id).style.transform = "translateY(" + 18 * (1 - v) + "px)"; };
  show("e1", T.end + 0.5); show("e2", T.end + 1.1);
};
window.cover = () => { window.render(0); el("perch").style.opacity = 0; el("cov").style.display = "block"; };
</script></body></html>`;

const file = join(OUT, "heart-of-gold-reel.html");
writeFileSync(file, html);
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await tab.goto(pathToFileURL(file).href);
await tab.evaluate(() => document.fonts.ready);
await tab.waitForTimeout(300);
const frame = tab.locator("#f");
if (process.env.STILLS) {
  for (const t of [1.0, 4.0, 6.5, 8.5, 11.0, 20.0, 25.5, 27.5, 31.0]) {
    await tab.evaluate((x) => window.render(x), t);
    await frame.screenshot({ path: join(process.env.STILLS, `hg-${String(t).replace(".", "-")}.jpg`), type: "jpeg", quality: 80 });
  }
  await tab.evaluate(() => window.cover());
  await frame.screenshot({ path: join(process.env.STILLS, `hg-z-cover.jpg`), type: "jpeg", quality: 80 });
  if (process.env.STILLS_ONLY) { await browser.close(); process.exit(0); }
  await tab.goto(pathToFileURL(file).href); await tab.evaluate(() => document.fonts.ready);
}
const mp4 = join(OUT, "heart-of-gold-reel.mp4");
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
await frame.screenshot({ path: join(OUT, "heart-of-gold-reel-cover.jpg"), type: "jpeg", quality: 92 });
await browser.close();
console.log(`Built ${mp4} (logo at ${T.end} s)`);
