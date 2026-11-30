// "I'm like a bird" Reel (Steve, 30th November 2026), the New Year's Day Reel, Canadian classics series, for everyone: dawn on 1st
// January over Steve's skyline artwork (public/skyline.png, used as is); the kestrel flies coast to coast, hovers (as real kestrels do)
// while 3 features land, then drops onto the CN Tower. Timed to I'm Like a Bird (Nelly Furtado), Steve's recording and breakdown: music
// from about 1 s, "I'll only fly away" about 3 s, "I don't know where my soul is" 5 s, "where my home is" 8 s, "And baby, all I need"
// 11.6 s to 13.9 s. Words on screen are Kestrel's own. Launch is between 18th January and 2nd February 2027 (Steve, 30th November
// 2026), so the end says "Opening in the next few weeks" (put the date in once it is confirmed). Steve adds the song in Instagram. The kestrel call is added at the logo by
// ../audio/add-kestrel-call.mjs. The bird is the illustration, not the logo.
// Run from the repo root: node design/social-and-merch/instagram-guides/build-like-a-bird-reel.mjs
// 1080 x 1920, 30 frames a second, 16.5 seconds. Needs ffmpeg. The cover is its own simple design.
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
const C = { navy: "#1B2B4B", chestnut: "#A4502C", deep: "#8C4024", cream: "#F7F1E6", paper: "#FBF8F2", buff: "#D8B48A", slate: "#5A6672" };
const FPS = 30;
const SECONDS = 16.5;
const T = { hny: 0.4, year: 1.3, fly: 2.4, land: 5.0, items: 8.0, tower: 11.6, end: 13.6 };
export const LOGO_AT = T.end;
// The skyline across the full width, its last row at y 1520; plain ground below in the artwork's own base colours.
const SKY = pathToFileURL(join(ROOT, "public/skyline.png")).href, SKS = 1080 / 2000, SKTOP = 1520 - 448 * SKS;
const TIP = [1547 * SKS, SKTOP + 10 * SKS]; // the tip of the CN Tower
const ITEMS = ["Job alerts for your role and province", "Clinic pages to look around", "Follow the clinics you&apos;d love to work for"];
const HOVER = [720, 1060];

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Like a bird</title><style>
@font-face{font-family:'DM Serif Display';src:url(${font("dm-serif-display/files/dm-serif-display-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:600;src:url(${font("poppins/files/poppins-latin-600-normal.woff2")})}
body{margin:0}p{margin:0}
#f{width:1080px;height:1920px;position:relative;overflow:hidden;background:linear-gradient(${C.paper} 0%, ${C.cream} 30%, #EED3AE 58%, #DDB07E 68%, #D19C66 80%, #D19C66 100%)}
.abs{position:absolute}
.head{left:80px;right:180px;top:290px;font-family:'DM Serif Display';font-size:84px;line-height:1.05;color:${C.navy};opacity:0}
.it{display:flex;align-items:center;gap:18px;margin-top:22px;font-family:'DM Serif Display';font-size:46px;line-height:1.12;color:${C.navy};opacity:0}
#end{position:absolute;inset:0;background:${C.cream};opacity:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 80px}
#cov{position:absolute;inset:0;display:none;background:linear-gradient(${C.paper} 0%, ${C.cream} 30%, #EED3AE 58%, #DDB07E 68%, #D19C66 80%, #D19C66 100%)}
</style></head><body><div id="f">
<svg class="abs" style="left:0;top:0" width="1080" height="1920"><circle id="sun2" cx="300" cy="1400" r="230" fill="${C.paper}" opacity=".25"/><circle id="sun" cx="300" cy="1400" r="130" fill="${C.paper}" opacity=".8"/></svg>
<img class="abs" src="${SKY}" alt="" style="left:0;top:${SKTOP}px;width:1080px">
<div class="abs" style="left:0;top:1518px;width:1080px;height:402px;background:linear-gradient(90deg,#E0D0B9 0%,#E0D0B9 54%,#EEE3CF 56%,#EEE3CF 100%)"></div>
<div class="abs head" id="h1">Happy new year <span style="color:${C.deep}">from the Kestrel team.</span><p id="yr" style="font-size:180px;color:${C.chestnut};margin-top:10px;opacity:0">2027</p></div>
<p class="abs head" id="h2">Not sure where you&apos;ll <span style="color:${C.deep}">land this year?</span></p>
<div class="abs" id="list" style="left:80px;right:340px;top:560px">${ITEMS.map((t, i) => `<div class="it" id="it${i}"><svg viewBox="0 0 24 24" width="46" height="46" fill="none" stroke="${C.chestnut}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>${t}</div>`).join("")}</div>
<p class="abs head" id="h3" style="font-size:96px">Every job <span style="color:${C.deep}">shows its pay.</span></p>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><g id="perch">${PERCH.replace('id="perch"', 'id="pb"')}${BEAK(16, -186)}</g></svg>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><g id="bird">${FLY}${BEAK(96, -14)}</g></svg>
<div id="end">
<img src="${brand("kestrel-lockup-full.svg")}" alt="" style="width:820px;display:block">
<p id="e1" style="font-family:'DM Serif Display';font-size:62px;color:${C.navy};margin-top:80px">Opening in the next few weeks.</p>
<p id="e2" style="font-family:Poppins;font-weight:600;font-size:40px;line-height:1.45;color:${C.chestnut};margin-top:40px">Pre launch is open: link in bio</p>
</div>
<div id="cov">
<svg class="abs" style="left:0;top:0" width="1080" height="1920"><circle cx="300" cy="1330" r="150" fill="${C.paper}" opacity=".8"/></svg>
<img class="abs" src="${SKY}" alt="" style="left:0;top:${SKTOP}px;width:1080px">
<div class="abs" style="left:0;top:1518px;width:1080px;height:402px;background:linear-gradient(90deg,#E0D0B9 0%,#E0D0B9 54%,#EEE3CF 56%,#EEE3CF 100%)"></div>
<p class="abs" style="left:90px;right:180px;top:320px;font-family:'DM Serif Display';font-size:104px;line-height:1.04;color:${C.navy}">New year. <span style="color:${C.deep}">Spread your wings.</span></p>
<p class="abs" style="left:90px;top:640px;font-family:'DM Serif Display';font-size:170px;color:${C.chestnut}">2027</p>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><g transform="translate(560 1020) scale(1.2)">${FLY.replace(/id="(nearwing|farwing)"/g, 'id="c$1"')}${BEAK(96, -14)}</g></svg>
</div>
</div>
<script>
const T = ${JSON.stringify(T)}, TIP = ${JSON.stringify(TIP)}, HOVER = ${JSON.stringify(HOVER)}, N = ${ITEMS.length};
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const out = (x) => 1 - Math.pow(1 - x, 3);
const io = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const back = (x) => { const c = 1.8; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const el = (id) => document.getElementById(id);
const lerp = (a, b, k) => a + (b - a) * k;
window.render = (t) => {
  const fade = (id, a, gone) => { const v = out(span(t, a, a + 0.4)); el(id).style.opacity = v * (1 - span(t, gone - 0.3, gone)); el(id).style.transform = "translateY(" + 20 * (1 - v) + "px)"; };
  fade("h1", T.hny, T.land); fade("yr", T.year, T.land); fade("h2", T.land, T.tower); fade("h3", T.tower, T.end);
  for (let i = 0; i < N; i++) fade("it" + i, T.items + i * 1.0, T.tower);
  const rise = out(span(t, 0, 3)); el("sun").setAttribute("cy", 1460 - 140 * rise); el("sun2").setAttribute("cy", 1460 - 140 * rise);
  // The kestrel: perched on the mountain to start, flies west to east over the skyline, hovers while the features land, drops onto the CN Tower.
  const flap = Math.sin(t * 2 * Math.PI * 4.5), kk = 0.1 + 0.9 * flap;
  const wing = (dx, dy, m) => "translate(" + (10 + dx) + " " + (-18 + dy) + ") scale(" + 1.5 * m + " " + 1.5 * kk * m + ") rotate(28) translate(-10 18)";
  el("nearwing").setAttribute("transform", wing(0, 0, 1)); el("farwing").setAttribute("transform", wing(16, -6, 0.9));
  const start = [170, ${SKTOP} + 40 * ${SKS}], flying = t >= T.fly && t < T.tower + 0.6;
  let bx, by, rot = 0;
  if (t < T.items) { const k = io(span(t, T.fly, T.items)); bx = lerp(start[0], HOVER[0], k) - 120 * Math.sin(Math.PI * k); by = lerp(start[1] - 60, HOVER[1], k) - 260 * Math.sin(Math.PI * k); rot = -8 + 8 * k; }
  else if (t < T.tower) { bx = HOVER[0] + 10 * Math.sin(t * 2); by = HOVER[1] + 8 * Math.sin(t * 3.1); rot = -4; }
  else { const k = io(span(t, T.tower, T.tower + 0.6)); bx = lerp(HOVER[0], TIP[0], k); by = lerp(HOVER[1], TIP[1] - 70, k); rot = 10 * k; }
  el("bird").setAttribute("transform", "translate(" + bx + " " + by + ") scale(0.95) rotate(" + rot + ")");
  el("bird").style.opacity = flying ? 1 : 0;
  const onTower = t >= T.tower + 0.6, hop = 20 * Math.sin(Math.PI * span(t, T.tower + 0.6, T.tower + 0.9));
  const pos = onTower ? [TIP[0], TIP[1] + 2 - hop] : start;
  el("perch").setAttribute("transform", "translate(" + pos[0] + " " + pos[1] + ") scale(0.8)");
  el("perch").style.opacity = flying ? 0 : 1;
  el("end").style.opacity = span(t, T.end, T.end + 0.35);
  const show = (id, a) => { const v = out(span(t, a, a + 0.4)); el(id).style.opacity = v; el(id).style.transform = "translateY(" + 18 * (1 - v) + "px)"; };
  show("e1", T.end + 0.5); show("e2", T.end + 1.0);
};
window.cover = () => { window.render(0); el("perch").style.opacity = 0; el("cov").style.display = "block"; const k = 0.6; el("cnearwing").setAttribute("transform", "translate(10 -18) scale(1.5 " + 1.5 * k + ") rotate(28) translate(-10 18)"); el("cfarwing").setAttribute("transform", "translate(26 -24) scale(1.35 " + 1.35 * k + ") rotate(28) translate(-10 18)"); };
</script></body></html>`;

const file = join(OUT, "like-a-bird-reel.html");
writeFileSync(file, html);
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await tab.goto(pathToFileURL(file).href);
await tab.evaluate(() => document.fonts.ready);
await tab.waitForTimeout(300);
const frame = tab.locator("#f");
if (process.env.STILLS) {
  for (const t of [1.8, 3.5, 6.0, 9.5, 11.2, 12.6, 15.0]) {
    await tab.evaluate((x) => window.render(x), t);
    await frame.screenshot({ path: join(process.env.STILLS, `lb-${String(t).replace(".", "-")}.jpg`), type: "jpeg", quality: 80 });
  }
  await tab.evaluate(() => window.cover());
  await frame.screenshot({ path: join(process.env.STILLS, `lb-z-cover.jpg`), type: "jpeg", quality: 80 });
  if (process.env.STILLS_ONLY) { await browser.close(); process.exit(0); }
  await tab.goto(pathToFileURL(file).href); await tab.evaluate(() => document.fonts.ready);
}
const mp4 = join(OUT, "like-a-bird-reel.mp4");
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
await frame.screenshot({ path: join(OUT, "like-a-bird-reel-cover.jpg"), type: "jpeg", quality: 92 });
await browser.close();
console.log(`Built ${mp4} (logo at ${T.end} s)`);
