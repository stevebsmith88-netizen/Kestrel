// "Job hunt claw machine" Reel (Steve, 6th December 2026), game Reels 6 of 8, for candidates. Vague ads slip from the claw ("No number
// to hold on to"); the Kestrel card with its pay is held, drops down the chute, and the kestrel flies off with it. The prize card is an
// example: Practice manager, Newfoundland and Labrador, $40.00 an hour, Job Bank's median for the role there (lib/pay-benchmark-data.ts).
// Song: Hold On (Justin Bieber, Canadian), Steve's recording: 143.6 beats a minute, B(n) = 0.19 + n x 0.418 s, with a full stop from
// B(33) to B(35) (14.0 to 14.8 s): the claw freezes at the top in the silence and lets go on the drop. Side margins follow the tall
// phone crop rule (120 left, 180 right). The kestrel call is added at the logo by ../audio/add-kestrel-call.mjs.
// Run from the repo root: node design/social-and-merch/instagram-guides/build-claw-reel.mjs
// 1080 x 1920, 30 frames a second, 24.5 seconds. Needs ffmpeg. The cover is its own simple design.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"); // the copy already installed on the machine
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { FLY, PERCH } from "./kestrel-bird-side.mjs";

const ROOT = resolve(".");
const OUT = join(ROOT, "design/social-and-merch/instagram-guides");
const font = (f) => pathToFileURL(join(ROOT, "node_modules/@fontsource", f)).href;
const brand = (f) => pathToFileURL(join(ROOT, "public/brand", f)).href;
const C = { navy: "#1B2B4B", dark: "#121D33", chestnut: "#A4502C", deep: "#8C4024", cream: "#F7F1E6", paper: "#FBF8F2", line: "#E3D9C8", buff: "#D8B48A", slate: "#5A6672", mist: "#DCE3E6", soft: "#2B3F5F" };
const FPS = 30;
const SECONDS = 24.5;
const BEAT = 0.418, B = (n) => 0.19 + n * BEAT;
// The cabinet: glass from y 470 to 1170, the rail at 495, the chute on the right, the control panel below.
const GX = 140, GW = 720, GY = 510, GH = 700, PY = GY + GH + 10, HOME = 300, TOP = 640, CHUTE = 795, HOLD = 74;
// Cards in the pile (centre x, y, tilt), drawn in this order. A and B are the 2 that slip; K is the Kestrel card.
const CARDS = {
  C: { x: 400, y: 1140, r: 3, title: "Optometrist", body: "&quot;Negotiable&quot;" },
  D: { x: 600, y: 1148, r: -5, title: "Front desk", body: "&quot;Family feel&quot;" },
  A: { x: 290, y: 1060, r: -7, title: "Optician", body: "&quot;Competitive pay!&quot;" },
  B: { x: 470, y: 1078, r: 6, title: "Rockstar wanted", body: "&quot;DOE&quot;" },
  K: { x: 640, y: 1005, r: -4, title: "Kestrel job", body: "Pay shown", kestrel: true },
};
// Each grab: a = start moving, b = over the card, c = at the bottom (grip), d = back at the top, then a slip at s and home by h,
// or, for the win, across to the chute by e and let go at f.
const GRABS = [
  { card: "A", a: B(2), b: B(4), c: B(6), d: B(8), s: B(9), h: B(11) },
  { card: "B", a: B(11), b: B(13), c: B(15), d: B(17), s: B(18), h: B(20) },
  { card: "K", a: B(25), b: B(27), c: B(29), d: B(33), e: B(34.6), f: B(35), win: true },
];
const T = { title: 0.1, slip1: B(9), slip2: B(18), turn: B(23), glow: B(22), prize: B(35.8), line: B(37), take: B(41), grab: B(43), away: B(46), end: B(49) };
export const LOGO_AT = T.end;
const card = (id, k) => `<g id="${id}"><g transform="rotate(${k.r})">
  <rect x="-110" y="-62" width="220" height="124" rx="12" fill="${C.paper}" stroke="${k.kestrel ? C.chestnut : C.line}" stroke-width="${k.kestrel ? 6 : 3}"/>
  <text x="0" y="-12" text-anchor="middle" font-family="Poppins" font-weight="600" font-size="25" fill="${C.navy}">${k.title}</text>
  <text x="0" y="28" text-anchor="middle" font-family="Poppins" font-size="22" fill="${k.kestrel ? C.chestnut : C.slate}">${k.body}</text></g></g>`;
