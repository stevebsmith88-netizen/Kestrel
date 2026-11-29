// "It's beginning to look a lot like launch" Reel (Steve, 29th November 2026), Canadian classics series, for everyone. The kestrel, in
// its Christmas hat, sits on top of a bare tree; as each Kestrel feature arrives, baubles pop onto the tree, then the garland lights
// up for "Pre launch is open". Timed to It's Beginning to Look a Lot Like Christmas (Michael Bublé), Steve's recording from where
// Instagram's picker starts it: about 93 beats a minute, a bar every 2.578 seconds, first downbeat at 1.06 s ("five and ten" at bar 4,
// "glistening" at bar 5, the second "It's beginning" at bar 8, "Toys in every window" at bar 10). Steve adds the song in Instagram.
// Claims are only what Kestrel does or has said it will do. The kestrel call is added at the logo by ../audio/add-kestrel-call.mjs.
// The bird is the illustration, not the logo.
// Run from the repo root: node design/social-and-merch/instagram-guides/build-buble-reel.mjs
// 1080 x 1920, 30 frames a second. Needs ffmpeg. The cover is its own simple design.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"); // the copy already installed on the machine
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { PERCH } from "./kestrel-bird-side.mjs";
import { HAT, BEAK, TREE, TREE_BARE, TREE_GARLAND, TREE_BAUBLES } from "./kestrel-christmas.mjs";

