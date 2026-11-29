// "Complicated" Reel (Steve, 29th November 2026), a Canadian song for sign ups: job hunting in eye care as a tangle of vague ads and
// portals; the kestrel swoops through it and Kestrel's way is a clean list; "promise me I'm never gonna find you faking it" lands on
// "Every job says if it's an existing vacancy". Timed to Complicated (Avril Lavigne) from where Steve's recording starts, using his
// breakdown: "complicated" line from 1.0, "somebody else" from 5.5, "Life's like this" from 10.5, "faking it" from 21.0; about 78 beats
// a minute. Steve adds the song in Instagram. Every claim is something Kestrel does (CLAUDE.md). The bird is the illustration, not the
// logo. The clinic in "Confidential clinic" is no real clinic.
// Run from the repo root: node design/social-and-merch/instagram-guides/build-complicated-reel.mjs
// 1080 x 1920, 30 frames a second, 27 seconds, no sound. Needs ffmpeg. The cover is its own simple design.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"); // the copy already installed on the machine
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { FLY, PERCH } from "./kestrel-bird-side.mjs";
import { BEAK, BRANCH } from "./kestrel-christmas.mjs";

const ROOT = resolve(".");
const OUT = join(ROOT, "design/social-and-merch/instagram-guides");
const font = (f) => pathToFileURL(join(ROOT, "node_modules/@fontsource", f)).href;
const brand = (f) => pathToFileURL(join(ROOT, "public/brand", f)).href;
const C = { navy: "#1B2B4B", chestnut: "#A4502C", cream: "#F7F1E6", paper: "#FBF8F2", line: "#E3D9C8", buff: "#D8B48A", slate: "#5A6672", mist: "#DCE3E6" };
const FPS = 30;
const SECONDS = 27;
const T = { l1: 1.0, l2: 5.5, l3: 10.5, l4: 21.0, end: 24.0 };

