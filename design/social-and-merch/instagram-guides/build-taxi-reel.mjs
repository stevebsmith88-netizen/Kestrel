// "Big yellow taxi" Reel (Steve, 30th November 2026), Canadian classics series, for clinics: a clinic team, the best optician hands in
// their notice and the chair empties; the big yellow taxi pulls in with the kestrel driving and drops off a new hire. Kestrel brings
// people to clinics, never takes them away (Steve: the kestrel is inside the taxi). Timed to Big Yellow Taxi (Joni Mitchell), Steve's
// recording and breakdown: "Don't it always seem to go" 1.05 s, "till it's gone" about 5.3 s, "They paved paradise" 7.0 s, "ooh bop"
// 8.3 s, "ooh bop" 12.8 s; about 170 beats a minute. Words on screen are Kestrel's own. Steve adds the song in Instagram. The kestrel
// call is added at the logo by ../audio/add-kestrel-call.mjs. The bird is the illustration, not the logo.
// Run from the repo root: node design/social-and-merch/instagram-guides/build-taxi-reel.mjs
// 1080 x 1920, 30 frames a second, 16 seconds. Needs ffmpeg. The cover is its own simple design.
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
const C = { navy: "#1B2B4B", chestnut: "#A4502C", deep: "#8C4024", cream: "#F7F1E6", paper: "#FBF8F2", line: "#E3D9C8", buff: "#D8B48A", slate: "#5A6672", mist: "#DCE3E6", taxi: "#E4B04A" };
const FPS = 30;
const SECONDS = 16;
const T = { team: 0.2, glow: 1.05, gone: 5.3, taxi: 7.0, drop: 8.3, fix: 9.6, fix2: 10.6, end: 12.8 };
export const LOGO_AT = T.end;
const ROLES = ["Optometrist", "Optician", "Assistant", "Front desk"];
const TX = (i) => 70 + i * 205, TY = 600, TW = 190, TH = 250;
const ROAD = 1440;
const person = (fill) => `<circle cx="90" cy="78" r="38" fill="${fill}"/><path d="M28 170 Q28 120 90 120 Q152 120 152 170 Z" fill="${fill}"/>`;
const tile = (id, label, extra = "") => `<div class="tile" id="${id}"><svg width="186" height="186" viewBox="0 0 180 170">${person(C.buff)}</svg><p class="lab">${label}</p>${extra}</div>`;
// The taxi, facing left, with the kestrel at the wheel (seen through the front window) in a driver's cap. Its own drawing.
const TAXI = `<g>
  <ellipse cx="0" cy="12" rx="300" ry="16" fill="${C.navy}" opacity=".12"/>
  <path d="M-290 -20 Q-292 -110 -220 -118 L-150 -122 L-95 -215 Q-85 -232 -60 -232 L150 -232 Q178 -232 190 -210 L245 -122 L270 -118 Q296 -110 294 -20 Z" fill="${C.taxi}"/>
  <rect x="-60" y="-275" width="130" height="42" rx="10" fill="${C.cream}" stroke="${C.navy}" stroke-width="4"/>
  <text x="5" y="-245" text-anchor="middle" font-family="Poppins" font-weight="600" font-size="28" fill="${C.navy}">TAXI</text>
  <path d="M-130 -122 L-82 -205 L20 -205 L20 -122 Z" fill="${C.mist}"/>
  <path d="M40 -122 L40 -205 L150 -205 Q165 -205 172 -192 L210 -122 Z" fill="${C.mist}"/>
  <clipPath id="drv"><path d="M-130 -122 L-82 -205 L20 -205 L20 -122 Z"/></clipPath>
  <rect x="-140" y="-215" width="170" height="100" fill="none"/><g clip-path="url(#drv)"><g transform="translate(-44 -40) scale(-0.62 0.62)">${PERCH.replace('id="perch"', 'id="tpb"')}${BEAK(16, -186)}
    <path d="M-28 -214 Q16 -250 58 -212 Z" fill="${C.navy}"/><rect x="-36" y="-216" width="104" height="12" rx="6" fill="${C.navy}"/></g></g>
  ${Array.from({ length: 14 }, (_, i) => `<rect x="${-280 + i * 40}" y="-92" width="20" height="20" fill="${i % 2 ? C.cream : C.chestnut}"/><rect x="${-260 + i * 40}" y="-72" width="20" height="20" fill="${i % 2 ? C.cream : C.chestnut}"/>`).join("")}
  <rect x="25" y="-122" width="6" height="100" fill="${C.deep}" opacity=".35"/>
  <rect x="-300" y="-40" width="40" height="18" rx="6" fill="${C.navy}"/><rect x="262" y="-40" width="40" height="18" rx="6" fill="${C.navy}"/>
  ${[-180, 180].map((x) => `<circle cx="${x}" cy="-14" r="58" fill="${C.navy}"/><circle cx="${x}" cy="-14" r="24" fill="${C.mist}"/>`).join("")}
</g>`;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Big yellow taxi</title><style>
@font-face{font-family:'DM Serif Display';src:url(${font("dm-serif-display/files/dm-serif-display-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:600;src:url(${font("poppins/files/poppins-latin-600-normal.woff2")})}
body{margin:0}p{margin:0}
#f{width:1080px;height:1920px;position:relative;overflow:hidden;background:${C.cream}}
.abs{position:absolute}
.head{left:80px;right:180px;top:290px;font-family:'DM Serif Display';font-size:84px;line-height:1.05;color:${C.navy};opacity:0}
.tile{position:absolute;width:${TW}px;height:${TH}px;background:${C.paper};border:3px solid ${C.line};border-radius:16px;box-sizing:border-box;text-align:center;opacity:0}
.lab{font-family:Poppins;font-weight:600;font-size:26px;color:${C.navy};margin-top:2px}
.note{position:absolute;left:-30px;top:-52px;padding:12px 18px;background:${C.buff};font-family:Poppins;font-weight:600;font-size:30px;color:${C.navy};white-space:nowrap;box-shadow:0 6px 14px rgba(27,43,75,.15);opacity:0}
#end{position:absolute;inset:0;background:${C.cream};opacity:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 80px}
#cov{position:absolute;inset:0;background:${C.cream};display:none}
</style></head><body><div id="f">
<p class="abs head" id="h1">Your clinic team.</p>
<p class="abs head" id="h2">Your best optician <span style="color:${C.deep}">just gave notice.</span></p>
<p class="abs head" id="h3">Need to <span style="color:${C.deep}">fill the chair?</span></p>
<div class="abs head" id="h4" style="font-size:76px">Kestrel Eye Care Jobs: <span style="color:${C.deep}">built only for eye care.</span>
<p id="h4b" style="font-family:Poppins;font-weight:600;font-size:40px;line-height:1.4;color:${C.chestnut};margin-top:26px;opacity:0">Candidates apply for the roles that fit them.</p></div>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><g id="chair" opacity="0"><g transform="translate(${TX(1) + 55} ${TY + 70})">
<rect x="0" y="0" width="80" height="70" rx="10" fill="none" stroke="${C.slate}" stroke-width="6" stroke-dasharray="10 10"/><rect x="-6" y="70" width="92" height="24" rx="8" fill="none" stroke="${C.slate}" stroke-width="6" stroke-dasharray="10 10"/>
<path d="M8 94 v50 M72 94 v50" stroke="${C.slate}" stroke-width="6" stroke-dasharray="10 10"/></g></g></svg>
${ROLES.map((r, i) => `<div style="position:absolute;left:${TX(i)}px;top:${TY}px">${tile("t" + i, r, i === 1 ? `<div class="note" id="nt">Two weeks&apos; notice</div>` : "")}</div>`).join("")}
<div style="position:absolute;left:0;top:0">${tile("nw", "Optician")}</div>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920">
<rect x="0" y="${ROAD + 10}" width="1080" height="12" fill="${C.line}"/>
<g id="taxi"><g transform="scale(1.35)">${TAXI}</g></g></svg>
<div id="end">
<img src="${brand("kestrel-lockup-full.svg")}" alt="" style="width:820px;display:block">
<p id="e1" style="font-family:'DM Serif Display';font-size:56px;line-height:1.15;color:${C.navy};margin-top:80px">The right people,<br>right to your door.</p>
<p id="e2" style="font-family:Poppins;font-weight:600;font-size:40px;line-height:1.45;color:${C.chestnut};margin-top:40px">Free to post during the launch.<br>Pre launch is open: link in bio</p>
</div>
<div id="cov">
<p class="abs" style="left:90px;right:180px;top:320px;font-family:'DM Serif Display';font-size:104px;line-height:1.04;color:${C.navy}">Don&apos;t know what you&apos;ve got <span style="color:${C.deep}">till they&apos;re gone?</span></p>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><rect x="0" y="${ROAD - 40}" width="1080" height="12" fill="${C.line}"/><g transform="translate(470 ${ROAD - 50}) scale(1.35)">${TAXI.replace(/id="drv"/g, 'id="drv2"').replace(/url\(#drv\)/g, "url(#drv2)").replace('id="tpb"', 'id="tpb2"')}</g></svg>
</div>
</div>
<script>
const T = ${JSON.stringify(T)}, N = ${ROLES.length}, TY = ${TY}, ROAD = ${ROAD};
const TX = (i) => 70 + i * 205;
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const out = (x) => 1 - Math.pow(1 - x, 3);
const io = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const back = (x) => { const c = 1.8; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const el = (id) => document.getElementById(id);
window.render = (t) => {
  const fade = (id, a, gone) => { const v = out(span(t, a, a + 0.4)); el(id).style.opacity = v * (1 - span(t, gone - 0.25, gone)); el(id).style.transform = "translateY(" + 20 * (1 - v) + "px)"; };
  fade("h1", 0.1, T.glow + 1.2); fade("h2", T.glow + 1.2, T.taxi); fade("h3", T.taxi, T.fix); fade("h4", T.fix, T.end); fade("h4b", T.fix2, T.end);
  const teamGone = span(t, T.end - 0.3, T.end);
  for (let i = 0; i < N; i++) { const v = span(t, T.team + i * 0.12, T.team + i * 0.12 + 0.3), e = el("t" + i);
    let o = clamp(v * 2), tr = "scale(" + (v <= 0 ? 0.7 : 0.7 + 0.3 * back(v)) + ")";
    if (i === 1) { const g = span(t, T.glow, T.glow + 0.4); e.style.boxShadow = "0 0 0 " + (8 * g) + "px rgba(216,180,138," + (0.9 * g) + ")"; e.style.borderColor = g > 0.5 ? "${C.chestnut}" : "${C.line}";
      const lv = span(t, T.gone, T.gone + 0.9); o *= 1 - lv; tr = "translate(" + (-60 * out(lv)) + "px," + (-300 * io(lv)) + "px) rotate(" + (-12 * lv) + "deg)"; }
    e.style.opacity = o * (1 - teamGone); e.style.transform = tr; }
  const nv = span(t, T.gone - 1.4, T.gone - 1.1); el("nt").style.opacity = clamp(nv * 3); el("nt").style.transform = "rotate(-6deg) scale(" + (nv <= 0 ? 0.5 : 0.5 + 0.5 * back(nv)) + ")";
  el("chair").setAttribute("opacity", span(t, T.gone + 0.4, T.gone + 0.8) * (1 - span(t, T.drop + 0.4, T.drop + 0.7)));
  // The taxi pulls in from the right with the kestrel at the wheel, stops on "ooh bop", and the new optician hops out into the chair.
  const tin = io(span(t, T.taxi, T.drop)), bounce = t > T.drop ? 6 * Math.sin((t - T.drop) * 30) * (1 - span(t, T.drop, T.drop + 0.4)) : 0;
  const tout = io(span(t, T.end - 1.2, T.end));
  const taxiX = 1550 - (1550 - 500) * tin - 1450 * tout;
  el("taxi").setAttribute("transform", "translate(" + taxiX + " " + (ROAD + bounce) + ")");
  const hp = span(t, T.drop + 0.15, T.drop + 0.85), sx = 500 + 90, sy = ROAD - 380, ex = TX(1), ey = TY;
  const nx = sx + (ex - sx) * io(hp), ny = sy + (ey - sy) * io(hp) - 260 * Math.sin(Math.PI * hp);
  el("nw").style.opacity = (t >= T.drop + 0.15 ? 1 : 0) * (1 - teamGone);
  el("nw").style.transform = "translate(" + nx + "px," + ny + "px) scale(" + (0.6 + 0.4 * hp) + ")";
  el("nw").style.transformOrigin = "0 0";
  el("nw").style.borderColor = "${C.chestnut}";
  el("end").style.opacity = span(t, T.end, T.end + 0.35);
  const show = (id, a) => { const v = out(span(t, a, a + 0.4)); el(id).style.opacity = v; el(id).style.transform = "translateY(" + 18 * (1 - v) + "px)"; };
  show("e1", T.end + 0.5); show("e2", T.end + 1.0);
};
window.cover = () => { window.render(0); el("cov").style.display = "block"; };
</script></body></html>`;

const file = join(OUT, "taxi-reel.html");
writeFileSync(file, html);
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await tab.goto(pathToFileURL(file).href);
await tab.evaluate(() => document.fonts.ready);
await tab.waitForTimeout(300);
const frame = tab.locator("#f");
if (process.env.STILLS) {
  for (const t of [0.9, 2.5, 4.5, 6.4, 7.8, 8.7, 9.3, 11.0, 12.4, 14.5]) {
    await tab.evaluate((x) => window.render(x), t);
    await frame.screenshot({ path: join(process.env.STILLS, `tx-${String(t).replace(".", "-")}.jpg`), type: "jpeg", quality: 80 });
  }
  await tab.evaluate(() => window.cover());
  await frame.screenshot({ path: join(process.env.STILLS, `tx-z-cover.jpg`), type: "jpeg", quality: 80 });
  if (process.env.STILLS_ONLY) { await browser.close(); process.exit(0); }
  await tab.goto(pathToFileURL(file).href); await tab.evaluate(() => document.fonts.ready);
}
const mp4 = join(OUT, "taxi-reel.mp4");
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
await frame.screenshot({ path: join(OUT, "taxi-reel-cover.jpg"), type: "jpeg", quality: 92 });
await browser.close();
console.log(`Built ${mp4} (logo at ${T.end} s)`);
