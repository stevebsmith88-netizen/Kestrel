// "How many kestrels?" Reel (Steve, 10th and 11th December 2026), Kestrel's own take on the hidden animal counting puzzle, built in
// Kestrel's style: 8 kestrels hover over Steve's skyline (public/skyline.png, used as is), each flapping. 4 are easy, 1 is far off and
// small, 1 is half behind the mountains, 1 is tucked low at the left edge, and the 8th hovers in the top strip that the feed's 4:5 crop
// hides, so it shows only when the Reel is opened full screen. The answer is never on screen: it goes in a pinned comment the next day.
// Song: Life Goes On (Oliver Tree), Steve's choice and an agreed exception to the Canadian artist habit, added in Instagram. The flaps
// run 2 a second, which sits on its beat. This build's own track is the kestrel call at the logo only.
// Run from the repo root: node design/social-and-merch/instagram-guides/build-kestrels-reel.mjs
// 1080 x 1920, 30 frames a second, 17.5 seconds. Needs ffmpeg. The cover is its own simple design.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import { spawn, execFileSync } from "node:child_process";
import { writeFileSync, unlinkSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { FLY, flyWings } from "./kestrel-bird-side.mjs";

const ROOT = resolve(".");
const OUT = join(ROOT, "design/social-and-merch/instagram-guides");
const AUDIO = join(ROOT, "design/social-and-merch/audio");
const font = (f) => pathToFileURL(join(ROOT, "node_modules/@fontsource", f)).href;
const brand = (f) => pathToFileURL(join(ROOT, "public/brand", f)).href;
const skyline = pathToFileURL(join(ROOT, "public/skyline.png")).href;
const C = { navy: "#1B2B4B", chestnut: "#A4502C", cream: "#F7F1E6", paper: "#FBF8F2", line: "#E3D9C8", buff: "#D8B48A", slate: "#5A6672" };
const FPS = 30;
const SECONDS = 17.5;
const T = { end: 14.0 };
const FLAP = 0.5; // seconds a wing beat
export const LOGO_AT = T.end;

// x, y = body centre; s = scale; dir 1 faces right, -1 faces left; tag under the bird (the easy ones only); ph = flap phase offset.
const BIRDS = [
  { x: 330, y: 700, s: 0.58, dir: 1, tag: "Optician", ph: 0 },
  { x: 700, y: 890, s: 0.52, dir: -1, tag: "Optometrist", ph: 0.3 },
  { x: 400, y: 1075, s: 0.48, dir: 1, tag: "Optometric assistant", ph: 0.55 },
  { x: 720, y: 1300, s: 0.42, dir: -1, tag: "Practice manager", ph: 0.15 },
  { x: 830, y: 640, s: 0.13, dir: -1, ph: 0.7 },   // far off and small
  { x: 205, y: 1462, s: 0.3, dir: 1, ph: 0.4 },    // half behind the mountains
  { x: 152, y: 960, s: 0.2, dir: 1, ph: 0.85 },    // tucked at the left edge
  { x: 560, y: 195, s: 0.17, dir: 1, ph: 0.2, hidden: true }, // the 8th: above the feed's crop, full screen only
];
const SKY_TOP = 1380; // skyline drawn 1080 wide (about 249 high), over the birds that sit behind it

const bird = (b, i) => `<g id="b${i}" transform="translate(${b.x} ${b.y})"><g transform="scale(${b.dir * b.s} ${b.s}) rotate(-14)">
  ${FLY.replace('id="fly"', `id="fly${i}"`).replace('id="farwing"', `id="fw${i}"`).replace('id="nearwing"', `id="nw${i}"`).replace('id="tail"', `id="tl${i}"`)}</g>
  ${b.tag ? `<g transform="translate(0 ${80 + 150 * b.s})"><rect x="${-(b.tag.length * 9.6 + 24)}" y="-26" width="${2 * (b.tag.length * 9.6 + 24)}" height="52" rx="26" fill="${C.paper}" stroke="${C.line}" stroke-width="2"/>
  <text x="0" y="10" text-anchor="middle" font-family="Poppins" font-weight="600" font-size="24" fill="${C.navy}">${b.tag}</text></g>` : ""}</g>`;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>How many kestrels</title><style>
@font-face{font-family:'DM Serif Display';src:url(${font("dm-serif-display/files/dm-serif-display-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:400;src:url(${font("poppins/files/poppins-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:600;src:url(${font("poppins/files/poppins-latin-600-normal.woff2")})}
body{margin:0}p{margin:0}
#f{width:1080px;height:1920px;position:relative;overflow:hidden;background:${C.cream}}
.abs{position:absolute}
.top{left:120px;right:180px;text-align:center}
#end{position:absolute;inset:0;background:${C.cream};opacity:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 180px 0 120px}
#cov{position:absolute;inset:0;background:${C.cream};display:none}
</style></head><body><div id="f">
<svg class="abs" style="left:0;top:0" width="1080" height="1920" id="sky1">${BIRDS.map(bird).join("")}</svg>
<img class="abs" src="${skyline}" alt="" style="left:0;top:${SKY_TOP}px;width:1080px">
<p class="abs top" id="h1" style="top:300px;font-family:'DM Serif Display';font-size:84px;line-height:1.05;color:${C.navy}">Can you find<br>all 8 kestrels?</p>
<p class="abs top" id="h2" style="top:490px;font-family:Poppins;font-size:36px;color:${C.slate}">Look closely.</p>
<div id="end">
<img src="${brand("kestrel-lockup-full.svg")}" alt="" style="width:820px;display:block">
<p id="e1" style="font-family:'DM Serif Display';font-size:58px;line-height:1.15;color:${C.navy};margin-top:80px">Every eye care role,<br>one place.</p>
<p id="e2" style="font-family:Poppins;font-weight:600;font-size:40px;line-height:1.45;color:${C.chestnut};margin-top:40px">Opening early 2027. Link in bio</p>
</div>
<div id="cov">
<p class="abs top" style="top:470px;font-family:'DM Serif Display';font-size:112px;line-height:1.05;color:${C.navy}">How many<br>kestrels?</p>
<svg class="abs" style="left:0;top:0" width="1080" height="1920"><g transform="translate(520 1020) scale(0.8) rotate(-14)">${FLY.replace(/id="[^"]*"/g, "")}</g></svg>
<p class="abs top" style="top:1300px;font-family:Poppins;font-size:40px;color:${C.slate}">Comment your count.</p>
</div>
</div>
<script>
const BIRDS = ${JSON.stringify(BIRDS)}, T = ${JSON.stringify(T)}, FLAP = ${FLAP};
const flyWings = ${flyWings.toString()};
const clamp = (x) => Math.max(0, Math.min(1, x));
const span = (t, a, b) => clamp((t - a) / (b - a));
const out = (x) => 1 - Math.pow(1 - x, 3);
const el = (id) => document.getElementById(id);
window.render = (t) => {
  BIRDS.forEach((b, i) => {
    const flap = Math.cos(2 * Math.PI * (t / FLAP + b.ph));
    const w = flyWings(flap);
    el("nw" + i).setAttribute("transform", w.near); el("fw" + i).setAttribute("transform", w.far);
    // A hovering kestrel holds its head still and bobs a little with each beat, and drifts slowly.
    const bob = 10 * b.s * Math.sin(2 * Math.PI * (t / FLAP + b.ph) + 1.2), drift = 14 * b.s * Math.sin(2 * Math.PI * t / 7 + i);
    el("b" + i).setAttribute("transform", "translate(" + (b.x + drift) + " " + (b.y + bob) + ")");
  });
  el("end").style.opacity = span(t, T.end, T.end + 0.4);
  const show = (id, a) => { const v = out(span(t, a, a + 0.45)); el(id).style.opacity = v; el(id).style.transform = "translateY(" + 18 * (1 - v) + "px)"; };
  show("e1", T.end + 0.5); show("e2", T.end + 1.1);
};
window.cover = () => { window.render(0); el("cov").style.display = "block"; };
</script></body></html>`;

const file = join(OUT, "kestrels-reel.html");
writeFileSync(file, html);
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await tab.goto(pathToFileURL(file).href);
await tab.evaluate(() => document.fonts.ready);
await tab.waitForTimeout(300);
const frame = tab.locator("#f");
if (process.env.STILLS) {
  for (const t of [0, 0.12, 0.25, 0.37, 5, 15.8]) {
    await tab.evaluate((x) => window.render(x), t);
    await frame.screenshot({ path: join(process.env.STILLS, `hk-${String(t).replace(".", "-")}.jpg`), type: "jpeg", quality: 80 });
  }
  await tab.evaluate(() => window.cover());
  await frame.screenshot({ path: join(process.env.STILLS, `hk-z-cover.jpg`), type: "jpeg", quality: 80 });
  if (process.env.STILLS_ONLY) { await browser.close(); process.exit(0); }
  await tab.goto(pathToFileURL(file).href); await tab.evaluate(() => document.fonts.ready);
}
const mp4 = join(OUT, "kestrels-reel.mp4"), silent = join(OUT, "kestrels-reel.silent.mp4");
const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-movflags", "+faststart", silent], { stdio: ["pipe", "inherit", "inherit"] });
const done = new Promise((res, rej) => ff.on("close", (code) => (code === 0 ? res() : rej(new Error("ffmpeg " + code)))));
for (let i = 0; i < FPS * SECONDS; i++) {
  await tab.evaluate((t) => window.render(t), i / FPS);
  const jpg = await frame.screenshot({ type: "jpeg", quality: 95 });
  if (!ff.stdin.write(jpg)) await new Promise((r) => ff.stdin.once("drain", r));
}
ff.stdin.end();
await done;
await tab.evaluate(() => window.cover());
await frame.screenshot({ path: join(OUT, "kestrels-reel-cover.jpg"), type: "jpeg", quality: 92 });
await browser.close();

// The sound track: silence with the kestrel call at the logo; the song is added in Instagram.
const SR = 44100;
const b = execFileSync("ffmpeg", ["-loglevel", "error", "-i", join(AUDIO, "kestrel-call.wav"), "-f", "s16le", "-ac", "1", "-ar", String(SR), "-"], { maxBuffer: 1 << 26 });
const track = new Int16Array(Math.round(SR * SECONDS)); const s0 = Math.round(T.end * SR);
for (let i = 0; i < b.length / 2 && s0 + i < track.length; i++) track[s0 + i] = b.readInt16LE(i * 2);
const wavBuf = Buffer.alloc(44 + track.length * 2);
wavBuf.write("RIFF", 0); wavBuf.writeUInt32LE(36 + track.length * 2, 4); wavBuf.write("WAVE", 8); wavBuf.write("fmt ", 12); wavBuf.writeUInt32LE(16, 16);
wavBuf.writeUInt16LE(1, 20); wavBuf.writeUInt16LE(1, 22); wavBuf.writeUInt32LE(SR, 24); wavBuf.writeUInt32LE(SR * 2, 28); wavBuf.writeUInt16LE(2, 32); wavBuf.writeUInt16LE(16, 34);
wavBuf.write("data", 36); wavBuf.writeUInt32LE(track.length * 2, 40);
for (let i = 0; i < track.length; i++) wavBuf.writeInt16LE(track[i], 44 + i * 2);
const wavFile = join(OUT, "kestrels-reel.track.wav"); writeFileSync(wavFile, wavBuf);
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", silent, "-i", wavFile, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "128k", "-ac", "2", "-shortest", "-movflags", "+faststart", mp4]);
unlinkSync(silent); unlinkSync(wavFile);
console.log(`Built ${mp4} (logo at ${T.end} s)`);
