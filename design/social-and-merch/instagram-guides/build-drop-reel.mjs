// "Where will you land?" peg drop Reel, episode 1 (Steve, 6th December 2026), game Reels 2 of 8, for candidates: the kestrel flies in
// with a chip in its beak, hovers over the board like a real kestrel, and drops it on the beat; the chip bounces down the pegs (each
// peg flashes as it is hit) into the Optician slot, and a card rises with Job Bank's typical pay for opticians in British Columbia
// ($29.00 an hour, the median in lib/pay-benchmark-data.ts, as in the optician pay guide). A series: later episodes land on other roles.
// Never called by a game show's name on screen. Song: Blinding Lights (The Weeknd), the synth intro from the start, 171 beats a minute
// (Steve to send the recording; retime the start if it differs). Side margins follow the tall phone crop rule (120 left, 180 right).
// The kestrel call is added at the logo by ../audio/add-kestrel-call.mjs. The bird is the illustration, not the logo.
// Run from the repo root: node design/social-and-merch/instagram-guides/build-drop-reel.mjs
// 1080 x 1920, 30 frames a second, 19.5 seconds. Needs ffmpeg. The cover is its own simple design.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"); // the copy already installed on the machine
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { FLY } from "./kestrel-bird-side.mjs";
import { BEAK } from "./kestrel-christmas.mjs";

