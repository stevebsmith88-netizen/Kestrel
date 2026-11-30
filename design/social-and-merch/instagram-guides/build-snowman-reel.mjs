// "Snowed under?" Reel (Steve, 30th November 2026), the Christmas Eve Reel, for clinics and everyone: snow and resume cards fall and
// pile onto the kestrel until it is a snowman (in glasses), then on "let's go below zero" it shakes the lot off. Then the fix (on
// Kestrel, candidates apply for the roles that fit them, and every job shows its pay) and a holiday thank you for everyone, however they
// celebrate. Timed to Snowman (Sia), Steve's recording: about 105 beats a minute; "'Til death we'll be freezing" about 6 s, "home for
// all seasons" about 8 s, "let's go below zero" about 12.6 s, "We'll have some fun" 19.1 s, "Please don't cry" 24.3 s, "my snowman" 27.3 s.
// Words on screen are Kestrel's own. Steve adds the song in Instagram. The kestrel call is added at the logo by
// ../audio/add-kestrel-call.mjs. The bird is the illustration, not the logo.
// Run from the repo root: node design/social-and-merch/instagram-guides/build-snowman-reel.mjs
// 1080 x 1920, 30 frames a second, 33 seconds. Needs ffmpeg. The cover is its own simple design.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright"); // the copy already installed on the machine
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { FLY, PERCH } from "./kestrel-bird-side.mjs";
import { HAT, BEAK, BRANCH } from "./kestrel-christmas.mjs";