const ROOT = resolve(".");
const OUT = join(ROOT, "design/social-and-merch/instagram-guides");
const font = (f) => pathToFileURL(join(ROOT, "node_modules/@fontsource", f)).href;
const brand = (f) => pathToFileURL(join(ROOT, "public/brand", f)).href;
const C = { navy: "#1B2B4B", chestnut: "#A4502C", cream: "#F7F1E6", paper: "#FBF8F2", line: "#E3D9C8", buff: "#D8B48A", slate: "#5A6672" };
const FPS = 30;
const BAR = 2.578, K = (n) => 1.06 + n * BAR;
const SECONDS = 31.5;
export const LOGO_AT = K(10);
const SNOW = Array.from({ length: 30 }, (_, i) => ({ x: (i * 397) % 1080, y: (i * 613) % 1920, r: 4 + (i % 4) * 2, v: 50 + (i % 5) * 20, w: (i * 1.7) % 6.28 }));
// Each feature lands on a bar, and hangs its baubles on the tree on the beats after it.
const ITEMS = [
  { t: "Pay on every job", at: 4, b: [0, 1] },
  { t: "Job alerts for roles that fit", at: 5, b: [2, 3, 4] },
  { t: "Save jobs and follow clinics", at: 6, b: [5, 6] },
  { t: "Free to post at launch", at: 7, b: [7, 8] },
];
const BEAT = BAR / 4;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Beginning to look a lot like launch</title><style>
@font-face{font-family:'DM Serif Display';src:url(${font("dm-serif-display/files/dm-serif-display-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:600;src:url(${font("poppins/files/poppins-latin-600-normal.woff2")})}
body{margin:0}p{margin:0}
#f{width:1080px;height:1920px;position:relative;overflow:hidden;background:${C.navy}}
.abs{position:absolute}
.big{font-family:'DM Serif Display';font-size:84px;line-height:1.05}
.it{display:flex;align-items:center;gap:20px;margin-top:22px;font-family:'DM Serif Display';font-size:58px;line-height:1.1;color:${C.cream};opacity:0}
.dot{flex:none;width:34px;height:34px;border-radius:50%}
#end{position:absolute;inset:0;background:${C.cream};opacity:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 180px 0 80px}
#cov{position:absolute;inset:0;background:${C.navy};display:none}
</style></head><body><div id="f">
<svg class="abs" style="left:0;top:0" width="1080" height="1920">${SNOW.map((s, i) => `<circle id="sn${i}" r="${s.r}" fill="${C.cream}" opacity=".5"/>`).join("")}</svg>
<div class="abs" id="h1" style="left:80px;right:180px;top:300px;opacity:0"><p class="big" style="color:${C.cream}">It&apos;s beginning to look a lot like&hellip;</p>
<p class="big" id="h1b" style="color:${C.buff};margin-top:14px;opacity:0">launch.</p>
<p id="h1c" style="font-family:Poppins;font-weight:600;font-size:38px;line-height:1.4;color:${C.cream};margin-top:20px;opacity:0">Kestrel Eye Care Jobs opens early 2027.</p></div>
<div class="abs" id="list" style="left:80px;right:180px;top:290px">${ITEMS.map((x, i) => `<div class="it" id="it${i}"><span class="dot" style="background:${[C.chestnut, C.buff, C.chestnut, C.cream][i]}"></span>${x.t}</div>`).join("")}</div>
<div class="abs" id="h2" style="left:80px;right:180px;top:300px;opacity:0"><p class="big" style="color:${C.cream}">Pre launch is open.</p>
<p id="h2b" style="font-family:Poppins;font-weight:600;font-size:40px;line-height:1.4;color:${C.buff};margin-top:30px;opacity:0">For candidates, clinics and suppliers. Link in bio.</p></div>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><g id="hero">
${TREE_BARE}<g id="garland" opacity="0">${TREE_GARLAND}</g>
${TREE_BAUBLES.map((b, i) => `<g id="bb${i}" style="transform-box:fill-box;transform-origin:center" opacity="0">${b.svg}</g>`).join("")}
<g id="perch">${PERCH.replace('id="perch"', 'id="pb"')}${BEAK(16, -186)}${HAT(16, -186)}</g></g></svg>
<div id="end">
<img src="${brand("kestrel-lockup-full.svg")}" alt="" style="width:820px;display:block">
<p id="e1" style="font-family:'DM Serif Display';font-size:62px;color:${C.navy};margin-top:80px">Happy holidays</p>
<p id="e1b" style="font-family:'DM Serif Display';font-size:50px;color:${C.chestnut};margin-top:10px">from the Kestrel team</p>
<p id="e2" style="font-family:Poppins;font-weight:600;font-size:40px;color:${C.slate};margin-top:50px">Link in bio</p>
</div>
<div id="cov">
<svg class="abs" style="left:0;top:0" width="1080" height="1920">${SNOW.map((s) => `<circle cx="${s.x}" cy="${s.y}" r="${s.r}" fill="${C.cream}" opacity=".45"/>`).join("")}</svg>
<div class="abs" style="left:90px;right:180px;top:330px"><p class="big" style="color:${C.cream}">It&apos;s beginning to look a lot like&hellip;</p>
<p class="big" style="color:${C.buff};margin-top:14px">launch.</p></div>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><g transform="translate(450 915) scale(0.78)">${TREE}${PERCH.replace('id="perch"', 'id="cpb"')}${BEAK(16, -186)}${HAT(16, -186)}</g></svg>
</div>
</div>
<script>
const SNOW = ${JSON.stringify(SNOW)}, ITEMS = ${JSON.stringify(ITEMS)}, NB = ${TREE_BAUBLES.length};
const BAR = ${BAR}, BEAT = ${BEAT}, K = (n) => 1.06 + n * BAR;
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const out = (x) => 1 - Math.pow(1 - x, 3);
const io = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const back = (x) => { const c = 2.2; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const el = (id) => document.getElementById(id);
const BAUBLE_AT = {}; ITEMS.forEach((x) => x.b.forEach((b, j) => { BAUBLE_AT[b] = K(x.at) + (j + 1) * BEAT; }));
window.render = (t) => {
  SNOW.forEach((s, i) => { const c = el("sn" + i); c.setAttribute("cx", s.x + 18 * Math.sin(t * 0.8 + s.w)); c.setAttribute("cy", (s.y + s.v * t) % 1960 - 20); });
  const fade = (id, a, gone, dy) => { const v = out(span(t, a, a + 0.5)); el(id).style.opacity = v * (1 - span(t, gone - 0.3, gone)); el(id).style.transform = "translateY(" + (dy || 24) * (1 - v) + "px)"; };
  fade("h1", 0.9, K(4)); fade("h1b", K(1.5), 99); fade("h1c", K(2.5), 99);
  // The list builds 1 feature a bar, from "five and ten" on.
  ITEMS.forEach((x, i) => { const v = out(span(t, K(x.at), K(x.at) + 0.4)), e = el("it" + i); e.style.opacity = v * (1 - span(t, K(8) - 0.3, K(8))); e.style.transform = "translateX(" + -30 * (1 - v) + "px)"; });
  for (let i = 0; i < NB; i++) { const v = span(t, BAUBLE_AT[i], BAUBLE_AT[i] + 0.3), e = el("bb" + i); e.setAttribute("opacity", clamp(v * 3)); e.style.transform = "scale(" + (v <= 0 ? 0 : 1.45 * back(v)) + ")"; }
  // The second "It's beginning": the garland lights up and twinkles on the beat.
  const g = span(t, K(8), K(8) + 0.5), tw = 0.75 + 0.25 * Math.sin(t * 2 * Math.PI / BEAT);
  el("garland").setAttribute("opacity", g * (t > K(8) + 0.5 ? tw : 1));
  fade("h2", K(8), K(10)); fade("h2b", K(9), K(10));
  // The tree stays centre stage below the words.
  el("hero").setAttribute("transform", "translate(450 915) scale(0.78)");
  // The kestrel sways on the beat, with a hop on each new feature.
  let hop = 0; ITEMS.forEach((x) => { const s = span(t, K(x.at), K(x.at) + 0.35); hop += 26 * Math.sin(Math.PI * s); });
  const sway = 4 * Math.sin((t - 1.06) * Math.PI / BEAT);
  el("perch").setAttribute("transform", "translate(0 " + -hop + ") rotate(" + sway + " 0 -100)");
  el("end").style.opacity = span(t, K(10), K(10) + 0.4);
  const show = (id, a) => { const v = out(span(t, a, a + 0.45)); el(id).style.opacity = v; el(id).style.transform = "translateY(" + 18 * (1 - v) + "px)"; };
  show("e1", K(10) + 0.6); show("e1b", K(10) + 1.2); show("e2", K(10) + 2.0);
};
window.cover = () => { window.render(0); el("cov").style.display = "block"; };
</script></body></html>`;

const file = join(OUT, "buble-reel.html");
writeFileSync(file, html);
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await tab.goto(pathToFileURL(file).href);
await tab.evaluate(() => document.fonts.ready);
await tab.waitForTimeout(300);
const frame = tab.locator("#f");
if (process.env.STILLS) {
  for (const t of [3.0, 8.0, 12.5, 15.5, 20.5, 23.0, 26.0, 30.0]) {
    await tab.evaluate((x) => window.render(x), t);
    await frame.screenshot({ path: join(process.env.STILLS, `bb-${String(t).replace(".", "-")}.jpg`), type: "jpeg", quality: 80 });
  }
  await tab.evaluate(() => window.cover());
  await frame.screenshot({ path: join(process.env.STILLS, `bb-z-cover.jpg`), type: "jpeg", quality: 80 });
  if (process.env.STILLS_ONLY) { await browser.close(); process.exit(0); }
  await tab.goto(pathToFileURL(file).href); await tab.evaluate(() => document.fonts.ready);
}
const mp4 = join(OUT, "buble-reel.mp4");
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
await frame.screenshot({ path: join(OUT, "buble-reel-cover.jpg"), type: "jpeg", quality: 92 });
await browser.close();
console.log(`Built ${mp4} (logo at ${K(10).toFixed(2)} s)`);