const ROOT = resolve(".");
const OUT = join(ROOT, "design/social-and-merch/instagram-guides");
const font = (f) => pathToFileURL(join(ROOT, "node_modules/@fontsource", f)).href;
const brand = (f) => pathToFileURL(join(ROOT, "public/brand", f)).href;
const C = { navy: "#1B2B4B", dark: "#121D33", chestnut: "#A4502C", deep: "#8C4024", cream: "#F7F1E6", paper: "#FBF8F2", buff: "#D8B48A", slate: "#5A6672", mist: "#DCE3E6" };
const FPS = 30;
const SECONDS = 19.5;
const BEAT = 60 / 171, B = (n) => n * BEAT;
const T = { title: 0.3, arrive: B(6), drop: B(12), land: B(22), card: B(23), point: B(31), tease: B(39), end: B(45) };
export const LOGO_AT = T.end;
// The board: cabinet x 120 to 880, pegs in 9 staggered rows, 5 slots at the bottom.
const BX = 120, BW = 760, TOPY = 520, ROWY = (r) => 600 + r * 78, COLX = (r, k) => BX + 76 + k * 76 + (r % 2 ? 38 : 0);
const PEGS = []; for (let r = 0; r < 9; r++) for (let k = 0; k < (r % 2 ? 8 : 9); k++) PEGS.push([r, COLX(r, k), ROWY(r)]);
const SLOTS = ["Optometrist", "Optician", "Assistant", "Front desk", "Practice manager"], SW = BW / 5, SLOTY = 1330, LAND = 1;
// The chip's bounce path: 1 peg per row, ending in the Optician slot (with a little suspense back to the right in the middle).
const PATH = [[0, 6], [1, 6], [2, 5], [3, 5], [4, 5], [5, 3], [6, 3], [7, 2], [8, 2]].map(([r, k]) => [COLX(r, k), ROWY(r), r, k]);
const HOVER = [COLX(0, 6), 470];
const CHIP = (r) => `<circle r="${r}" fill="${C.chestnut}" stroke="${C.deep}" stroke-width="4"/><path d="M${-r * 0.62} 0 Q0 ${-r * 0.55} ${r * 0.62} 0 Q0 ${r * 0.55} ${-r * 0.62} 0 Z" fill="${C.paper}"/><circle r="${r * 0.24}" fill="${C.navy}"/>`;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Where will you land</title><style>
@font-face{font-family:'DM Serif Display';src:url(${font("dm-serif-display/files/dm-serif-display-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:600;src:url(${font("poppins/files/poppins-latin-600-normal.woff2")})}
body{margin:0}p{margin:0}
#f{width:1080px;height:1920px;position:relative;overflow:hidden;background:${C.dark}}
.abs{position:absolute}
.head{left:120px;right:180px;top:290px;font-family:'DM Serif Display';font-size:76px;line-height:1.06;color:${C.cream};opacity:0}
.slot{position:absolute;top:${SLOTY}px;width:${SW}px;height:120px;display:flex;align-items:center;justify-content:center;text-align:center;font-family:Poppins;font-weight:600;font-size:24px;line-height:1.15;color:${C.mist};box-sizing:border-box;padding:6px}
#card{left:${BX + 60}px;width:${BW - 120}px;top:820px;padding:44px 44px 48px;box-sizing:border-box;background:${C.paper};border-radius:20px;box-shadow:0 30px 70px rgba(0,0,0,.45);opacity:0}
#end{position:absolute;inset:0;background:${C.cream};opacity:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 80px}
#cov{position:absolute;inset:0;background:${C.dark};display:none}
</style></head><body><div id="f">
<p class="abs head" id="h1">Where will you land <span style="color:${C.buff}">in eye care?</span></p>
<p class="abs head" id="h2" style="font-size:68px">Wherever you land, <span style="color:${C.buff}">the pay is on the job.</span></p>
<p class="abs head" id="h3" style="font-size:68px">Next drop: <span style="color:${C.buff}">where will it land?</span></p>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920">
  <rect x="${BX}" y="${TOPY}" width="${BW}" height="${SLOTY + 130 - TOPY}" rx="26" fill="${C.navy}" stroke="${C.chestnut}" stroke-width="12"/>
  <rect x="${BX + 6}" y="${TOPY + 6}" width="${BW - 12}" height="22" rx="10" fill="${C.deep}"/>
  ${PEGS.map(([r, x, y], i) => `<circle id="pg${i}" cx="${x}" cy="${y}" r="10" fill="${C.cream}"/>`).join("")}
  ${SLOTS.map((_, i) => `<rect id="sl${i}" x="${BX + i * SW + 6}" y="${SLOTY}" width="${SW - 12}" height="120" rx="10" fill="#22304A"/>`).join("")}
  ${SLOTS.slice(1).map((_, i) => `<rect x="${BX + (i + 1) * SW - 4}" y="${SLOTY - 40}" width="8" height="160" fill="${C.chestnut}"/>`).join("")}
  <g id="chip">${CHIP(28)}</g>
</svg>
${SLOTS.map((s, i) => `<div class="slot" id="st${i}" style="left:${BX + i * SW}px">${s}</div>`).join("")}
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><g id="bird">${FLY}${BEAK(96, -14)}<g id="held" transform="translate(162 6)">${CHIP(22)}</g></g></svg>
<div class="abs" id="card">
  <p style="font-family:Poppins;font-weight:600;font-size:28px;letter-spacing:.14em;color:${C.chestnut}">YOU LANDED ON</p>
  <p style="font-family:'DM Serif Display';font-size:84px;color:${C.navy};margin-top:6px">Optician</p>
  <p style="font-family:Poppins;font-weight:600;font-size:32px;color:${C.slate};margin-top:18px">Typical pay in British Columbia</p>
  <p id="pay" style="white-space:nowrap;font-family:'DM Serif Display';font-size:84px;color:${C.chestnut};margin-top:4px;opacity:0">$29.00 an hour</p>
  <p style="font-family:Poppins;font-size:24px;color:${C.slate};margin-top:14px">Job Bank median, 2026 wage data</p>
</div>
<div id="end">
<img src="${brand("kestrel-lockup-full.svg")}" alt="" style="width:820px;display:block">
<p id="e1" style="font-family:'DM Serif Display';font-size:60px;color:${C.navy};margin-top:80px">Every job shows its pay.</p>
<p id="e2" style="font-family:Poppins;font-weight:600;font-size:40px;line-height:1.45;color:${C.chestnut};margin-top:40px">Pre launch is open: link in bio</p>
</div>
<div id="cov">
<p class="abs" style="left:120px;right:120px;top:300px;text-align:center;font-family:'DM Serif Display';font-size:100px;line-height:1.04;color:${C.cream}">Where will <span style="color:${C.buff}">you land?</span></p>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><g transform="translate(60 0)">
  <rect x="${BX}" y="${TOPY + 60}" width="${BW}" height="${SLOTY + 130 - TOPY - 60}" rx="26" fill="${C.navy}" stroke="${C.chestnut}" stroke-width="12"/>
  ${PEGS.filter(([r]) => r > 0).map(([r, x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="${[4, 5].includes(r) && x > 400 && x < 560 ? C.buff : C.cream}"/>`).join("")}
  <g transform="translate(${COLX(4, 5)} ${ROWY(4) - 40})">${CHIP(30)}</g>
  ${SLOTS.map((s, i) => `<rect x="${BX + i * SW + 6}" y="${SLOTY}" width="${SW - 12}" height="120" rx="10" fill="${i === 1 ? C.chestnut : "#22304A"}"/><text x="${BX + i * SW + SW / 2}" y="${SLOTY + 68}" text-anchor="middle" font-family="Poppins" font-weight="600" font-size="22" fill="${C.mist}">${s === "Practice manager" ? "Practice mgr" : s}</text>`).join("")}</g></svg>
</div>
</div>
<script>
const T = ${JSON.stringify(T)}, PATH = ${JSON.stringify(PATH)}, PEGS = ${JSON.stringify(PEGS)}, HOVER = ${JSON.stringify(HOVER)}, BEAT = ${BEAT};
const B = (n) => n * BEAT, BX = ${BX}, SW = ${SW}, SLOTY = ${SLOTY}, LAND = ${LAND};
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const out = (x) => 1 - Math.pow(1 - x, 3);
const io = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const back = (x) => { const c = 1.8; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const lerp = (a, b, k) => a + (b - a) * k;
const el = (id) => document.getElementById(id);
const pegIndex = (x, y) => PEGS.findIndex((p) => Math.abs(p[1] - x) < 1 && Math.abs(p[2] - y) < 1);
window.render = (t) => {
  const fade = (id, a, gone) => { const v = out(span(t, a, a + 0.35)); el(id).style.opacity = v * (1 - span(t, gone - 0.25, gone)); el(id).style.transform = "translateY(" + 18 * (1 - v) + "px)"; };
  fade("h1", T.title, T.arrive - 0.1); if (t >= T.drop + 1.2) fade("h1", T.drop + 1.2, T.point); fade("h2", T.point, T.tease); fade("h3", T.tease, T.end);
  // The kestrel flies in from the left with the chip in its beak, hovers over the board (wings fast, body still), lets go on the beat, then flies off.
  const flap = Math.sin(t * 2 * Math.PI * (t >= T.arrive && t < T.drop ? 6 : 4)), kk = 0.1 + 0.9 * flap;
  const wing = (dx, dy, m) => "translate(" + (10 + dx) + " " + (-18 + dy) + ") scale(" + 1.5 * m + " " + 1.5 * kk * m + ") rotate(28) translate(-10 18)";
  el("nearwing").setAttribute("transform", wing(0, 0, 1)); el("farwing").setAttribute("transform", wing(16, -6, 0.9));
  const S = 0.9, held = [162 * S, 6 * S]; // where the chip sits in the beak, relative to the bird
  let bx, by, rot = 0;
  if (t < T.arrive) { const k = io(span(t, 0.2, T.arrive)); bx = lerp(-420, HOVER[0] - held[0], k); by = lerp(HOVER[1] - held[1] + 20, HOVER[1] - held[1], k); rot = -8 * (1 - k); }
  else if (t < T.drop + 0.2) { bx = HOVER[0] - held[0] + 4 * Math.sin(t * 3); by = HOVER[1] - held[1] + 6 * Math.sin(t * 4.2); }
  else { const k = io(span(t, T.drop + 0.2, T.drop + 1.6)); bx = lerp(HOVER[0] - held[0], 1300, k); by = lerp(HOVER[1] - held[1], 200, k); rot = -14 * k; }
  el("bird").setAttribute("transform", "translate(" + bx + " " + by + ") rotate(" + rot + ") scale(" + S + ")");
  el("bird").style.opacity = t < T.drop + 1.6 ? 1 : 0;
  el("held").style.opacity = t < T.drop ? 1 : 0;
  // The chip: falls from the beak to the first peg, then bounces 1 peg per beat, then drops into the slot.
  let cx = HOVER[0], cy = HOVER[1], hit = -1, show = t >= T.drop;
  if (t >= T.drop) {
    const pts = [[HOVER[0], HOVER[1]], ...PATH.map(([x, y]) => [x, y - 36]), [BX + LAND * SW + SW / 2, SLOTY + 54]];
    const seg = Math.min(pts.length - 2, Math.floor((t - T.drop) / BEAT)), k = clamp((t - T.drop - seg * BEAT) / BEAT);
    const a = pts[seg], b = pts[seg + 1], up = seg === 0 ? 0 : 34;
    if (t - T.drop >= (pts.length - 1) * BEAT) { cx = pts[pts.length - 1][0]; cy = pts[pts.length - 1][1]; }
    else { cx = lerp(a[0], b[0], k); cy = lerp(a[1], b[1], k * k) - up * Math.sin(Math.PI * k); }
    PATH.forEach(([x, y], i) => { const hitAt = T.drop + (i + 1) * BEAT, g = el("pg" + pegIndex(x, y)), f = span(t, hitAt, hitAt + 0.5);
      g.setAttribute("fill", t >= hitAt && f < 1 ? "${C.buff}" : "${C.cream}"); g.setAttribute("r", t >= hitAt && f < 1 ? 10 + 8 * (1 - f) : 10); });
  }
  el("chip").setAttribute("transform", "translate(" + cx + " " + cy + ") rotate(" + (t - T.drop) * 260 + ")");
  el("chip").style.opacity = show && t < T.card + 0.3 ? 1 : 0;
  // The slot lights up on the landing, the others dim; the card rises from it.
  const lit = span(t, T.land, T.land + 0.15);
  for (let i = 0; i < 5; i++) { el("sl" + i).setAttribute("fill", i === LAND && lit > 0 ? "${C.chestnut}" : "#22304A"); el("st" + i).style.opacity = lit > 0 && i !== LAND ? 0.35 : 1; el("st" + i).style.color = i === LAND && lit > 0 ? "${C.cream}" : "${C.mist}"; }
  const cv = span(t, T.card, T.card + 0.5), cg = span(t, T.end - 0.3, T.end);
  el("card").style.opacity = clamp(cv * 2) * (1 - cg); el("card").style.transform = "translateY(" + 380 * (1 - out(cv)) + "px) scale(" + (0.85 + 0.15 * back(cv)) + ")";
  const pv = span(t, T.card + 0.6, T.card + 0.9); el("pay").style.opacity = clamp(pv * 2); el("pay").style.transform = "scale(" + (pv <= 0 ? 0.7 : 0.7 + 0.3 * back(pv)) + ")"; el("pay").style.transformOrigin = "left center";
  el("end").style.opacity = span(t, T.end, T.end + 0.4);
  const showE = (id, a) => { const v = out(span(t, a, a + 0.45)); el(id).style.opacity = v; el(id).style.transform = "translateY(" + 18 * (1 - v) + "px)"; };
  showE("e1", T.end + 0.5); showE("e2", T.end + 1.1);
};
window.cover = () => { window.render(0); el("cov").style.display = "block"; };
</script></body></html>`;

const file = join(OUT, "drop-reel.html");
writeFileSync(file, html);
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await tab.goto(pathToFileURL(file).href);
await tab.evaluate(() => document.fonts.ready);
await tab.waitForTimeout(300);
const frame = tab.locator("#f");
if (process.env.STILLS) {
  for (const t of [1.2, 3.2, 4.3, 5.4, 6.4, 7.8, 9.6, 12.0, 14.5, 17.5]) {
    await tab.evaluate((x) => window.render(x), t);
    await frame.screenshot({ path: join(process.env.STILLS, `dr-${String(t).replace(".", "-")}.jpg`), type: "jpeg", quality: 80 });
  }
  await tab.evaluate(() => window.cover());
  await frame.screenshot({ path: join(process.env.STILLS, `dr-z-cover.jpg`), type: "jpeg", quality: 80 });
  if (process.env.STILLS_ONLY) { await browser.close(); process.exit(0); }
  await tab.goto(pathToFileURL(file).href); await tab.evaluate(() => document.fonts.ready);
}
const mp4 = join(OUT, "drop-reel.mp4");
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
await frame.screenshot({ path: join(OUT, "drop-reel-cover.jpg"), type: "jpeg", quality: 92 });
await browser.close();
console.log(`Built ${mp4} (logo at ${T.end.toFixed(2)} s)`);
