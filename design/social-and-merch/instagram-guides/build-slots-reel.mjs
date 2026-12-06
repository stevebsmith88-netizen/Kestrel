// "Job ad slots" Reel (Steve, 6th December 2026), game Reels 5 of 8, for candidates and clinics: a slot machine with ROLE, PROVINCE
// and PAY reels. The kestrel pulls the lever on each "If I had a million dollars": Optician, Ontario, "Competitive" (no pay listed);
// Assistant, Manitoba, "DOE"; then the Kestrel spin: Optometric assistant, Saskatchewan, $24.00 an hour (Job Bank's median for the
// role there, lib/pay-benchmark-data.ts), JACKPOT. "You might not make a million. But you'll know what you'll make." Song: If I Had
// $1,000,000 (Barenaked Ladies, Canadian), Steve's recording: 159.3 beats a minute, B(n) = 0.354 + n x 0.3766 s, the line at B(3),
// B(19), B(35). Side margins follow the tall phone crop rule. The kestrel call is added at the logo by ../audio/add-kestrel-call.mjs.
// Run from the repo root: node design/social-and-merch/instagram-guides/build-slots-reel.mjs
// 1080 x 1920, 30 frames a second, 26 seconds. Needs ffmpeg. The cover is its own simple design.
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
const C = { navy: "#1B2B4B", dark: "#121D33", chestnut: "#A4502C", deep: "#8C4024", cream: "#F7F1E6", paper: "#FBF8F2", line: "#E3D9C8", buff: "#D8B48A", slate: "#5A6672", mist: "#DCE3E6" };
const FPS = 30;
const SECONDS = 26;
const BEAT = 0.3766, B = (n) => 0.354 + n * BEAT;
const REELS = [
  ["Optician", "Assistant", "Front desk", "Optometrist", "Practice manager", "Optometric assistant"],
  ["Ontario", "Manitoba", "Alberta", "Nova Scotia", "British Columbia", "Saskatchewan"],
  ["&quot;Competitive&quot;", "&quot;DOE&quot;", "TBD", "Negotiable", "&quot;Great culture!&quot;", "<span>$24.00<br><small>an hour</small></span>"],
];
// Each spin: when the lever is pulled, which item each reel stops on, and the verdict.
const SPINS = [
  { pull: B(3), stop: [0, 0, 0], verdict: "No pay listed" },
  { pull: B(19), stop: [1, 1, 1], verdict: "No pay listed" },
  { pull: B(35), stop: [5, 5, 5], verdict: "JACKPOT", win: true },
];
const STOPS = [5, 6, 7]; // beats after the pull when reels 1, 2 and 3 stop
const T = { title: 0.1, turn: B(29), line: B(46), end: B(56) };
export const LOGO_AT = T.end;
const MX = 120, MW = 720, MY = 600, RW = 208, RH = 300, RY = MY + 230, RX = (i) => MX + 37 + i * (RW + 11), ITEM = 150;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Job ad slots</title><style>
@font-face{font-family:'DM Serif Display';src:url(${font("dm-serif-display/files/dm-serif-display-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:600;src:url(${font("poppins/files/poppins-latin-600-normal.woff2")})}
body{margin:0}p{margin:0}
#f{width:1080px;height:1920px;position:relative;overflow:hidden;background:${C.dark}}
.abs{position:absolute}
.head{left:120px;right:330px;top:290px;font-family:'DM Serif Display';font-size:74px;line-height:1.06;color:${C.cream};opacity:0}
.reel{position:absolute;top:${RY}px;width:${RW}px;height:${RH}px;overflow:hidden;background:${C.paper};border-radius:12px}
.strip{position:absolute;left:0;top:0;width:100%}
.it{height:${ITEM}px;display:flex;align-items:center;justify-content:center;text-align:center;padding:0 10px;box-sizing:border-box;font-family:Poppins;font-weight:600;font-size:27px;line-height:1.12;color:${C.navy}}
.it small{font-size:24px;color:${C.slate}}
.tag{position:absolute;top:${RY - 46}px;width:${RW}px;text-align:center;font-family:Poppins;font-weight:600;font-size:22px;letter-spacing:.16em;color:${C.buff}}
#verdict{left:${MX}px;width:${MW}px;top:${RY + RH + 34}px;text-align:center;font-family:'DM Serif Display';font-size:64px;opacity:0}
#end{position:absolute;inset:0;background:${C.cream};opacity:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 80px}
#cov{position:absolute;inset:0;background:${C.dark};display:none}
</style></head><body><div id="f">
<p class="abs head" id="h1">Job ad <span style="color:${C.buff}">slots.</span></p>
<p class="abs head" id="h2" style="font-size:68px">Now try a <span style="color:${C.buff}">Kestrel job.</span></p>
<p class="abs head" id="h3" style="font-size:60px">You might not make a million. <span style="color:${C.buff}">But you&apos;ll know what you&apos;ll make.</span></p>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920">
  <rect x="${MX}" y="${MY}" width="${MW}" height="860" rx="40" fill="${C.navy}" stroke="${C.chestnut}" stroke-width="14"/>
  <rect x="${MX + 40}" y="${MY + 40}" width="${MW - 80}" height="110" rx="20" fill="${C.chestnut}"/>
  <text x="${MX + MW / 2}" y="${MY + 115}" text-anchor="middle" font-family="DM Serif Display" font-size="66" fill="${C.cream}">JOB AD SLOTS</text>
  <rect x="${MX + 26}" y="${RY - 16}" width="${MW - 52}" height="${RH + 32}" rx="18" fill="${C.dark}"/>
  ${Array.from({ length: 22 }, (_, i) => { const a = i / 22, x = a < 0.5 ? MX + 20 + a * 2 * (MW - 40) : MX + MW - 20 - (a - 0.5) * 2 * (MW - 40), y = a < 0.5 ? MY + 18 : MY + 842; return `<circle id="lt${i}" cx="${x}" cy="${y}" r="9" fill="${C.buff}" opacity=".35"/>`; }).join("")}
  <rect x="${MX + 160}" y="${MY + 700}" width="${MW - 320}" height="110" rx="20" fill="${C.dark}"/>
  <rect x="${MX + MW + 4}" y="${MY + 330}" width="34" height="140" rx="10" fill="${C.deep}"/>
  <g id="lever"><rect x="${MX + MW + 12}" y="${MY + 160}" width="18" height="190" rx="9" fill="${C.slate}"/><circle cx="${MX + MW + 21}" cy="${MY + 150}" r="30" fill="${C.chestnut}"/></g>
  <g id="coins">${Array.from({ length: 26 }, (_, i) => `<g id="cn${i}" opacity="0"><circle r="22" fill="${C.buff}" stroke="${C.deep}" stroke-width="4"/><text y="9" text-anchor="middle" font-family="DM Serif Display" font-size="26" fill="${C.deep}">$</text></g>`).join("")}</g>
</svg>
${REELS.map((_, i) => `<p class="tag" style="left:${RX(i)}px">${["ROLE", "PROVINCE", "PAY"][i]}</p>`).join("")}
${REELS.map((r, i) => `<div class="reel" style="left:${RX(i)}px"><div class="strip" id="strip${i}">${Array.from({ length: 6 }, () => r.map((x) => `<div class="it">${x}</div>`).join("")).join("")}</div></div>`).join("")}
<div class="abs" style="left:${MX + 26}px;top:${RY + RH / 2 - 3}px;width:${MW - 52}px;height:6px;background:${C.chestnut};opacity:.25"></div>
<p class="abs" id="verdict"></p>
<p class="abs" id="src" style="left:${MX}px;width:${MW}px;top:${RY + RH + 110}px;text-align:center;font-family:Poppins;font-size:24px;color:${C.mist};opacity:0">Job Bank median for the role in Saskatchewan</p>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><g id="perch">${PERCH.replace('id="perch"', 'id="pb"')}${BEAK(16, -186)}</g></svg>
<div id="end">
<img src="${brand("kestrel-lockup-full.svg")}" alt="" style="width:820px;display:block">
<p id="e1" style="font-family:'DM Serif Display';font-size:60px;color:${C.navy};margin-top:80px">Every job shows its pay.</p>
<p id="e2" style="font-family:Poppins;font-weight:600;font-size:40px;line-height:1.45;color:${C.chestnut};margin-top:40px">Pre launch is open: link in bio</p>
</div>
<div id="cov">
<p class="abs" style="left:120px;right:120px;top:300px;text-align:center;font-family:'DM Serif Display';font-size:100px;line-height:1.04;color:${C.cream}">Job ad <span style="color:${C.buff}">slots.</span></p>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><g transform="translate(40 0)">
  <rect x="${MX}" y="${MY}" width="${MW}" height="560" rx="40" fill="${C.navy}" stroke="${C.chestnut}" stroke-width="14"/>
  <rect x="${MX + 40}" y="${MY + 40}" width="${MW - 80}" height="110" rx="20" fill="${C.chestnut}"/>
  <text x="${MX + MW / 2}" y="${MY + 115}" text-anchor="middle" font-family="DM Serif Display" font-size="66" fill="${C.cream}">JOB AD SLOTS</text>
  ${[0, 1, 2].map((i) => `<rect x="${RX(i)}" y="${RY}" width="${RW}" height="${RH - 60}" rx="12" fill="${C.paper}"/>`).join("")}
  <text x="${RX(0) + RW / 2}" y="${RY + 135}" text-anchor="middle" font-family="DM Serif Display" font-size="110" fill="${C.chestnut}">$</text>
  <text x="${RX(1) + RW / 2}" y="${RY + 135}" text-anchor="middle" font-family="DM Serif Display" font-size="110" fill="${C.chestnut}">$</text>
  <text x="${RX(2) + RW / 2}" y="${RY + 135}" text-anchor="middle" font-family="DM Serif Display" font-size="110" fill="${C.chestnut}">$</text></g></svg>
<p class="abs" style="left:120px;right:120px;top:1260px;text-align:center;font-family:Poppins;font-weight:600;font-size:44px;color:${C.buff}">Can you hit the jackpot?</p>
</div>
</div>
<script>
const T = ${JSON.stringify(T)}, SPINS = ${JSON.stringify(SPINS)}, STOPS = ${JSON.stringify(STOPS)}, BEAT = ${BEAT}, ITEM = ${ITEM}, RH = ${RH};
const MX = ${MX}, MW = ${MW}, MY = ${MY}, N = 6;
const B = (n) => 0.354 + n * BEAT;
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const out = (x) => 1 - Math.pow(1 - x, 3);
const back = (x) => { const c = 1.8; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const el = (id) => document.getElementById(id);
const centre = (idx) => -(idx * ITEM) + (RH - ITEM) / 2; // strip offset that puts item idx in the middle of the window
window.render = (t) => {
  const fade = (id, a, gone) => { const v = out(span(t, a, a + 0.3)); el(id).style.opacity = v * (1 - span(t, gone - 0.25, gone)); el(id).style.transform = "translateY(" + 16 * (1 - v) + "px)"; };
  fade("h1", T.title, T.turn); fade("h2", T.turn, T.line); fade("h3", T.line, T.end);
  // The reels: each spin runs fast, then each reel eases to its stop on the beat (reel 1, then 2, then 3).
  let spin = null; SPINS.forEach((s) => { if (t >= s.pull) spin = s; });
  for (let i = 0; i < 3; i++) {
    let off;
    if (!spin) off = centre(N * 2 + (i * 2) % N);
    else {
      const stopAt = spin.pull + STOPS[i] * BEAT, startIdx = N * 2, endIdx = N * 4 + spin.stop[i];
      const k = span(t, spin.pull, stopAt), e = 1 - Math.pow(1 - k, 2.4);
      off = centre(startIdx + (endIdx - startIdx) * e);
      const settle = t >= stopAt ? 10 * Math.sin(Math.PI * span(t, stopAt, stopAt + 0.2)) : 0; off += settle;
    }
    el("strip" + i).style.transform = "translateY(" + off + "px)";
    el("strip" + i).style.filter = spin && t < spin.pull + STOPS[i] * BEAT - 0.15 ? "blur(3px)" : "none";
  }
  // The verdict once the last reel stops: a grey "No pay listed", or JACKPOT with the source line.
  const vd = el("verdict"); vd.style.opacity = 0; el("src").style.opacity = 0;
  if (spin) { const a = spin.pull + (STOPS[2] + 1) * BEAT, v = span(t, a, a + 0.2), next = SPINS.find((s) => s.pull > spin.pull);
    if (t >= a && (!next || t < next.pull - 0.1) && t < T.end) { vd.innerHTML = spin.verdict; vd.style.color = spin.win ? "${C.buff}" : "${C.mist}";
      vd.style.opacity = clamp(v * 3); vd.style.transform = "scale(" + (spin.win ? 0.6 + 0.4 * back(v) : 1) + ")"; if (spin.win) el("src").style.opacity = span(t, a + 0.5, a + 0.8); } }
  const jack = SPINS[2].pull + (STOPS[2] + 1) * BEAT;
  // Lights chase, faster and brighter on the jackpot; coins pour from the tray.
  for (let i = 0; i < 22; i++) { const on = (Math.floor(t / (t >= jack ? BEAT / 2 : BEAT)) + i) % 3 === 0; el("lt" + i).setAttribute("opacity", on ? (t >= jack ? 1 : 0.85) : 0.3); el("lt" + i).setAttribute("fill", t >= jack ? "${C.chestnut}" : "${C.buff}"); }
  for (let i = 0; i < 26; i++) { const k = span(t, jack + i * 0.06, jack + i * 0.06 + 1.3), g = el("cn" + i);
    const x = MX + 200 + ((i * 53) % 340) + (i % 2 ? 1 : -1) * 120 * k, y = MY + 770 + 260 * k * k - 40 * Math.sin(Math.PI * k * 0.6);
    g.setAttribute("transform", "translate(" + x + " " + y + ") rotate(" + i * 40 * k + ")"); g.setAttribute("opacity", k > 0 && k < 1 && t < T.end ? 1 : 0); }
  // The lever drops on each pull; the kestrel on top of the machine pulls it (a lean), shakes its head at a loss, hops at the jackpot.
  let pull = 0, lean = 0, shake = 0; SPINS.forEach((s) => { const k = span(t, s.pull - 0.1, s.pull + 0.4); pull += Math.sin(Math.PI * k); lean += 16 * Math.sin(Math.PI * k);
    if (!s.win) { const a = s.pull + (STOPS[2] + 1) * BEAT; shake += 6 * Math.sin((t - a) * 30) * (t > a && t < a + 0.6 ? 1 : 0); } });
  el("lever").setAttribute("transform", "translate(0 " + 150 * pull + ")");
  const hop = 36 * Math.abs(Math.sin(Math.PI * span(t, jack, jack + 0.7) * 2)) * (t < jack + 0.7 ? 1 : 0);
  el("perch").setAttribute("transform", "translate(760 " + (MY + 4 - hop) + ") scale(0.85) rotate(" + (lean + shake) + " 0 -100)");
  el("end").style.opacity = span(t, T.end, T.end + 0.4);
  const show = (id, a) => { const v = out(span(t, a, a + 0.45)); el(id).style.opacity = v; el(id).style.transform = "translateY(" + 18 * (1 - v) + "px)"; };
  show("e1", T.end + 0.5); show("e2", T.end + 1.1);
};
window.cover = () => { window.render(0); el("perch").style.opacity = 0; el("cov").style.display = "block"; };
</script></body></html>`;

const file = join(OUT, "slots-reel.html");
writeFileSync(file, html);
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await tab.goto(pathToFileURL(file).href);
await tab.evaluate(() => document.fonts.ready);
await tab.waitForTimeout(300);
const frame = tab.locator("#f");
if (process.env.STILLS) {
  for (const t of [1.0, 2.2, 4.4, 8.0, 10.4, 14.2, 17.0, 19.0, 21.0, 24.0]) {
    await tab.evaluate((x) => window.render(x), t);
    await frame.screenshot({ path: join(process.env.STILLS, `sl-${String(t).replace(".", "-")}.jpg`), type: "jpeg", quality: 80 });
  }
  await tab.evaluate(() => window.cover());
  await frame.screenshot({ path: join(process.env.STILLS, `sl-z-cover.jpg`), type: "jpeg", quality: 80 });
  if (process.env.STILLS_ONLY) { await browser.close(); process.exit(0); }
  await tab.goto(pathToFileURL(file).href); await tab.evaluate(() => document.fonts.ready);
}
const mp4 = join(OUT, "slots-reel.mp4");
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
await frame.screenshot({ path: join(OUT, "slots-reel-cover.jpg"), type: "jpeg", quality: 92 });
await browser.close();
console.log(`Built ${mp4} (logo at ${T.end.toFixed(2)} s)`);
