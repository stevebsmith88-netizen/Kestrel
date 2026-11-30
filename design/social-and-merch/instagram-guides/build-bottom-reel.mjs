// "Started from the bottom" Reel (Steve, 29th November 2026), Canadian classics series: a career ladder in eye care, front desk to
// practice manager, the kestrel climbing 1 rung on each refrain. Role names only, no pay and no province (Steve). Timed to Started From
// the Bottom (Edited Version, Drake) from where Steve's recording starts, using his breakdown: the refrain at 0.65, 2.97, 6.33, 9.13,
// 11.85, 14.49 and 19.93 seconds. Steve adds the song in Instagram; the words on screen are Kestrel's own, not the lyrics.
// Instagram safe area (Steve): nothing that matters in the top 250 pixels, the bottom 440 (caption and buttons) or the right 180 (like,
// comment, share), and the bird stays well inside the frame.
// Run from the repo root: node design/social-and-merch/instagram-guides/build-bottom-reel.mjs
// 1080 x 1920, 30 frames a second, 24.5 seconds, no sound. Needs ffmpeg. The cover is its own simple design.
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
const SECONDS = 24.5;
const CUE = [0.65, 2.97, 6.33, 9.13]; // the bird reaches rung i on cue i
const T = { cheer: 11.85, msg: 14.49, end: 19.93 };
const RUNGS = ["Front desk", "Optometric assistant", "Optician", "Practice manager"];
const RX = 250, RAIL = 120, RY = (i) => 1450 - i * 180; // ladder centre x, half width, rung heights (bottom first)

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Started from the bottom</title><style>
@font-face{font-family:'DM Serif Display';src:url(${font("dm-serif-display/files/dm-serif-display-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:400;src:url(${font("poppins/files/poppins-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:600;src:url(${font("poppins/files/poppins-latin-600-normal.woff2")})}
body{margin:0}p{margin:0}
#f{width:1080px;height:1920px;position:relative;overflow:hidden;background:${C.cream}}
.abs{position:absolute}
#h1{left:80px;right:180px;top:280px;font-family:'DM Serif Display';font-size:84px;line-height:1.05;color:${C.navy};opacity:0}
.lab{position:absolute;left:${RX + RAIL + 40}px;right:180px;font-family:'DM Serif Display';font-size:50px;line-height:1.02;color:${C.navy};opacity:.25;transform:translateY(-60%)}
#msg{left:80px;right:180px;top:560px;opacity:0}
.tick{display:flex;align-items:center;gap:20px;margin-top:34px;font-family:'DM Serif Display';font-size:56px;line-height:1.1;color:${C.navy};opacity:0}
#end{position:absolute;inset:0;background:${C.cream};opacity:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 120px}
#cov{position:absolute;inset:0;background:${C.cream};display:none}
</style></head><body><div id="f">
<p class="abs" id="h1">Started at<br><span style="color:${C.chestnut}">the front desk?</span></p>
<svg class="abs" id="ladder" style="left:0;top:0;overflow:visible" width="1080" height="1920">
<path d="M${RX - RAIL} ${RY(3) - 90} V1475 M${RX + RAIL} ${RY(3) - 90} V1475" stroke="${C.deep}" stroke-width="18" stroke-linecap="round"/>
${RUNGS.map((_, i) => `<path id="rg${i}" d="M${RX - RAIL} ${RY(i)} H${RX + RAIL}" stroke="${C.chestnut}" stroke-width="14" stroke-linecap="round" opacity=".45"/>`).join("")}
<g id="spark" opacity="0">${Array.from({ length: 10 }, (_, k) => { const a = (k / 10) * Math.PI * 2; return `<line x1="${RX + Math.cos(a) * 150}" y1="${RY(3) - 200 + Math.sin(a) * 150}" x2="${RX + Math.cos(a) * 200}" y2="${RY(3) - 200 + Math.sin(a) * 200}" stroke="${C.buff}" stroke-width="8" stroke-linecap="round"/>`; }).join("")}</g>
<g id="perch">${PERCH.replace('id="perch"', 'id="pb"')}${BEAK(16, -186)}</g>
</svg>
${RUNGS.map((r, i) => `<p class="lab" id="lb${i}" style="top:${RY(i)}px">${r}</p>`).join("")}
<div class="abs" id="msg"><p style="font-family:'DM Serif Display';font-size:90px;line-height:1.05;color:${C.navy}">Wherever you start,</p>
<p style="font-family:'DM Serif Display';font-size:90px;line-height:1.05;color:${C.chestnut}">Kestrel shows you the next step.</p>
<div class="tick" id="tk0"><svg viewBox="0 0 24 24" width="56" height="56" fill="none" stroke="${C.chestnut}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Alerts for the role you want next</div>
<div class="tick" id="tk1"><svg viewBox="0 0 24 24" width="56" height="56" fill="none" stroke="${C.chestnut}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>Every job shows its pay</div>
</div>
<div id="end">
<img src="${brand("kestrel-lockup-full.svg")}" alt="" style="width:800px;display:block">
<p id="e1" style="font-family:'DM Serif Display';font-size:60px;color:${C.navy};margin-top:80px">Your next step in eye care.</p>
<p id="e2" style="font-family:Poppins;font-weight:600;font-size:40px;color:${C.chestnut};margin-top:40px">Pre launch is open: link in bio</p>
</div>
<div id="cov">
<p class="abs" style="left:90px;right:180px;top:290px;font-family:'DM Serif Display';font-size:84px;line-height:1.04;color:${C.navy}">Started at the front desk?<br><span style="color:${C.chestnut}">Look where you could be.</span></p>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920" viewBox="0 0 1080 1920"><g transform="translate(0 0)">
<path d="M${RX - RAIL} ${RY(3)} V1475 M${RX + RAIL} ${RY(3)} V1475" stroke="${C.deep}" stroke-width="18" stroke-linecap="round" transform="translate(0 0)"/>
${RUNGS.map((_, i) => i ? `<path d="M${RX - RAIL} ${RY(i)} H${RX + RAIL}" stroke="${C.chestnut}" stroke-width="14" stroke-linecap="round" opacity=".7"/>` : "").join("")}
<g transform="translate(${RX} ${RY(3)}) scale(0.9)">${PERCH.replace('id="perch"', 'id="cpb"')}${BEAK(16, -186)}</g></g></svg>
${RUNGS.map((r, i) => i ? `<p class="lab" style="top:${RY(i)}px;opacity:${i === 3 ? 1 : 0.5};${i === 3 ? `color:${C.chestnut}` : ""}">${r}</p>` : "").join("")}
</div>
</div>
<script>
const CUE = ${JSON.stringify(CUE)}, T = ${JSON.stringify(T)}, N = ${RUNGS.length}, RX = ${RX}, RY = (i) => 1450 - i * 180;
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const out = (x) => 1 - Math.pow(1 - x, 3);
const io = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const el = (id) => document.getElementById(id);
window.render = (t) => {
  el("h1").style.opacity = out(span(t, 0.3, 0.8)) * (1 - span(t, T.msg - 0.4, T.msg));
  // The current rung: which cue has passed, and the hop up to it (0.45 s, an arc).
  let r = 0; for (let i = 0; i < N; i++) if (t >= CUE[i]) r = i;
  const hop = io(span(t, CUE[r], CUE[r] + 0.45)), from = r ? RY(r - 1) : RY(0), y = from + (RY(r) - from) * hop - (r ? 70 * Math.sin(Math.PI * hop) : 0);
  const cheer = span(t, T.cheer, T.cheer + 1.2), jump = 40 * Math.abs(Math.sin(Math.PI * cheer * 2));
  const lad = 1 - span(t, T.msg - 0.4, T.msg);
  el("perch").setAttribute("transform", "translate(" + RX + " " + (y - jump) + ") scale(0.9)");
  el("ladder").style.opacity = lad * out(span(t, 0, 0.4));
  for (let i = 0; i < N; i++) {
    const on = t >= CUE[i], lit = out(span(t, CUE[i], CUE[i] + 0.3));
    el("rg" + i).setAttribute("opacity", on ? 0.45 + 0.55 * lit : 0.45);
    const lb = el("lb" + i); lb.style.opacity = lad * (i === r ? 0.25 + 0.75 * lit : on ? 0.55 : 0.22);
    lb.style.color = i === r ? "${C.chestnut}" : "${C.navy}";
  }
  el("spark").setAttribute("opacity", lad * (cheer > 0 && cheer < 1 ? 1 - cheer : 0));
  el("spark").setAttribute("transform", "translate(" + RX * (1 - (1 + 0.4 * cheer)) + " " + (RY(3) - 200) * (1 - (1 + 0.4 * cheer)) + ") scale(" + (1 + 0.4 * cheer) + ")");
  // The message, then the logo.
  const m = out(span(t, T.msg, T.msg + 0.5)); el("msg").style.opacity = m * (1 - span(t, T.end - 0.3, T.end)); el("msg").style.transform = "translateY(" + 24 * (1 - m) + "px)";
  [0, 1].forEach((k) => { const v = out(span(t, T.msg + 1.6 + k * 1.4, T.msg + 2.0 + k * 1.4)); el("tk" + k).style.opacity = v; el("tk" + k).style.transform = "translateX(" + -24 * (1 - v) + "px)"; });
  el("end").style.opacity = span(t, T.end, T.end + 0.4);
  const show = (id, a) => { const v = out(span(t, a, a + 0.45)); el(id).style.opacity = v; el(id).style.transform = "translateY(" + 18 * (1 - v) + "px)"; };
  show("e1", T.end + 0.5); show("e2", T.end + 1.1);
};
window.cover = () => { window.render(0); el("cov").style.display = "block"; };
</script></body></html>`;

const file = join(OUT, "bottom-reel.html");
writeFileSync(file, html);
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await tab.goto(pathToFileURL(file).href);
await tab.evaluate(() => document.fonts.ready);
await tab.waitForTimeout(300);
const frame = tab.locator("#f");
if (process.env.STILLS) {
  for (const t of [1.5, 4.0, 7.5, 10.5, 12.3, 18.0, 22.5]) {
    await tab.evaluate((x) => window.render(x), t);
    await frame.screenshot({ path: join(process.env.STILLS, `bt-${String(t).replace(".", "-")}.jpg`), type: "jpeg", quality: 80 });
  }
  await tab.evaluate(() => window.cover());
  await frame.screenshot({ path: join(process.env.STILLS, `bt-cover.jpg`), type: "jpeg", quality: 80 });
  if (process.env.STILLS_ONLY) { await browser.close(); process.exit(0); }
  await tab.goto(pathToFileURL(file).href); await tab.evaluate(() => document.fonts.ready);
}
const mp4 = join(OUT, "bottom-reel.mp4");
const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-movflags", "+faststart", mp4], { stdio: ["pipe", "inherit", "inherit"] });
const done = new Promise((res, rej) => ff.on("close", (code) => (code === 0 ? res() : rej(new Error("ffmpeg " + code)))));
for (let i = 0; i < Math.round(FPS * SECONDS); i++) {
  await tab.evaluate((t) => window.render(t), i / FPS);
  const jpg = await frame.screenshot({ type: "jpeg", quality: 95 });
  if (!ff.stdin.write(jpg)) await new Promise((r) => ff.stdin.once("drain", r));
}
ff.stdin.end();
await done;
await tab.evaluate(() => window.cover());
await frame.screenshot({ path: join(OUT, "bottom-reel-cover.jpg"), type: "jpeg", quality: 92 });
await browser.close();
console.log(`Built ${mp4}`);
