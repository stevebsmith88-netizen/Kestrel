// "That don't impress me much" Reel (Steve, 29th November 2026), a Canadian song for sign ups: vague job ad lines are stamped "Don't
// impress me much" one by one, then a Kestrel job card with the pay shown impresses. Away from optician pay on purpose (Steve): the ads
// include an associate optometrist line and the Kestrel card is a pre test technician, marked Example so nobody takes it for a real job.
// Timed to That Don't Impress Me Much (Shania Twain) from where Instagram's picker starts it (Steve's screen recording and words): about
// 125 beats a minute, a kick every 0.96 seconds from 0.9, each line 2 bars; "That don't impress me much" at 1.0 and again at 19.2.
// Steve adds the song in Instagram. The bird is the illustration, not the logo; no hat (this is not a Christmas Reel).
// Run from the repo root: node design/social-and-merch/instagram-guides/build-impress-reel.mjs
// 1080 x 1920, 30 frames a second, 25 seconds, no sound. Needs ffmpeg. The cover is its own simple design.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"); // the copy already installed on the machine
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { PERCH } from "./kestrel-bird-side.mjs";
import { BRANCH } from "./kestrel-christmas.mjs";

const ROOT = resolve(".");
const OUT = join(ROOT, "design/social-and-merch/instagram-guides");
const font = (f) => pathToFileURL(join(ROOT, "node_modules/@fontsource", f)).href;
const brand = (f) => pathToFileURL(join(ROOT, "public/brand", f)).href;
const C = { navy: "#1B2B4B", chestnut: "#A4502C", cream: "#F7F1E6", paper: "#FBF8F2", line: "#E3D9C8", buff: "#D8B48A", slate: "#5A6672", mist: "#DCE3E6" };
const FPS = 30;
const SECONDS = 25;
const KICK = 0.9609, K = (n) => 0.9 + n * KICK; // a kick drum every 2 beats
const ADS = [
  { t: "Salary: competitive", in: 0.2, stamp: K(2) },
  { t: "Fast paced, dynamic environment", in: K(4), stamp: K(6) },
  { t: "Associate optometrist: pay DOE", in: K(8), stamp: K(10) },
  { t: "Rockstar wanted!!", in: K(12), stamp: K(14) },
];
const T = { card: K(16), wow: K(19), end: K(21) };
// The kestrel's eye is at (28, -192) on PERCH (HEAD at 16, -186, eye at x + 12, y - 6, radius 7). A lid in the face colour covers its
// top half when unimpressed and lifts for the Kestrel card.
const LID = `<g id="lid"><path d="M17 -193 A 11 11 0 0 1 39 -193 Z" fill="${C.paper}"/><path d="M17 -193 H 39" stroke="${C.navy}" stroke-width="3" stroke-linecap="round"/></g>`;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Impress me</title><style>
@font-face{font-family:'DM Serif Display';src:url(${font("dm-serif-display/files/dm-serif-display-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:400;src:url(${font("poppins/files/poppins-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:600;src:url(${font("poppins/files/poppins-latin-600-normal.woff2")})}
body{margin:0}p{margin:0}
#f{width:1080px;height:1920px;position:relative;overflow:hidden;background:${C.cream}}
.abs{position:absolute}
#top{left:80px;right:80px;top:280px;font-family:'DM Serif Display';font-size:88px;line-height:1.05;color:${C.navy}}
.ad{position:absolute;left:90px;right:90px;top:640px;padding:80px 60px 110px;border-radius:22px;background:#fff;border:3px solid ${C.line};box-shadow:0 18px 40px rgba(27,43,75,.12);opacity:0}
.ad p{font-family:Arial,Helvetica,sans-serif;font-weight:700;font-size:80px;line-height:1.15;color:#5F6670}
.stamp{position:absolute;right:24px;bottom:-44px;transform:rotate(-7deg);padding:18px 30px;border:7px solid ${C.chestnut};border-radius:10px;font-family:Poppins;font-weight:600;font-size:46px;letter-spacing:.06em;color:${C.chestnut};background:rgba(251,248,242,.85);white-space:nowrap;opacity:0}
#card{left:90px;right:90px;top:620px;padding:50px 52px 44px;border-radius:22px;background:${C.paper};border:3px solid ${C.line};box-shadow:0 20px 44px rgba(27,43,75,.16);opacity:0}
.pill{display:inline-block;padding:16px 34px;border-radius:999px;background:${C.navy};font-family:Poppins;font-weight:600;font-size:46px;color:${C.cream}}
#wow{left:80px;right:80px;top:1300px;font-family:'DM Serif Display';font-size:96px;line-height:1.05;color:${C.chestnut};opacity:0}
#end{position:absolute;inset:0;background:${C.cream};opacity:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 80px}
#cov{position:absolute;inset:0;background:${C.cream};display:none}
</style></head><body><div id="f">
<p class="abs" id="top">Me, reading<br><span style="color:${C.chestnut}">job ads:</span></p>
${ADS.map((a, i) => `<div class="ad" id="a${i}"><p>${a.t}</p><div class="stamp" id="s${i}">DON&apos;T IMPRESS ME MUCH</div></div>`).join("")}
<div class="abs" id="card">
<p style="font-family:Poppins;font-weight:600;font-size:26px;letter-spacing:.22em;color:${C.slate}">EXAMPLE</p>
<p style="font-family:'DM Serif Display';font-size:78px;line-height:1.05;color:${C.navy};margin-top:12px">Pre test technician</p>
<p style="font-family:Poppins;font-size:36px;color:${C.slate};margin-top:14px">Halifax, Nova Scotia &middot; Full time</p>
<div style="margin-top:30px"><span class="pill">$21 to $25 an hour</span></div>
<p style="font-family:Poppins;font-size:30px;color:${C.slate};margin-top:26px">Existing vacancy: Yes &middot; AI screening: No</p>
</div>
<p class="abs" id="wow">Now THAT<br>impresses me.</p>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><g id="perch">${BRANCH}${PERCH.replace('id="perch"', 'id="pb"')}${LID}</g></svg>
<div id="end">
<img src="${brand("kestrel-lockup-full.svg")}" alt="" style="width:860px;display:block">
<p id="e1" style="font-family:'DM Serif Display';font-size:64px;color:${C.navy};margin-top:80px">Every job shows its pay.</p>
<p id="e2" style="font-family:Poppins;font-weight:600;font-size:40px;line-height:1.45;color:${C.chestnut};margin-top:40px">Pre launch is open for candidates,<br>clinics and suppliers: link in bio</p>
</div>
<div id="cov">
<p class="abs" style="left:90px;right:90px;top:330px;font-family:'DM Serif Display';font-size:100px;line-height:1.04;color:${C.navy}">&quot;Salary: competitive&quot;?</p>
<div class="abs" style="left:90px;right:90px;top:760px;height:200px"><div class="stamp" style="opacity:1;font-size:56px;right:auto;left:20px;bottom:auto;top:0">DON&apos;T IMPRESS ME MUCH</div></div>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><g transform="translate(800 1560) scale(1.5)">${BRANCH}${PERCH.replace('id="perch"', 'id="cpb"')}${LID.replace('id="lid"', 'id="clid"')}</g></svg>
</div>
</div>
<script>
const ADS = ${JSON.stringify(ADS)}, T = ${JSON.stringify(T)}, KICK = ${KICK}, K = (n) => 0.9 + n * KICK;
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const out = (x) => 1 - Math.pow(1 - x, 3);
const io = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const back = (x) => { const c = 1.8; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const el = (id) => document.getElementById(id);
window.render = (t) => {
  el("top").style.opacity = out(span(t, 0, 0.4)) * (1 - span(t, T.card - 0.3, T.card));
  // Each ad slides in, gets stamped on the beat with a thump, and is swept off to the left as the next arrives.
  ADS.forEach((a, i) => {
    const next = i < ADS.length - 1 ? ADS[i + 1].in : T.card;
    const v = out(span(t, a.in, a.in + 0.4)), o = io(span(t, next - 0.35, next)), e = el("a" + i);
    e.style.opacity = v * (1 - o); e.style.transform = "translateX(" + (60 * (1 - v) - 900 * o) + "px)";
    const s = span(t, a.stamp, a.stamp + 0.22), st = el("s" + i);
    st.style.opacity = s > 0 ? 1 : 0; st.style.transform = "rotate(-7deg) scale(" + (1.6 - 0.6 * out(s)) + ")";
    if (s > 0 && s < 1) e.style.transform += " translateY(" + 10 * Math.sin(Math.PI * s) + "px)";
  });
  // The Kestrel card: the pay up front. Then the line flips.
  const c = out(span(t, T.card, T.card + 0.5)); el("card").style.opacity = c * (1 - span(t, T.end - 0.3, T.end)); el("card").style.transform = "scale(" + (0.85 + 0.15 * back(span(t, T.card, T.card + 0.5))) + ")";
  const w = span(t, T.wow, T.wow + 0.35); el("wow").style.opacity = clamp(w * 2) * (1 - span(t, T.end - 0.3, T.end)); el("wow").style.transform = "scale(" + (0.8 + 0.2 * back(w)) + ")";
  // The kestrel: bored, nodding along on the kicks, eyelids heavy; wide eyed and bouncing for the Kestrel card.
  const awake = span(t, T.card + 0.2, T.card + 0.5);
  el("lid").setAttribute("transform", "translate(0 " + (-14 * awake) + ")"); el("lid").style.opacity = 1 - awake;
  const nod = Math.abs(Math.sin(Math.PI * (t - 0.9) / KICK));
  const bounce = awake * 14 * nod, slump = (1 - awake) * 4 * nod;
  el("perch").setAttribute("transform", "translate(820 " + (1640 - bounce + slump) + ") scale(1.3)");
  el("perch").style.opacity = t < T.end ? 1 : 0;
  el("end").style.opacity = span(t, T.end, T.end + 0.4);
  const show = (id, a) => { const v = out(span(t, a, a + 0.45)); el(id).style.opacity = v; el(id).style.transform = "translateY(" + 18 * (1 - v) + "px)"; };
  show("e1", K(22)); show("e2", K(23));
};
window.cover = () => { window.render(0); el("cov").style.display = "block"; };
</script></body></html>`;

const file = join(OUT, "impress-reel.html");
writeFileSync(file, html);
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await tab.goto(pathToFileURL(file).href);
await tab.evaluate(() => document.fonts.ready);
await tab.waitForTimeout(300);
const frame = tab.locator("#f");
if (process.env.STILLS) {
  for (const t of [2.0, 3.5, 7.5, 11.5, 15.0, 17.5, 20.0, 23.5]) {
    await tab.evaluate((x) => window.render(x), t);
    await frame.screenshot({ path: join(process.env.STILLS, `im-${String(t).replace(".", "-")}.jpg`), type: "jpeg", quality: 80 });
  }
  await tab.evaluate(() => window.cover());
  await frame.screenshot({ path: join(process.env.STILLS, `im-cover.jpg`), type: "jpeg", quality: 80 });
  if (process.env.STILLS_ONLY) { await browser.close(); process.exit(0); }
  await tab.goto(pathToFileURL(file).href); await tab.evaluate(() => document.fonts.ready);
}
const mp4 = join(OUT, "impress-reel.mp4");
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
await frame.screenshot({ path: join(OUT, "impress-reel-cover.jpg"), type: "jpeg", quality: 92 });
await browser.close();
console.log(`Built ${mp4}`);