// The tangle: snippets scattered over the middle of the screen, popping in on the beat, joined by messy lines.
const SNIPS = [
  { t: "Salary: competitive", x: 90, y: 620, r: -6 },
  { t: "Apply on our portal", x: 520, y: 720, r: 5 },
  { t: "Create another account", x: 150, y: 860, r: 4 },
  { t: "Upload your resume (again)", x: 330, y: 990, r: -5 },
  { t: "Pay: DOE", x: 120, y: 1110, r: -3 },
  { t: "We&apos;ll be in touch&hellip;", x: 500, y: 1230, r: 6 },
];
const SNIP_AT = (i) => T.l1 + 0.2 + i * 0.68;
const LIST = ["Pick your role and province", "Alerts for jobs that fit", "The pay on every job", "Apply for the roles that fit you", "Track every application in 1 place"];
const LIST_AT = (i) => T.l3 + 1.4 + i * 1.6;
const mess = (a, b, k) => { const mx = (a[0] + b[0]) / 2 + (k % 2 ? 160 : -160), my = (a[1] + b[1]) / 2 + (k % 3 ? -120 : 140); return `M${a[0]} ${a[1]} Q${mx} ${my} ${b[0]} ${b[1]}`; };
const centres = SNIPS.map((s) => [s.x + 200, s.y + 40]);
const LINES = [[0, 3], [1, 4], [2, 5], [0, 5], [1, 2], [3, 4], [0, 1], [2, 4]].map(([a, b], k) => ({ d: mess(centres[a], centres[b], k), at: SNIP_AT(Math.max(a, b)) }));

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Complicated</title><style>
@font-face{font-family:'DM Serif Display';src:url(${font("dm-serif-display/files/dm-serif-display-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:400;src:url(${font("poppins/files/poppins-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:600;src:url(${font("poppins/files/poppins-latin-600-normal.woff2")})}
body{margin:0}p{margin:0}
#f{width:1080px;height:1920px;position:relative;overflow:hidden;background:${C.cream}}
.abs{position:absolute}
.head{left:80px;right:80px;top:280px;font-family:'DM Serif Display';font-size:92px;line-height:1.05;color:${C.navy};opacity:0}
.snip{position:absolute;padding:22px 30px;border-radius:14px;background:#fff;border:3px solid ${C.line};box-shadow:0 10px 24px rgba(27,43,75,.1);font-family:Arial,Helvetica,sans-serif;font-weight:700;font-size:48px;color:#5F6670;white-space:nowrap;opacity:0}
#conf{left:110px;right:110px;top:820px;padding:56px 52px;border-radius:22px;background:#fff;border:3px solid ${C.line};box-shadow:0 22px 48px rgba(27,43,75,.18);opacity:0}
.li{display:flex;align-items:center;gap:22px;margin-top:44px;opacity:0;font-family:'DM Serif Display';font-size:56px;line-height:1.1;color:${C.navy}}
#promise{left:80px;right:80px;top:640px;opacity:0}
#end{position:absolute;inset:0;background:${C.cream};opacity:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 80px}
#cov{position:absolute;inset:0;background:${C.cream};display:none}
</style></head><body><div id="f">
<p class="abs head" id="h1">Job hunting<br><span style="color:${C.chestnut}">in eye care:</span></p>
<svg class="abs" id="tangle" style="left:0;top:0;overflow:visible" width="1080" height="1920">${LINES.map((l, i) => `<path id="ln${i}" d="${l.d}" fill="none" stroke="${i % 2 ? C.chestnut : C.slate}" stroke-width="5" stroke-linecap="round" opacity=".55" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`).join("")}</svg>
${SNIPS.map((s, i) => `<div class="snip" id="sn${i}" style="left:${s.x}px;top:${s.y}px">${s.t}</div>`).join("")}
<div class="abs" id="conf"><p style="font-family:Arial,Helvetica,sans-serif;font-weight:700;font-size:64px;line-height:1.15;color:#3E4550">Confidential clinic,<br>somewhere in Ontario</p>
<p style="font-family:Arial,Helvetica,sans-serif;font-size:40px;color:#8A9099;margin-top:22px">Great team. Great pay. Apply now!</p></div>
<p class="abs head" id="h2">On Kestrel:</p>
<div class="abs" id="list" style="left:80px;right:40px;top:540px">${LIST.map((t, i) => `<div class="li" id="li${i}"><svg viewBox="0 0 24 24" width="58" height="58" fill="none" stroke="${C.chestnut}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>${t}</div>`).join("")}</div>
<div class="abs" id="promise"><p style="font-family:'DM Serif Display';font-size:100px;line-height:1.04;color:${C.chestnut}">Promise me it&apos;s a real job?</p>
<p id="pr2" style="font-family:'DM Serif Display';font-size:72px;line-height:1.1;color:${C.navy};margin-top:50px;opacity:0">Every job on Kestrel says if it&apos;s an existing vacancy.</p></div>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><g id="perch">${BRANCH}${PERCH.replace('id="perch"', 'id="pb"')}${BEAK(16, -186)}</g></svg>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><g id="bird">${FLY}${BEAK(96, -14)}</g></svg>
<div id="end">
<img src="${brand("kestrel-lockup-full.svg")}" alt="" style="width:860px;display:block">
<p id="e1" style="font-family:'DM Serif Display';font-size:64px;color:${C.navy};margin-top:80px">Job hunting, uncomplicated.</p>
<p id="e2" style="font-family:Poppins;font-weight:600;font-size:40px;line-height:1.45;color:${C.chestnut};margin-top:40px">Pre launch is open: link in bio</p>
</div>
<div id="cov">
<p class="abs" style="left:90px;right:90px;top:300px;font-family:'DM Serif Display';font-size:100px;line-height:1.04;color:${C.navy}">Why does job hunting have to be so <span style="color:${C.chestnut}">complicated?</span></p>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920">${LINES.map((l, i) => `<path d="${l.d}" transform="translate(0 260)" fill="none" stroke="${i % 2 ? C.chestnut : C.slate}" stroke-width="6" stroke-linecap="round" opacity=".5"/>`).join("")}</svg>
${SNIPS.slice(0, 4).map((x) => `<div class="snip" style="left:${x.x}px;top:${x.y + 260}px;opacity:1;transform:rotate(${x.r}deg)">${x.t}</div>`).join("")}
</div>
</div>
<script>
const T = ${JSON.stringify(T)}, SNIPS = ${JSON.stringify(SNIPS)}, LINES = ${JSON.stringify(LINES)}, N = ${LIST.length};
const SNIP_AT = (i) => T.l1 + 0.2 + i * 0.68, LIST_AT = (i) => T.l3 + 1.4 + i * 1.6;
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const out = (x) => 1 - Math.pow(1 - x, 3);
const io = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const back = (x) => { const c = 1.8; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const el = (id) => document.getElementById(id);
window.render = (t) => {
  const clear = io(span(t, T.l3 + 0.3, T.l3 + 1.1)); // the swoop clears the tangle
  el("h1").style.opacity = out(span(t, 0.3, 0.8)) * (1 - span(t, T.l3, T.l3 + 0.4));
  SNIPS.forEach((s, i) => { const v = span(t, SNIP_AT(i), SNIP_AT(i) + 0.3), e = el("sn" + i); e.style.opacity = clamp(v * 2) * (1 - clear);
    e.style.transform = "rotate(" + s.r + "deg) scale(" + (0.7 + 0.3 * back(v)) * (1 - 0.3 * clear) + ") translateX(" + (i % 2 ? 1 : -1) * 700 * clear + "px)"; });
  LINES.forEach((l, i) => { const e = el("ln" + i); e.setAttribute("stroke-dashoffset", 1 - out(span(t, l.at, l.at + 0.8))); e.setAttribute("opacity", 0.55 * (1 - clear)); });
  // "Somebody else": a confidential ad on top of the pile.
  const cf = span(t, T.l2, T.l2 + 0.4); el("conf").style.opacity = clamp(cf * 2) * (1 - clear); el("conf").style.transform = "rotate(-2deg) scale(" + (0.8 + 0.2 * back(cf)) * (1 - 0.2 * clear) + ")";
  // Life's like this: the clean list, 1 line per phrase.
  el("h2").style.opacity = out(span(t, T.l3 + 0.9, T.l3 + 1.3)) * (1 - span(t, T.l4 - 0.4, T.l4));
  for (let i = 0; i < N; i++) { const v = out(span(t, LIST_AT(i), LIST_AT(i) + 0.4)), e = el("li" + i); e.style.opacity = v * (1 - span(t, T.l4 - 0.4, T.l4)); e.style.transform = "translateX(" + -30 * (1 - v) + "px)"; }
  // Promise me it's a real job.
  const p = out(span(t, T.l4, T.l4 + 0.5)); el("promise").style.opacity = p * (1 - span(t, T.end - 0.3, T.end)); el("promise").style.transform = "translateY(" + 24 * (1 - p) + "px)";
  el("pr2").style.opacity = out(span(t, T.l4 + 1.4, T.l4 + 1.9));
  // The kestrel: frustrated (droops and shakes its head a little) on the branch, then swoops through the tangle.
  const fr = span(t, T.l2, T.l2 + 0.5), shake = fr * 3 * Math.sin(t * 9) * (t < T.l3 ? 1 : 0);
  el("perch").setAttribute("transform", "translate(860 1650) scale(1.2) rotate(" + (8 * fr + shake) + " 0 -100)");
  el("perch").style.opacity = t < T.l3 ? 1 : 0;
  const s = span(t, T.l3, T.l3 + 1.6), flap = Math.sin(t * 2 * Math.PI * 3), kk = 0.1 + 0.9 * flap;
  const wing = (dx, dy, m) => "translate(" + (10 + dx) + " " + (-18 + dy) + ") scale(" + 1.5 * m + " " + 1.5 * kk * m + ") rotate(28) translate(-10 18)";
  el("nearwing").setAttribute("transform", wing(0, 0, 1)); el("farwing").setAttribute("transform", wing(16, -6, 0.9));
  el("bird").setAttribute("transform", "translate(" + (860 - 1350 * io(s)) + " " + (1480 - 600 * Math.sin(Math.PI * s)) + ") scale(-1.5 1.5) rotate(" + (-10 + 8 * s) + ")");
  el("bird").style.opacity = t >= T.l3 && s < 1 ? 1 : 0;
  el("end").style.opacity = span(t, T.end, T.end + 0.4);
  const show = (id, a) => { const v = out(span(t, a, a + 0.45)); el(id).style.opacity = v; el(id).style.transform = "translateY(" + 18 * (1 - v) + "px)"; };
  show("e1", T.end + 0.5); show("e2", T.end + 1.1);
};
window.cover = () => { window.render(0); el("cov").style.display = "block"; };
</script></body></html>`;

const file = join(OUT, "complicated-reel.html");
writeFileSync(file, html);
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await tab.goto(pathToFileURL(file).href);
await tab.evaluate(() => document.fonts.ready);
await tab.waitForTimeout(300);
const frame = tab.locator("#f");
if (process.env.STILLS) {
  for (const t of [3.5, 7.5, 11.2, 15.0, 20.0, 23.0, 26.0]) {
    await tab.evaluate((x) => window.render(x), t);
    await frame.screenshot({ path: join(process.env.STILLS, `cx-${String(t).replace(".", "-")}.jpg`), type: "jpeg", quality: 80 });
  }
  await tab.evaluate(() => window.cover());
  await frame.screenshot({ path: join(process.env.STILLS, `cx-cover.jpg`), type: "jpeg", quality: 80 });
  if (process.env.STILLS_ONLY) { await browser.close(); process.exit(0); }
  await tab.goto(pathToFileURL(file).href); await tab.evaluate(() => document.fonts.ready);
}
const mp4 = join(OUT, "complicated-reel.mp4");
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
await frame.screenshot({ path: join(OUT, "complicated-reel-cover.jpg"), type: "jpeg", quality: 92 });
await browser.close();
console.log(`Built ${mp4}`);