const ROOT = resolve(".");
const OUT = join(ROOT, "design/social-and-merch/instagram-guides");
const font = (f) => pathToFileURL(join(ROOT, "node_modules/@fontsource", f)).href;
const brand = (f) => pathToFileURL(join(ROOT, "public/brand", f)).href;
const C = { navy: "#1B2B4B", chestnut: "#A4502C", cream: "#F7F1E6", paper: "#FBF8F2", line: "#E3D9C8", buff: "#D8B48A", slate: "#5A6672", snow: "#EEF2F4" };
const FPS = 30;
const SECONDS = 33;
const BEAT = 0.5718, B = (n) => 0.24 + n * BEAT;
const T = { snowed: B(1), mostly: B(13), shake: B(22), fix: B(24), fix2: B(28), thanks: B(33), happy: B(42), end: B(47) };
export const LOGO_AT = T.end;
const BX = 450, BY = 1160; // the kestrel's feet, on its branch
// The snowman, built ball by ball on the beat: bottom, middle, head, then glasses and a scarf.
const BALLS = [{ y: 1270, r: 175, at: B(5) }, { y: 1040, r: 130, at: B(8) }, { y: 860, r: 92, at: B(11) }];
const SNOW = Array.from({ length: 40 }, (_, i) => ({ x: (i * 397) % 1080, y: (i * 613) % 1920, r: 4 + (i % 4) * 2, v: 60 + (i % 5) * 25, w: (i * 1.7) % 6.28 }));
// Resume cards falling into the pile, and where each one sticks.
const CARDS = Array.from({ length: 12 }, (_, i) => ({ x: 300 + ((i * 131) % 300), land: [1330, 1200, 1100, 1010, 900, 1280, 1150, 1060, 960, 880, 1240, 1000][i], at: B(2 + i * 0.85), r: ((i * 37) % 50) - 25 }));
const resume = `<rect x="-30" y="-38" width="60" height="76" rx="4" fill="${C.paper}" stroke="${C.line}" stroke-width="2"/><rect x="-20" y="-26" width="26" height="6" rx="3" fill="${C.chestnut}"/><rect x="-20" y="-10" width="40" height="4" rx="2" fill="${C.slate}" opacity=".5"/><rect x="-20" y="0" width="40" height="4" rx="2" fill="${C.slate}" opacity=".5"/><rect x="-20" y="10" width="32" height="4" rx="2" fill="${C.slate}" opacity=".5"/><rect x="-20" y="20" width="36" height="4" rx="2" fill="${C.slate}" opacity=".5"/>`;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Snowed under</title><style>
@font-face{font-family:'DM Serif Display';src:url(${font("dm-serif-display/files/dm-serif-display-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:600;src:url(${font("poppins/files/poppins-latin-600-normal.woff2")})}
body{margin:0}p{margin:0}
#f{width:1080px;height:1920px;position:relative;overflow:hidden;background:${C.navy}}
.abs{position:absolute}
.head{left:80px;right:180px;top:290px;font-family:'DM Serif Display';font-size:86px;line-height:1.05;color:${C.cream};opacity:0}
.sub{font-family:Poppins;font-weight:600;font-size:40px;line-height:1.4;color:${C.buff};margin-top:26px;opacity:0}
.ty{font-family:'DM Serif Display';font-size:48px;line-height:1.15;color:${C.buff};margin-top:26px;opacity:0;white-space:nowrap}
#end{position:absolute;inset:0;background:${C.cream};opacity:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 80px}
#cov{position:absolute;inset:0;background:${C.navy};display:none}
</style></head><body><div id="f">
<svg class="abs" style="left:0;top:0" width="1080" height="1920">${SNOW.map((s, i) => `<circle id="sn${i}" r="${s.r}" fill="${C.cream}" opacity=".55"/>`).join("")}</svg>
<div class="abs head" id="h1">Hiring this winter?<p class="sub" id="h1b">Snowed under with resumes?</p></div>
<div class="abs head" id="h2" style="font-size:72px">And most of them aren&apos;t <span style="color:${C.buff}">right for the role.</span></div>
<div class="abs head" id="h3" style="font-size:72px">On Kestrel, candidates apply for <span style="color:${C.buff}">the roles that fit them.</span><p class="sub" id="h3b">And every job shows its pay.</p></div>
<div class="abs head" id="h4" style="font-size:58px">To every eye care team working through the holiday rush:
${["Optometrists seeing the emergencies.", "Opticians fitting last minute glasses.", "Assistants covering extra shifts.", "The front desk juggling the bookings."].map((x, i) => `<p class="ty" id="ty${i}">${x}</p>`).join("")}</div>
<div class="abs head" id="h5" style="top:420px;font-size:96px">Thank you. <span style="color:${C.buff}">Happy holidays,</span> however you celebrate.</div>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><g id="perch" transform="translate(${BX} ${BY}) scale(1.3)">${BRANCH}${PERCH.replace('id="perch"', 'id="pb"')}${BEAK(16, -186)}${HAT(16, -186)}</g></svg>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><g id="man">
${BALLS.map((b, i) => `<circle id="ball${i}" cx="${BX}" cy="${b.y}" r="${b.r}" fill="${C.snow}" opacity="0"/>`).join("")}
${CARDS.map((c, i) => `<g id="cd${i}" opacity="0">${resume}</g>`).join("")}
<g id="specs" opacity="0"><circle cx="${BX - 36}" cy="850" r="28" fill="none" stroke="${C.navy}" stroke-width="8"/><circle cx="${BX + 36}" cy="850" r="28" fill="none" stroke="${C.navy}" stroke-width="8"/><path d="M${BX - 8} 850 h16" stroke="${C.navy}" stroke-width="8"/>
<circle cx="${BX - 36}" cy="852" r="7" fill="${C.navy}"/><circle cx="${BX + 36}" cy="852" r="7" fill="${C.navy}"/><path d="M${BX - 4} 880 l40 10 l-40 8 Z" fill="${C.chestnut}"/></g>
<path id="scarf" d="M${BX - 110} 940 Q${BX} 975 ${BX + 110} 940 L${BX + 112} 966 Q${BX} 1000 ${BX - 112} 966 Z M${BX + 60} 960 l20 90 l30 -6 l-14 -86 Z" fill="${C.chestnut}" opacity="0"/>
</g>
<g id="burst">${Array.from({ length: 34 }, (_, i) => `<circle id="ch${i}" r="${14 + (i % 5) * 7}" fill="${C.snow}" opacity="0"/>`).join("")}</g>
<g id="puff">${Array.from({ length: 10 }, (_, i) => `<circle id="pf${i}" r="${8 + (i % 3) * 5}" fill="${C.snow}" opacity="0"/>`).join("")}</g></svg>
<svg class="abs" style="left:0;top:0;overflow:visible" width="1080" height="1920"><g id="bird">${FLY}${BEAK(96, -14)}${HAT(96, -14)}</g></svg>
<div id="end">
<img src="${brand("kestrel-lockup-full.svg")}" alt="" style="width:820px;display:block">
<p id="e1" style="font-family:'DM Serif Display';font-size:60px;color:${C.navy};margin-top:80px">Happy holidays</p>
<p id="e1b" style="font-family:'DM Serif Display';font-size:50px;color:${C.chestnut};margin-top:10px">from the Kestrel team</p>
<p id="e2" style="font-family:Poppins;font-weight:600;font-size:40px;color:${C.slate};margin-top:50px">Pre launch is open: link in bio</p>
</div>
<div id="cov">
<svg class="abs" style="left:0;top:0" width="1080" height="1920">${SNOW.map((s) => `<circle cx="${s.x}" cy="${s.y}" r="${s.r}" fill="${C.cream}" opacity=".45"/>`).join("")}
${BALLS.map((b) => `<circle cx="${BX}" cy="${b.y}" r="${b.r}" fill="${C.snow}"/>`).join("")}
<circle cx="${BX - 36}" cy="850" r="28" fill="none" stroke="${C.navy}" stroke-width="8"/><circle cx="${BX + 36}" cy="850" r="28" fill="none" stroke="${C.navy}" stroke-width="8"/><path d="M${BX - 8} 850 h16" stroke="${C.navy}" stroke-width="8"/><circle cx="${BX - 36}" cy="852" r="7" fill="${C.navy}"/><circle cx="${BX + 36}" cy="852" r="7" fill="${C.navy}"/><path d="M${BX - 4} 880 l40 10 l-40 8 Z" fill="${C.chestnut}"/>
${CARDS.slice(0, 8).map((c) => `<g transform="translate(${c.x} ${c.land}) rotate(${c.r})">${resume}</g>`).join("")}</svg>
<div class="abs" style="left:90px;right:160px;top:300px;font-family:'DM Serif Display';font-size:104px;line-height:1.04;color:${C.cream}">Snowed under <span style="color:${C.buff}">with resumes?</span></div>
</div>
</div>
<script>
const T = ${JSON.stringify(T)}, SNOW = ${JSON.stringify(SNOW)}, BALLS = ${JSON.stringify(BALLS)}, CARDS = ${JSON.stringify(CARDS)}, BX = ${BX}, BY = ${BY};
const BEAT = ${BEAT};
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const out = (x) => 1 - Math.pow(1 - x, 3);
const back = (x) => { const c = 1.8; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const el = (id) => document.getElementById(id);
window.render = (t) => {
  // Snow falls harder until the shake, then eases.
  const speed = 1 + 1.6 * span(t, 0, T.shake) - 1.2 * span(t, T.shake, T.shake + 2);
  SNOW.forEach((s, i) => { const c = el("sn" + i); c.setAttribute("cx", s.x + 18 * Math.sin(t * 0.8 + s.w)); c.setAttribute("cy", (s.y + s.v * t * speed) % 1960 - 20); });
  const fade = (id, a, gone) => { const v = out(span(t, a, a + 0.45)); el(id).style.opacity = v * (1 - span(t, gone - 0.3, gone)); el(id).style.transform = "translateY(" + 22 * (1 - v) + "px)"; };
  fade("h1", 0.3, T.mostly); fade("h1b", T.snowed, T.mostly); fade("h2", T.mostly, T.shake); fade("h3", T.fix, T.thanks); fade("h3b", T.fix2, T.thanks);
  fade("h4", T.thanks, T.happy); [0, 1, 2, 3].forEach((i) => fade("ty" + i, T.thanks + 0.6 + i * 1.5 * BEAT, T.happy)); fade("h5", T.happy, T.end);
  // The pile: resume cards fall and stick, the balls grow on the beat. On the shake: a tremble, a squash, then the snowman breaks
  // into chunks that tumble and fall, the resumes flutter away, and the kestrel bursts out of the top.
  const S = T.shake, pop = S + 0.35;
  const tremble = t > S - 1.2 && t < pop ? 6 * Math.sin(t * 50) * span(t, S - 1.2, S) : 0;
  const squash = span(t, S, pop), sq = Math.sin(Math.PI * squash * 0.5);
  const broke = t >= pop, bk = span(t, pop, pop + 1.6);
  el("man").setAttribute("transform", "translate(" + (BX + tremble) + " 1445) scale(" + (1 + 0.07 * sq) + " " + (1 - 0.09 * sq) + ") translate(" + (-BX) + " -1445)");
  CARDS.forEach((c, i) => { const v = span(t, c.at, c.at + 0.7), g = el("cd" + i);
    const dt = Math.max(0, t - pop), dir = i % 2 ? 1 : -1, vx = dir * (180 + (i * 53) % 260), vy = -(300 + (i * 71) % 380);
    const x = c.x + vx * dt, y = (-80 + (c.land + 80) * out(v)) + vy * dt + 900 * dt * dt;
    g.setAttribute("transform", "translate(" + x + " " + y + ") rotate(" + (c.r + dir * 260 * dt) + ")");
    g.setAttribute("opacity", (t >= c.at ? 1 : 0) * (1 - span(t, pop + 1.0, pop + 1.6))); });
  BALLS.forEach((b, i) => { const v = span(t, b.at, b.at + 0.5), e = el("ball" + i);
    e.setAttribute("r", b.r * (v <= 0 ? 0 : back(v))); e.setAttribute("opacity", broke ? 0 : clamp(v * 3)); });
  el("specs").setAttribute("opacity", broke ? 0 : clamp(span(t, B(13), B(13) + 0.3) * 3));
  el("scarf").setAttribute("opacity", broke ? 0 : clamp(span(t, B(15), B(15) + 0.3) * 3));
  for (let i = 0; i < 34; i++) { const ball = BALLS[i % 3], a = (i * 137.5) * Math.PI / 180, rr = ball.r * (0.3 + 0.6 * ((i * 7) % 10) / 10);
    const dt = Math.max(0, t - pop), x0 = BX + Math.cos(a) * rr, y0 = ball.y + Math.sin(a) * rr;
    const vx = Math.cos(a) * (220 + (i % 4) * 90), vy = Math.sin(a) * 260 - 420;
    const c = el("ch" + i); c.setAttribute("cx", x0 + vx * dt); c.setAttribute("cy", y0 + vy * dt + 1100 * dt * dt);
    c.setAttribute("opacity", broke ? 1 - span(t, pop + 0.9, pop + 1.5) : 0); }
  // The kestrel: hidden in the snowman, bursts out of the top flapping, arcs up and lands back on the branch with a shake and a puff.
  const land = pop + 1.3, fl = span(t, pop, land), flying = t >= pop && t < land;
  const flap = Math.sin(t * 2 * Math.PI * 4), kk = 0.1 + 0.9 * flap;
  const wing = (dx, dy, m) => "translate(" + (10 + dx) + " " + (-18 + dy) + ") scale(" + 1.5 * m + " " + 1.5 * kk * m + ") rotate(28) translate(-10 18)";
  el("nearwing").setAttribute("transform", wing(0, 0, 1)); el("farwing").setAttribute("transform", wing(16, -6, 0.9));
  const fx = BX + 150 * Math.sin(Math.PI * fl), fy = 860 - 420 * Math.sin(Math.PI * Math.min(1, fl * 1.1)) + (BY - 200 - 860) * fl;
  el("bird").setAttribute("transform", "translate(" + fx + " " + fy + ") scale(1.05) rotate(" + (-20 + 30 * fl) + ")");
  el("bird").style.opacity = flying ? 1 : 0;
  const shk = t >= land ? 10 * Math.sin((t - land) * 45) * (1 - span(t, land, land + 0.5)) : 0;
  const hop = t >= land ? 30 * Math.sin(Math.PI * span(t, land, land + 0.35)) : 0;
  el("perch").setAttribute("transform", "translate(" + BX + " " + (BY - hop) + ") scale(1.3) rotate(" + shk + " 0 -100)");
  el("perch").style.opacity = flying ? 0 : 1;
  for (let i = 0; i < 10; i++) { const a = i * 36 * Math.PI / 180, k = span(t, land, land + 0.7), p = el("pf" + i);
    p.setAttribute("cx", BX + Math.cos(a) * (60 + 110 * out(k))); p.setAttribute("cy", BY - 160 + Math.sin(a) * (60 + 90 * out(k)) + 60 * k);
    p.setAttribute("opacity", t >= land ? 0.9 * (1 - k) : 0); }
  el("end").style.opacity = span(t, T.end, T.end + 0.4);
  const show = (id, a) => { const v = out(span(t, a, a + 0.45)); el(id).style.opacity = v; el(id).style.transform = "translateY(" + 18 * (1 - v) + "px)"; };
  show("e1", T.end + 0.6); show("e1b", T.end + 1.2); show("e2", T.end + 2.0);
};
window.cover = () => { window.render(0); el("cov").style.display = "block"; };
const B = (n) => 0.24 + n * BEAT;
</script></body></html>`;

const file = join(OUT, "snowman-reel.html");
writeFileSync(file, html);
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await tab.goto(pathToFileURL(file).href);
await tab.evaluate(() => document.fonts.ready);
await tab.waitForTimeout(300);
const frame = tab.locator("#f");
if (process.env.STILLS) {
  for (const t of [2.5, 9.5, 13.35, 13.7, 14.2, 23.0]) {
    await tab.evaluate((x) => window.render(x), t);
    await frame.screenshot({ path: join(process.env.STILLS, `sm-${String(t).replace(".", "-")}.jpg`), type: "jpeg", quality: 80 });
  }
  await tab.evaluate(() => window.cover());
  await frame.screenshot({ path: join(process.env.STILLS, `sm-z-cover.jpg`), type: "jpeg", quality: 80 });
  if (process.env.STILLS_ONLY) { await browser.close(); process.exit(0); }
  await tab.goto(pathToFileURL(file).href); await tab.evaluate(() => document.fonts.ready);
}
const mp4 = join(OUT, "snowman-reel.mp4");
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
await frame.screenshot({ path: join(OUT, "snowman-reel-cover.jpg"), type: "jpeg", quality: 92 });
await browser.close();
console.log(`Built ${mp4} (logo at ${T.end.toFixed(2)} s)`);