const LIGHTS = Array.from({ length: 16 }, (_, i) => `<circle id="lt${i}" cx="${GX + 30 + i * ((GW - 60) / 15)}" cy="${GY - 26}" r="9" fill="${C.buff}" opacity=".35"/>`).join("");

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Job hunt claw machine</title><style>
@font-face{font-family:'DM Serif Display';src:url(${font("dm-serif-display/files/dm-serif-display-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:400;src:url(${font("poppins/files/poppins-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:600;src:url(${font("poppins/files/poppins-latin-600-normal.woff2")})}
body{margin:0}p{margin:0}
#f{width:1080px;height:1920px;position:relative;overflow:hidden;background:${C.dark}}
.abs{position:absolute}
.head{left:120px;right:180px;top:270px;font-family:'DM Serif Display';font-size:66px;line-height:1.06;color:${C.cream};opacity:0}
#end{position:absolute;inset:0;background:${C.cream};opacity:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 80px}
#cov{position:absolute;inset:0;background:${C.dark};display:none}
</style></head><body><div id="f">
<p class="abs head" id="h1">The job hunt <span style="color:${C.buff}">claw machine.</span></p>
<p class="abs head" id="h2">Slipped. <span style="color:${C.buff}">No number to hold on to.</span></p>
<p class="abs head" id="h3">Slipped <span style="color:${C.buff}">again.</span></p>
<p class="abs head" id="h4">Now try a <span style="color:${C.buff}">Kestrel job.</span></p>
<p class="abs head" id="h5">Pay you can <span style="color:${C.buff}">hold on to.</span></p>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920">
  <rect x="${GX - 20}" y="${GY - 50}" width="${GW + 40}" height="${GH + 300}" rx="30" fill="${C.navy}" stroke="${C.chestnut}" stroke-width="12"/>
  ${LIGHTS}
  <rect x="${GX}" y="${GY}" width="${GW}" height="${GH}" rx="12" fill="${C.soft}"/>
  <rect x="${GX}" y="${GY + 12}" width="${GW}" height="14" fill="${C.slate}"/>
  <rect x="${CHUTE - 40}" y="${GY + 400}" width="80" height="${GH - 400}" fill="${C.dark}"/>
  <rect x="${CHUTE - 46}" y="${GY + 392}" width="92" height="12" rx="4" fill="${C.buff}"/>
  ${Object.entries(CARDS).map(([k, v]) => card("card" + k, v)).join("")}
  <rect id="glow" x="${CARDS.K.x - 124}" y="${CARDS.K.y - 76}" width="248" height="152" rx="18" fill="none" stroke="${C.buff}" stroke-width="6" opacity="0"/>
  <line id="cable" x1="${HOME}" y1="${GY + 20}" x2="${HOME}" y2="${TOP - 30}" stroke="${C.mist}" stroke-width="6"/>
  <g id="claw"><rect x="-34" y="-36" width="68" height="40" rx="10" fill="${C.chestnut}"/><circle cx="0" cy="8" r="12" fill="${C.deep}"/>
    <g id="pl"><path d="M-4 8 C -40 20, -56 60, -40 96 L -28 92 C -40 64, -30 34, 0 20 Z" fill="${C.mist}"/></g>
    <g id="pr"><path d="M4 8 C 40 20, 56 60, 40 96 L 28 92 C 40 64, 30 34, 0 20 Z" fill="${C.mist}"/></g></g>
  <path d="M${GX} ${GY} h${GW} v${GH} h-${GW} Z" fill="none" stroke="${C.cream}" stroke-width="3" opacity=".25"/>
  <path d="M${GX + 40} ${GY + 60} l80 -40 M${GX + 40} ${GY + 120} l160 -80" stroke="${C.cream}" stroke-width="8" opacity=".08" stroke-linecap="round"/>
  <rect x="${GX}" y="${PY}" width="${GW}" height="230" rx="16" fill="${C.dark}"/>
  <rect x="${GX + 220}" y="${PY + 70}" width="300" height="90" rx="12" fill="#0B1222" stroke="${C.soft}" stroke-width="4"/>
  <text id="disp" x="${GX + 370}" y="${PY + 131}" text-anchor="middle" font-family="Poppins" font-weight="600" font-size="40" letter-spacing="6" fill="${C.buff}">PLAY</text>
  <rect x="${CHUTE - 56}" y="${PY + 60}" width="112" height="110" rx="12" fill="#0B1222" stroke="${C.buff}" stroke-width="4"/>
  <text x="${CHUTE}" y="${PY + 200}" text-anchor="middle" font-family="Poppins" font-weight="600" font-size="18" letter-spacing="3" fill="${C.buff}">PRIZE</text>
  <ellipse cx="${HOME - 60}" cy="${PY + 190}" rx="54" ry="16" fill="${C.soft}"/>
  <g id="stick"><rect x="${HOME - 68}" y="${PY + 80}" width="16" height="110" rx="8" fill="${C.slate}"/><circle cx="${HOME - 60}" cy="${PY + 70}" r="30" fill="${C.chestnut}"/></g>
  <rect id="dim" x="0" y="0" width="1080" height="1920" fill="${C.dark}" opacity="0"/>
  <g id="prize" opacity="0"><rect x="-300" y="-180" width="600" height="360" rx="24" fill="${C.paper}" stroke="${C.chestnut}" stroke-width="8"/>
    <text x="0" y="-112" text-anchor="middle" font-family="Poppins" font-weight="600" font-size="24" letter-spacing="5" fill="${C.chestnut}">EXAMPLE</text>
    <text x="0" y="-54" text-anchor="middle" font-family="DM Serif Display" font-size="52" fill="${C.navy}">Practice manager</text>
    <text x="0" y="-4" text-anchor="middle" font-family="Poppins" font-size="30" fill="${C.slate}">Newfoundland and Labrador</text>
    <text x="0" y="82" text-anchor="middle" font-family="DM Serif Display" font-size="76" fill="${C.chestnut}">$40.00 an hour</text>
    <text x="0" y="134" text-anchor="middle" font-family="Poppins" font-size="22" fill="${C.slate}">Job Bank median for the role</text></g>
  <g id="perchat">${PERCH}</g>
  <g id="bird" opacity="0">${FLY}</g>
</svg>
<div id="end">
<img src="${brand("kestrel-lockup-full.svg")}" alt="" style="width:820px;display:block">
<p id="e1" style="font-family:'DM Serif Display';font-size:60px;color:${C.navy};margin-top:80px">Every job shows its pay.</p>
<p id="e2" style="font-family:Poppins;font-weight:600;font-size:40px;line-height:1.45;color:${C.chestnut};margin-top:40px">Pre launch is open: link in bio</p>
</div>
<div id="cov">
<p class="abs" style="left:120px;right:120px;top:300px;text-align:center;font-family:'DM Serif Display';font-size:96px;line-height:1.04;color:${C.cream}">Can you grab<br><span style="color:${C.buff}">the pay?</span></p>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920">
  <line x1="540" y1="600" x2="540" y2="840" stroke="${C.mist}" stroke-width="8"/>
  <g transform="translate(540 880) scale(1.8)"><rect x="-34" y="-36" width="68" height="40" rx="10" fill="${C.chestnut}"/><circle cx="0" cy="8" r="12" fill="${C.deep}"/>
    <path d="M-4 8 C -40 20, -56 60, -40 96 L -28 92 C -40 64, -30 34, 0 20 Z" fill="${C.mist}" transform="rotate(8 0 8)"/>
    <path d="M4 8 C 40 20, 56 60, 40 96 L 28 92 C 40 64, 30 34, 0 20 Z" fill="${C.mist}" transform="rotate(-8 0 8)"/></g>
  <g transform="translate(540 1110)"><rect x="-190" y="-110" width="380" height="220" rx="20" fill="${C.paper}" stroke="${C.chestnut}" stroke-width="8"/>
    <text x="0" y="52" text-anchor="middle" font-family="DM Serif Display" font-size="170" fill="${C.chestnut}">$</text></g></svg>
</div>
</div>
<script>
const T = ${JSON.stringify(T)}, GRABS = ${JSON.stringify(GRABS)}, CARDS = ${JSON.stringify(Object.fromEntries(Object.entries(CARDS).map(([k, v]) => [k, { x: v.x, y: v.y }])))};
const HOME = ${HOME}, TOP = ${TOP}, CHUTE = ${CHUTE}, HOLD = ${HOLD}, BEAT = ${BEAT}, GY = ${GY}, PY = ${PY};
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const out = (x) => 1 - Math.pow(1 - x, 3);
const io = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const back = (x) => { const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const lerp = (a, b, k) => a + (b - a) * k;
const el = (id) => document.getElementById(id);
// Where the claw is, how open it is, and which card it carries, at time t.
const claw = (t) => {
  let x = HOME, y = TOP, open = 1, carry = null, g = null;
  GRABS.forEach((G) => { if (t >= G.a) g = G; });
  if (!g) return { x, y, open, carry };
  const tx = CARDS[g.card].x, by = CARDS[g.card].y - HOLD;
  x = lerp(HOME, tx, io(span(t, g.a, g.b)));
  y = lerp(TOP, by, io(span(t, g.b, g.c))) ;
  open = 1 - span(t, g.c - 0.1, g.c + 0.15);
  if (t >= g.c) { y = lerp(by, TOP, io(span(t, g.c + 0.15, g.d))); carry = g.card; }
  if (!g.win && t >= g.s) { open = span(t, g.s, g.s + 0.12); carry = null; x = lerp(tx, HOME, io(span(t, g.s + 0.25, g.h))); }
  if (g.win && t >= g.d) { x = lerp(tx, CHUTE, io(span(t, g.d, g.e))); if (t >= g.f) { open = span(t, g.f, g.f + 0.1); carry = null; } }
  return { x, y, open, carry, g };
};
window.render = (t) => {
  const fade = (id, a, gone) => { const v = out(span(t, a, a + 0.3)); el(id).style.opacity = v * (1 - span(t, gone - 0.2, gone)); el(id).style.transform = "translateY(" + 16 * (1 - v) + "px)"; };
  fade("h1", T.title, T.slip1); fade("h2", T.slip1, T.slip2); fade("h3", T.slip2, T.turn); fade("h4", T.turn, T.line); fade("h5", T.line, T.end);
  const c = claw(t);
  // The claw shakes a little in the silence while it holds the Kestrel card, then the cable runs to it.
  const hush = t >= GRABS[2].d && t < GRABS[2].f ? 1 : 0;
  el("claw").setAttribute("transform", "translate(" + c.x + " " + c.y + ")");
  el("cable").setAttribute("x1", c.x); el("cable").setAttribute("x2", c.x); el("cable").setAttribute("y2", c.y - 30);
  const a = 22 * c.open - 4; el("pl").setAttribute("transform", "rotate(" + a + " 0 8)"); el("pr").setAttribute("transform", "rotate(" + -a + " 0 8)");
  // Cards: in the pile, in the claw, falling back after a slip, or (the Kestrel card) down the chute.
  Object.entries(CARDS).forEach(([k, p]) => {
    let x = p.x, y = p.y, s = 1, op = 1;
    const G = GRABS.find((g) => g.card === k);
    if (G && t >= G.c) {
      if (c.carry === k) { x = c.x; y = c.y + HOLD; }
      else if (!G.win && t >= G.s) { const top = TOP + HOLD, cx = G.card === k ? CARDS[k].x : x, f = span(t, G.s, G.s + 0.45); x = cx; y = lerp(top, p.y, f * f); if (f >= 1) { y = p.y - 14 * Math.sin(Math.PI * span(t, G.s + 0.45, G.s + 0.7)); } }
      else if (G.win && t >= G.f) { const f = span(t, G.f, G.f + 0.4); x = CHUTE; y = lerp(TOP + HOLD, PY + 110, f * f); s = lerp(1, 0.42, f); op = f < 1 ? 1 : 0; }
    }
    el("card" + k).setAttribute("transform", "translate(" + x + " " + y + ") scale(" + s + ")"); el("card" + k).style.opacity = op;
  });
  el("glow").setAttribute("opacity", t >= T.glow && t < GRABS[2].c ? 0.5 + 0.5 * Math.sin(t * 9) : 0);
  // The display under the glass, and the lights: a slow chase, dark in the silence, fast and chestnut on the win.
  const won = t >= GRABS[2].f;
  el("disp").textContent = won ? "WINNER" : (t >= GRABS[0].s && t < GRABS[2].a) ? "TRY AGAIN" : "PLAY";
  el("disp").setAttribute("fill", won ? "${C.paper}" : "${C.buff}");
  for (let i = 0; i < 16; i++) { const on = (Math.floor(t / (won ? BEAT / 2 : BEAT)) + i) % 3 === 0; el("lt" + i).setAttribute("opacity", hush ? 0.15 : on ? 1 : 0.3); el("lt" + i).setAttribute("fill", won ? "${C.chestnut}" : "${C.buff}"); }
  // The joystick leans the way the claw is moving.
  const v = claw(t).x - claw(t - 0.05).x;
  el("stick").setAttribute("transform", "rotate(" + Math.max(-18, Math.min(18, v * 1.6)) + " " + (HOME - 60) + " " + (PY + 190) + ")");
  // The prize: out of the door, up to the middle, then carried off by the kestrel.
  const pz = el("prize"); let px = CHUTE, py = PY + 115, ps = 0.2, pop = 0;
  if (t >= T.prize) { const k = span(t, T.prize, T.prize + 0.5); px = lerp(CHUTE, 520, out(k)); py = lerp(PY + 115, 820, out(k)); ps = lerp(0.2, 1, back(k)); pop = 1; }
  el("dim").setAttribute("opacity", 0.55 * span(t, T.prize, T.prize + 0.4) * (1 - span(t, T.away - 0.5, T.away)));
  // The kestrel: perched on the joystick, nodding at the slips; takes off, picks up the prize, flies away with it.
  const sx = HOME - 60, sy = PY + 44;
  let shake = 0; GRABS.forEach((g) => { if (!g.win && t > g.s + 0.3 && t < g.s + 0.9) shake = 7 * Math.sin((t - g.s) * 32); });
  const lean = v * 0.8;
  el("perchat").setAttribute("transform", "translate(" + sx + " " + sy + ") scale(0.62) rotate(" + (shake + Math.max(-8, Math.min(8, lean))) + " 0 -100)");
  el("perchat").style.opacity = t < T.take ? 1 : 0;
  const flap = Math.sin(t * 2 * Math.PI * 4), kk = 0.1 + 0.9 * flap;
  const wing = (dx, dy, m) => "translate(" + (10 + dx) + " " + (-18 + dy) + ") scale(" + 1.5 * m + " " + 1.5 * kk * m + ") rotate(28) translate(-10 18)";
  el("nearwing").setAttribute("transform", wing(0, 0, 1)); el("farwing").setAttribute("transform", wing(16, -6, 0.9));
  let bx = sx, by = sy - 120, bs = 0.62;
  if (t >= T.take) {
    const k1 = io(span(t, T.take, T.grab)), k2 = io(span(t, T.grab, T.away));
    bx = t < T.grab ? lerp(sx, 520, k1) : lerp(520, 1350, k2); by = t < T.grab ? lerp(sy - 120, 580, k1) - 120 * Math.sin(Math.PI * k1) : lerp(580, 260, k2); bs = lerp(0.62, 0.9, k1);
  }
  el("bird").setAttribute("opacity", t >= T.take && t < T.end ? 1 : 0);
  el("bird").setAttribute("transform", "translate(" + bx + " " + by + ") scale(" + bs + ") rotate(" + (t >= T.grab ? -12 : 0) + ")");
  if (t >= T.grab) { const k = span(t, T.grab, T.grab + 0.4); px = bx; py = by + lerp(240, 150, k); ps = lerp(1, 0.45, out(k)); }
  pz.setAttribute("transform", "translate(" + px + " " + py + ") scale(" + ps + ")"); pz.setAttribute("opacity", pop && t < T.end ? 1 : 0);
  el("end").style.opacity = span(t, T.end, T.end + 0.4);
  const show = (id, a) => { const v = out(span(t, a, a + 0.45)); el(id).style.opacity = v; el(id).style.transform = "translateY(" + 18 * (1 - v) + "px)"; };
  show("e1", T.end + 0.5); show("e2", T.end + 1.1);
};
window.cover = () => { window.render(0); el("cov").style.display = "block"; };
</script></body></html>`;

const file = join(OUT, "claw-reel.html");
writeFileSync(file, html);
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await tab.goto(pathToFileURL(file).href);
await tab.evaluate(() => document.fonts.ready);
await tab.waitForTimeout(300);
const frame = tab.locator("#f");
if (process.env.STILLS) {
  for (const t of [1.0, 2.7, 3.6, 4.2, 6.5, 8.2, 10.5, 13.0, 14.4, 15.4, 16.4, 18.5, 19.4, 22.5]) {
    await tab.evaluate((x) => window.render(x), t);
    await frame.screenshot({ path: join(process.env.STILLS, `cl-${String(t).replace(".", "-")}.jpg`), type: "jpeg", quality: 80 });
  }
  await tab.evaluate(() => window.cover());
  await frame.screenshot({ path: join(process.env.STILLS, `cl-z-cover.jpg`), type: "jpeg", quality: 80 });
  if (process.env.STILLS_ONLY) { await browser.close(); process.exit(0); }
  await tab.goto(pathToFileURL(file).href); await tab.evaluate(() => document.fonts.ready);
}
const mp4 = join(OUT, "claw-reel.mp4");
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
await frame.screenshot({ path: join(OUT, "claw-reel-cover.jpg"), type: "jpeg", quality: 92 });
await browser.close();
console.log(`Built ${mp4} (logo at ${T.end.toFixed(2)} s)`);
