// "Ironic" Reel (Steve, 29th November 2026), Canadian classics series, for clinics and their teams: eye care hiring ironies in
// Kestrel's own words, 1 per chorus line, each stamped "Ironic." a bar later, ending on "Every job on Kestrel shows its pay."
// Timed to Ironic (Alanis Morissette), Steve's recording from near the end of the song. The Reel starts 6.08 seconds into his
// recording (the bar before "a little too ironic"), so the build is short; the chorus drops 6.27 seconds in. About 115 beats a
// minute, so 1 bar is 2.09 seconds and each chorus line is 2 bars. Steve adds the song in Instagram, starting at "a little too
// ironic". The kestrel call is added at the logo by ../audio/add-kestrel-call.mjs. The bird is the illustration, not the logo.
// Run from the repo root: node design/social-and-merch/instagram-guides/build-ironic-reel.mjs
// 1080 x 1920, 30 frames a second. Needs ffmpeg. The cover is its own simple design.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"); // the copy already installed on the machine
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { PERCH } from "./kestrel-bird-side.mjs";
import { BEAK, BRANCH } from "./kestrel-christmas.mjs";

const ROOT = resolve(".");
const OUT = join(ROOT, "design/social-and-merch/instagram-guides");
const font = (f) => pathToFileURL(join(ROOT, "node_modules/@fontsource", f)).href;
const brand = (f) => pathToFileURL(join(ROOT, "public/brand", f)).href;
const C = { navy: "#1B2B4B", chestnut: "#A4502C", cream: "#F7F1E6", paper: "#FBF8F2", line: "#E3D9C8", buff: "#D8B48A", slate: "#5A6672" };
const FPS = 30;
const BAR = 2.09, DROP = 6.27, B = (n) => DROP + n * BAR; // bar n of the chorus
const IRONIES = [
  "Helping patients see clearly all day, with a job ad that&apos;s anything but clear.",
  "Asking for 5 years&apos; experience for an entry level role.",
  "Your best candidate found the job by accident.",
  "Sorting 200 resumes to find 1 person who lives nearby.",
  "Leaving the pay off the ad, then wondering why nobody applies.",
];
const T = { title2: B(-2), tilt: B(-1), answer: B(10), end: B(11) };
const SECONDS = Math.round((T.end + 3.1) * 10) / 10;
export const LOGO_AT = T.end;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Ironic</title><style>
@font-face{font-family:'DM Serif Display';src:url(${font("dm-serif-display/files/dm-serif-display-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:600;src:url(${font("poppins/files/poppins-latin-600-normal.woff2")})}
body{margin:0}p{margin:0}
#f{width:1080px;height:1920px;position:relative;overflow:hidden;background:${C.cream}}
.abs{position:absolute}
.head{left:80px;right:180px;font-family:'DM Serif Display';line-height:1.05;opacity:0}
.card{position:absolute;left:80px;width:680px;top:440px;padding:56px 50px 120px;border-radius:22px;background:#fff;border:3px solid ${C.line};box-shadow:0 22px 48px rgba(27,43,75,.14);opacity:0}
.num{font-family:Poppins;font-weight:600;font-size:34px;letter-spacing:.12em;color:${C.chestnut}}
.txt{font-family:'DM Serif Display';font-size:70px;line-height:1.12;color:${C.navy};margin-top:24px}
.stamp{position:absolute;right:30px;bottom:-44px;padding:10px 34px;border:7px solid ${C.chestnut};border-radius:14px;font-family:'DM Serif Display';font-size:84px;color:${C.chestnut};background:rgba(247,241,230,.92);opacity:0}
#end{position:absolute;inset:0;background:${C.cream};opacity:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 180px 0 80px}
#cov{position:absolute;inset:0;background:${C.cream};display:none}
</style></head><body><div id="f">
<p class="abs head" id="h1" style="top:520px;font-size:110px;color:${C.navy}">Hiring in eye care.</p>
<p class="abs head" id="h2" style="top:790px;font-size:110px;color:${C.chestnut}">Ironic, don&apos;t you think?</p>
${IRONIES.map((t, i) => `<div class="card" id="c${i}"><p class="num">IRONY ${i + 1} OF ${IRONIES.length}</p><p class="txt">${t}</p><div class="stamp" id="s${i}">Ironic.</div></div>`).join("")}
<div class="abs" id="ans" style="left:80px;right:180px;top:520px;opacity:0">
<p style="font-family:'DM Serif Display';font-size:118px;line-height:1.02;color:${C.navy}">Every job on Kestrel <span style="color:${C.chestnut}">shows its pay.</span></p></div>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><g id="perch">${BRANCH}${PERCH.replace('id="perch"', 'id="pb"')}${BEAK(16, -186)}</g></svg>
<div id="end">
<img src="${brand("kestrel-lockup-full.svg")}" alt="" style="width:820px;display:block">
<p id="e1" style="font-family:'DM Serif Display';font-size:58px;color:${C.navy};margin-top:80px">Hiring in eye care, minus the irony.</p>
<p id="e2" style="font-family:Poppins;font-weight:600;font-size:40px;line-height:1.45;color:${C.chestnut};margin-top:40px">Pre launch is open: link in bio</p>
</div>
<div id="cov">
<p class="abs" style="left:90px;right:180px;top:420px;font-family:'DM Serif Display';font-size:118px;line-height:1.04;color:${C.navy}">Hiring in eye care.</p>
<p class="abs" style="left:90px;right:180px;top:700px;font-family:'DM Serif Display';font-size:118px;line-height:1.04;color:${C.chestnut}">Ironic, don&apos;t you think?</p>
<div class="abs" style="left:90px;top:1180px;padding:10px 34px;border:7px solid ${C.chestnut};border-radius:14px;font-family:'DM Serif Display';font-size:84px;color:${C.chestnut};transform:rotate(-8deg)">Ironic.</div>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><g transform="translate(700 1420) scale(1.2) rotate(8 0 -100)">${BRANCH}${PERCH.replace('id="perch"', 'id="pc"')}${BEAK(16, -186)}</g></svg>
</div>
</div>
<script>
const T = ${JSON.stringify(T)}, BAR = ${BAR}, DROP = ${DROP}, N = ${IRONIES.length};
const B = (n) => DROP + n * BAR;
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const out = (x) => 1 - Math.pow(1 - x, 3);
const back = (x) => { const c = 1.8; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const el = (id) => document.getElementById(id);
window.render = (t) => {
  const show = (id, a, gone) => { const v = out(span(t, a, a + 0.45)); el(id).style.opacity = v * (1 - span(t, gone - 0.25, gone)); el(id).style.transform = "translateY(" + 24 * (1 - v) + "px)"; };
  show("h1", 0.25, DROP); show("h2", T.title2, DROP);
  for (let i = 0; i < N; i++) {
    const a = B(2 * i), v = span(t, a, a + 0.4), gone = span(t, a + 2 * BAR - 0.3, a + 2 * BAR), e = el("c" + i);
    e.style.opacity = clamp(v * 2) * (1 - gone);
    e.style.transform = "translateX(" + (-900 * gone) + "px) rotate(" + (i % 2 ? 1.5 : -1.5) + "deg) scale(" + (0.85 + 0.15 * back(v)) + ")";
    const s = span(t, a + BAR, a + BAR + 0.25), st = el("s" + i); // the stamp lands on the second bar of the line
    st.style.opacity = clamp(s * 3); st.style.transform = "rotate(-8deg) scale(" + (1.8 - 0.8 * out(s)) + ")";
  }
  const av = out(span(t, T.answer, T.answer + 0.5)); el("ans").style.opacity = av; el("ans").style.transform = "translateY(" + 30 * (1 - av) + "px)";
  // The kestrel on its branch: a head tilt on "a little too ironic", then a small shake as each stamp lands.
  const tilt = 10 * Math.sin(Math.PI * span(t, T.tilt, T.tilt + 1.2));
  let shake = 0; for (let i = 0; i < N; i++) { const s = span(t, B(2 * i) + BAR, B(2 * i) + BAR + 0.6); shake += 5 * Math.sin(s * Math.PI * 4) * (1 - s); }
  const nod = 6 * Math.sin(Math.PI * span(t, T.answer, T.answer + 0.8));
  el("perch").setAttribute("transform", "translate(250 1395) scale(1.3) rotate(" + (tilt + shake - nod) + " 0 -100)");
  el("end").style.opacity = span(t, T.end, T.end + 0.4);
  const e = (id, a) => { const v = out(span(t, a, a + 0.45)); el(id).style.opacity = v; el(id).style.transform = "translateY(" + 18 * (1 - v) + "px)"; };
  e("e1", T.end + 0.5); e("e2", T.end + 1.1);
};
window.cover = () => { window.render(0); el("cov").style.display = "block"; };
</script></body></html>`;

const file = join(OUT, "ironic-reel.html");
writeFileSync(file, html);
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await tab.goto(pathToFileURL(file).href);
await tab.evaluate(() => document.fonts.ready);
await tab.waitForTimeout(300);
const frame = tab.locator("#f");
if (process.env.STILLS) {
  for (const t of [3.5, 5.0, 7.5, 9.0, 13.5, 17.6, 25.6, 28.5, 31.0]) {
    await tab.evaluate((x) => window.render(x), t);
    await frame.screenshot({ path: join(process.env.STILLS, `ir-${String(t).replace(".", "-")}.jpg`), type: "jpeg", quality: 80 });
  }
  await tab.evaluate(() => window.cover());
  await frame.screenshot({ path: join(process.env.STILLS, `ir-cover.jpg`), type: "jpeg", quality: 80 });
  if (process.env.STILLS_ONLY) { await browser.close(); process.exit(0); }
  await tab.goto(pathToFileURL(file).href); await tab.evaluate(() => document.fonts.ready);
}
const mp4 = join(OUT, "ironic-reel.mp4");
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
await frame.screenshot({ path: join(OUT, "ironic-reel-cover.jpg"), type: "jpeg", quality: 92 });
await browser.close();
console.log(`Built ${mp4} (${SECONDS} s, logo at ${T.end.toFixed(2)} s)`);
