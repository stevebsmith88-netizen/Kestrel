// "Job ad whack-a-mole" Reel (Steve, 6th December 2026), game Reels 7 of 8, for clinics. The kestrel hovers over the board (kestrels
// hunt voles by hovering, then dropping) and dives on job ad clichés as they pop up; then a sign with the pay rises and the kestrel holds
// off. The good ad is an example (Patient care coordinator, $21 to $24 an hour, near Job Bank's Ontario median of $21.03 for the role).
// Song: Bad Day (Daniel Powter, Canadian), Steve's recording of the first chorus: about 140 beats a minute, the strong pulse at
// P(n) = 0.07 + n x 0.859 s. 6 whacks up to "taking one down" (about 3 s), the good ad on "turn it around" (about 6.5 s), and a
// sneaky "Competitive pay" whacked on "you're coming back down" (about 19 s), from Steve's transcript. Side margins follow the
// tall phone crop rule (120 left, 180 right). The kestrel call is added at the logo by ../audio/add-kestrel-call.mjs.
// Run from the repo root: node design/social-and-merch/instagram-guides/build-whack-reel.mjs
// 1080 x 1920, 30 frames a second, 25.5 seconds. Needs ffmpeg. The cover is its own simple design.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"); // the copy already installed on the machine
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { FLY } from "./kestrel-bird-side.mjs";

const ROOT = resolve(".");
const OUT = join(ROOT, "design/social-and-merch/instagram-guides");
const font = (f) => pathToFileURL(join(ROOT, "node_modules/@fontsource", f)).href;
const brand = (f) => pathToFileURL(join(ROOT, "public/brand", f)).href;
const C = { navy: "#1B2B4B", dark: "#121D33", chestnut: "#A4502C", deep: "#8C4024", cream: "#F7F1E6", paper: "#FBF8F2", line: "#E3D9C8", buff: "#D8B48A", slate: "#5A6672", mist: "#DCE3E6", soft: "#2B3F5F" };
const FPS = 30;
const SECONDS = 25.5;
const PULSE = 0.859, P = (n) => 0.07 + n * PULSE;
// The board: 3 columns, 2 rows of holes. A sign rises from a hole, the kestrel dives on it.
const COLS = [255, 515, 775], ROWS = [1080, 1330], BX = 120, BW = 780, BY = 840, BH = 600;
// Each cliché: its hole (column, row), when it pops up and when the kestrel strikes it.
const HITS = [
  ["Rockstar wanted", 0, 0, P(1), P(2)],
  ["Fast paced environment", 2, 1, P(2), P(3)],
  ["Wear many hats", 1, 0, P(2.5), P(3.5)],
  ["DOE", 0, 1, P(3.5), P(4.5)],
  ["We're like a family", 2, 0, P(4), P(5)],
  ["Self starter", 1, 1, P(4.5), P(5.5)],
  ["Competitive pay", 2, 0, 18.3, 19.3, true],
].map(([text, c, r, up, hit, sneaky]) => ({ text, x: COLS[c], y: ROWS[r], up, hit, sneaky: !!sneaky }));
const T = { title: 0.1, bad: P(4), good: P(6.6), held: P(7.5), line: P(13), sink: 16.9, end: 21.0 };
export const LOGO_AT = T.end;
const sign = (i, h) => `<g clip-path="url(#hole${i})"><g id="s${i}"><rect x="-5" y="0" width="10" height="160" fill="${C.buff}"/>
  <rect x="-118" y="-112" width="236" height="112" rx="14" fill="${C.paper}" stroke="${C.line}" stroke-width="3"/>
  <foreignObject x="-110" y="-108" width="220" height="104"><div xmlns="http://www.w3.org/1999/xhtml" style="height:104px;display:flex;align-items:center;justify-content:center;text-align:center;font-family:Poppins;font-weight:600;font-size:26px;line-height:1.15;color:${C.navy}">&quot;${h.text.replace("'", "&apos;")}&quot;</div></foreignObject></g></g>`;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Job ad whack-a-mole</title><style>
@font-face{font-family:'DM Serif Display';src:url(${font("dm-serif-display/files/dm-serif-display-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:400;src:url(${font("poppins/files/poppins-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:600;src:url(${font("poppins/files/poppins-latin-600-normal.woff2")})}
body{margin:0}p{margin:0}
#f{width:1080px;height:1920px;position:relative;overflow:hidden;background:${C.dark}}
.abs{position:absolute}
.head{left:120px;right:180px;top:280px;font-family:'DM Serif Display';font-size:68px;line-height:1.06;color:${C.cream};opacity:0}
#end{position:absolute;inset:0;background:${C.cream};opacity:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 80px}
#cov{position:absolute;inset:0;background:${C.dark};display:none}
</style></head><body><div id="f">
<p class="abs head" id="h1">Job ad <span style="color:${C.buff}">whack-a-mole.</span></p>
<p class="abs head" id="h2">Had a bad day<br><span style="color:${C.buff}">reading job ads?</span></p>
<p class="abs head" id="h3">Now that&apos;s <span style="color:${C.buff}">a job ad.</span></p>
<p class="abs head" id="h4">Say the pay. <span style="color:${C.buff}">Skip the clichés.</span></p>
<p class="abs" id="sub" style="left:120px;right:180px;top:450px;font-family:Poppins;font-size:30px;line-height:1.35;color:${C.mist};opacity:0">Kestrel Eye Care Jobs asks every post for its pay range.</p>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920">
  <defs>${HITS.map((h, i) => `<clipPath id="hole${i}"><rect x="${h.x - 140}" y="${h.y - 400}" width="280" height="400"/></clipPath>`).join("")}
  <clipPath id="holeG"><rect x="0" y="0" width="1080" height="${ROWS[1]}"/></clipPath></defs>
  <rect x="${BX}" y="${BY}" width="${BW}" height="${BH}" rx="30" fill="${C.navy}" stroke="${C.chestnut}" stroke-width="12"/>
  <rect x="${BX + 190}" y="${BY + 28}" width="${BW - 380}" height="96" rx="14" fill="#0B1222" stroke="${C.soft}" stroke-width="4"/>
  <text id="lbl" x="${BX + BW / 2}" y="${BY + 62}" text-anchor="middle" font-family="Poppins" font-weight="600" font-size="20" letter-spacing="4" fill="${C.mist}">CLICHÉS WHACKED</text>
  <text id="score" x="${BX + BW / 2}" y="${BY + 108}" text-anchor="middle" font-family="Poppins" font-weight="600" font-size="40" letter-spacing="4" fill="${C.buff}">0</text>
  ${COLS.map((x) => ROWS.map((y) => `<ellipse cx="${x}" cy="${y}" rx="112" ry="30" fill="#0B1222"/>`).join("")).join("")}
  ${HITS.map((h, i) => sign(i, h)).join("")}
  ${COLS.map((x) => ROWS.map((y) => `<path d="M${x - 112} ${y} A112 30 0 0 0 ${x + 112} ${y}" fill="none" stroke="${C.soft}" stroke-width="8"/>`).join("")).join("")}
  <g id="good" clip-path="url(#holeG)"><g id="gs"><rect x="-6" y="0" width="12" height="300" fill="${C.buff}"/>
    <rect x="-320" y="-330" width="640" height="330" rx="22" fill="${C.paper}" stroke="${C.chestnut}" stroke-width="8"/>
    <text x="0" y="-270" text-anchor="middle" font-family="Poppins" font-weight="600" font-size="24" letter-spacing="5" fill="${C.chestnut}">EXAMPLE</text>
    <text x="0" y="-208" text-anchor="middle" font-family="DM Serif Display" font-size="50" fill="${C.navy}">Patient care coordinator</text>
    <text x="0" y="-118" text-anchor="middle" font-family="DM Serif Display" font-size="74" fill="${C.chestnut}">$21 to $24 an hour</text>
    <text x="0" y="-56" text-anchor="middle" font-family="Poppins" font-size="30" fill="${C.slate}">4 days a week, no evenings</text></g></g>
  <g id="stars" opacity="0">${[0, 1, 2, 3, 4, 5].map((k) => `<path d="M${Math.cos(k * 1.05) * 90} ${Math.sin(k * 1.05) * 40 - 60} l${Math.cos(k * 1.05) * 40} ${Math.sin(k * 1.05) * 24}" stroke="${C.buff}" stroke-width="7" stroke-linecap="round"/>`).join("")}</g>
  <g id="bird">${FLY}</g>
</svg>
<div id="end">
<img src="${brand("kestrel-lockup-full.svg")}" alt="" style="width:820px;display:block">
<p id="e1" style="font-family:'DM Serif Display';font-size:60px;color:${C.navy};margin-top:80px">Say the pay.</p>
<p id="e2" style="font-family:Poppins;font-weight:600;font-size:40px;line-height:1.45;color:${C.chestnut};margin-top:40px">Clinics: pre launch is open,<br>link in bio</p>
</div>
<div id="cov">
<p class="abs" style="left:120px;right:120px;top:300px;text-align:center;font-family:'DM Serif Display';font-size:100px;line-height:1.04;color:${C.cream}">Job ad<br><span style="color:${C.buff}">whack-a-mole.</span></p>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920">
  <g transform="translate(540 1130)"><rect x="-8" y="0" width="16" height="200" fill="${C.buff}"/>
    <rect x="-220" y="-170" width="440" height="170" rx="20" fill="${C.paper}" stroke="${C.line}" stroke-width="4"/>
    <text x="0" y="-70" text-anchor="middle" font-family="Poppins" font-weight="600" font-size="44" fill="${C.navy}">&quot;Rockstar wanted&quot;</text></g>
  <ellipse cx="540" cy="1330" rx="260" ry="50" fill="#0B1222"/>
  <g id="cbird" transform="translate(470 790) rotate(55) scale(1.2)">${FLY.replace(/id="[^"]+"/g, "")}</g></svg>
</div>
</div>
<script>
const T = ${JSON.stringify(T)}, HITS = ${JSON.stringify(HITS)}, PULSE = ${PULSE};
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const out = (x) => 1 - Math.pow(1 - x, 3);
const io = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const back = (x) => { const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const lerp = (a, b, k) => a + (b - a) * k;
const el = (id) => document.getElementById(id);
const DIVE = 0.16; // seconds from the top of the dive to the strike
window.render = (t) => {
  const fade = (id, a, gone) => { const v = out(span(t, a, a + 0.3)); el(id).style.opacity = v * (1 - span(t, gone - 0.2, gone)); el(id).style.transform = "translateY(" + 16 * (1 - v) + "px)"; };
  fade("h1", T.title, T.bad); fade("h2", T.bad, T.held); fade("h3", T.held, T.line); fade("h4", T.line, T.end);
  el("sub").style.opacity = span(t, T.line + 0.5, T.line + 0.9) * (1 - span(t, T.end - 0.2, T.end));
  // Signs: rise (with a little overshoot), wait, get squashed on the strike and sink.
  HITS.forEach((h, i) => {
    let y = 160, sy = 1;
    if (t >= h.up) y = 160 * (1 - back(span(t, h.up, h.up + 0.3)));
    if (t >= h.hit) { const k = span(t, h.hit, h.hit + 0.25); sy = 1 - 0.4 * Math.sin(Math.PI * Math.min(1, k * 2)) * (k < 0.5 ? 1 : 0); y = 170 * span(t, h.hit + 0.05, h.hit + 0.3); }
    el("s" + i).setAttribute("transform", "translate(" + h.x + " " + (h.y + y) + ") scale(1 " + sy + ")");
  });
  const done = HITS.filter((h) => t >= h.hit).length;
  const good = t >= T.held && t < HITS[6].hit;
  el("score").textContent = good ? "PAY SHOWN ✓" : String(done);
  el("lbl").setAttribute("opacity", good ? 0 : 1);
  el("score").setAttribute("y", good ? ${BY + 90} : ${BY + 108});
  el("score").setAttribute("fill", good ? "${C.paper}" : "${C.buff}");
  // The good sign rises from the middle of the board, glowing; the clichés' signs stay down.
  const g = span(t, T.good, T.good + 0.7);
  const gd = span(t, T.sink, T.sink + 0.6);
  el("gs").setAttribute("transform", "translate(515 " + (${ROWS[1]} + 360 * (1 - out(g)) + 360 * gd * gd) + ")");
  // The kestrel: hovers above the next sign, then dives on the strike and bounces back up.
  const flap = Math.sin(t * 2 * Math.PI * 6), kk = 0.1 + 0.9 * flap;
  const wing = (dx, dy, m) => "translate(" + (10 + dx) + " " + (-18 + dy) + ") scale(" + 1.5 * m + " " + 1.5 * kk * m + ") rotate(28) translate(-10 18)";
  el("nearwing").setAttribute("transform", wing(0, 0, 1)); el("farwing").setAttribute("transform", wing(16, -6, 0.9));
  let bx, by, rot = 0, s = 0.8;
  const hov = (h) => [h.x - 60, h.y - 380];
  const sixth = HITS[5], sneak = HITS[6];
  // The 6 clichés, then (between) the good sign, then the sneaky one: the kestrel flies back in from the right and dives.
  const next = t < sixth.hit + 0.35 ? HITS.find((h) => t < h.hit + 0.35) : t >= sneak.hit - 1.2 ? sneak : null;
  el("stars").setAttribute("opacity", 0);
  if (next) {
    const i = HITS.indexOf(next), prev = next.sneaky ? null : HITS[i - 1];
    const from = prev ? hov(prev) : next.sneaky ? [1300, 520] : [-300, 520], to = hov(next);
    const leave = prev ? prev.hit + 0.35 : next.sneaky ? sneak.hit - 1.2 : 0;
    const k = io(span(t, leave, Math.max(leave + 0.15, next.hit - DIVE - 0.04)));
    bx = lerp(from[0], to[0], k); by = lerp(from[1], to[1], k) + 6 * Math.sin(t * 5);
    const d = t < next.hit ? span(t, next.hit - DIVE, next.hit) : 1 - span(t, next.hit, next.hit + 0.35);
    by += 230 * (t < next.hit ? d * d : d); rot = 60 * (t < next.hit ? d : d * 0.6);
    if (t >= next.hit && t < next.hit + 0.2) { el("stars").setAttribute("opacity", 1); el("stars").setAttribute("transform", "translate(" + next.x + " " + (next.y - 112) + ")"); }
    if (next.sneaky && t >= next.hit + 0.35) { const k3 = io(span(t, next.hit + 0.35, T.end)); bx = to[0] + 900 * k3; by = to[1] - 300 * k3; rot = 0; }
  } else {
    // Hover beside the good sign with a nod, then off to the right.
    const from = hov(sixth);
    const k = io(span(t, sixth.hit + 0.35, T.held)), k2 = io(span(t, T.line + 1.2, T.line + 3));
    bx = lerp(from[0], 800, k) + 700 * k2; by = lerp(from[1], 690, k) + 6 * Math.sin(t * 5) - 300 * k2;
    rot = t > T.held && t < T.held + 0.6 ? 14 * Math.sin(Math.PI * span(t, T.held, T.held + 0.6) * 2) : 0;
  }
  el("bird").setAttribute("transform", "translate(" + bx + " " + by + ") rotate(" + rot + ") scale(" + s + ")");
  el("end").style.opacity = span(t, T.end, T.end + 0.4);
  const show = (id, a) => { const v = out(span(t, a, a + 0.45)); el(id).style.opacity = v; el(id).style.transform = "translateY(" + 18 * (1 - v) + "px)"; };
  show("e1", T.end + 0.5); show("e2", T.end + 1.1);
};
window.cover = () => { window.render(0); el("cov").style.display = "block"; };
</script></body></html>`;

const file = join(OUT, "whack-reel.html");
writeFileSync(file, html);
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await tab.goto(pathToFileURL(file).href);
await tab.evaluate(() => document.fonts.ready);
await tab.waitForTimeout(300);
const frame = tab.locator("#f");
if (process.env.STILLS) {
  for (const t of [1.0, 1.79, 2.7, 3.6, 4.5, 5.3, 6.2, 7.2, 10.0, 12.0, 16.0, 18.6, 19.3, 19.8, 23.0]) {
    await tab.evaluate((x) => window.render(x), t);
    await frame.screenshot({ path: join(process.env.STILLS, `wh-${String(t).replace(".", "-")}.jpg`), type: "jpeg", quality: 80 });
  }
  await tab.evaluate(() => window.cover());
  await frame.screenshot({ path: join(process.env.STILLS, `wh-z-cover.jpg`), type: "jpeg", quality: 80 });
  if (process.env.STILLS_ONLY) { await browser.close(); process.exit(0); }
  await tab.goto(pathToFileURL(file).href); await tab.evaluate(() => document.fonts.ready);
}
const mp4 = join(OUT, "whack-reel.mp4");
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
await frame.screenshot({ path: join(OUT, "whack-reel-cover.jpg"), type: "jpeg", quality: 92 });
await browser.close();
console.log(`Built ${mp4} (logo at ${T.end.toFixed(2)} s)`);
