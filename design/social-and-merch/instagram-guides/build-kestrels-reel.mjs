// "How many kestrels?" Reel (Steve, 10th and 11th December 2026), Kestrel's own take on the hidden animal counting puzzle. Steve
// (11th December 2026): in the trend the animals are hidden in a busy scene, so this is an illustrated optical shop in the brand palette
// (a frame wall, an eye chart, a window onto Steve's skyline, used as is, a dispensing table and a mirror) with 8 kestrels tucked in:
// 1 on the table (easy), 2 hovering outside the window, 3 on top of the frame wall, 4 in the mirror, 5 tiny among the frames, 6 as a
// "letter" on the eye chart's bottom line, 7 peeking from the right edge behind Instagram's buttons, and 8 on the track light in the top
// strip that the feed's 4:5 crop hides, so it shows only full screen. The answer is never on screen: it goes in a pinned comment.
// Song: Life Goes On (Oliver Tree), Steve's choice, added in Instagram. Wings beat and perched birds bob on a 0.5 second beat, which
// sits on the song. This build's own track is the kestrel call at the logo only.
// Run from the repo root: node design/social-and-merch/instagram-guides/build-kestrels-reel.mjs
// 1080 x 1920, 30 frames a second, 17.5 seconds. Needs ffmpeg. The cover is its own simple design.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import { spawn, execFileSync } from "node:child_process";
import { writeFileSync, unlinkSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { FLY, PERCH, flyWings } from "./kestrel-bird-side.mjs";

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

// The kestrels. kind "fly" hovers with flapping wings (x, y = body centre); kind "perch" stands (x, y = feet) and bobs on the beat.
const BIRDS = [
  { kind: "perch", x: 300, y: 1336, s: 0.95, dir: 1, ph: 0 },        // 1 on the dispensing table
  { kind: "fly", x: 700, y: 1105, s: 0.2, dir: -1, ph: 0.3 },        // 2 hovering outside the window
  { kind: "perch", x: 462, y: 700, s: 0.28, dir: -1, ph: 0.5 },      // 3 on top of the frame wall
  { kind: "perch", x: 857, y: 1300, s: 0.36, dir: -1, ph: 0.25, mirror: true }, // 4 in the mirror
  { kind: "perch", x: 342, y: 978, s: 0.19, dir: 1, ph: 0.75 },      // 5 among the frames, third shelf
  { kind: "perch", x: 822, y: 991, s: 0.075, dir: 1, ph: 0.1 },      // 6 a "letter" on the eye chart's bottom line
  { kind: "perch", x: 1062, y: 1575, s: 0.52, dir: -1, ph: 0.6 },    // 7 peeking from the right edge, behind Instagram's buttons
  { kind: "perch", x: 958, y: 166, s: 0.15, dir: -1, ph: 0.4 },      // 8 on the track light, above the feed's crop
];
const strip = (svg) => svg.replace(/ id="[^"]*"/g, "");
const bird = (b, i) => `<g id="b${i}" transform="translate(${b.x} ${b.y})"><g transform="scale(${b.dir * b.s} ${b.s})">${strip(PERCH)}</g></g>`;
// The flying kestrel keeps its wing ids so they can flap.
const flyBird = (b, i) => `<g id="b${i}" transform="translate(${b.x} ${b.y})"><g transform="scale(${b.dir * b.s} ${b.s}) rotate(-14)">
  ${FLY.replace('id="fly"', "").replace('id="farwing"', `id="fw${i}"`).replace('id="nearwing"', `id="nw${i}"`).replace(' id="tail"', "")}</g></g>`;
const drawBird = (b, i) => (b.kind === "fly" ? flyBird(b, i) : bird(b, i));

// A pair of glasses on a shelf, centred at x with its bottom on y.
const glasses = (x, y, c, kind) => { const w = 30, h = kind === 1 ? 20 : 16, r = kind === 2 ? 10 : 5;
  return `<g fill="none" stroke="${c}" stroke-width="4"><rect x="${x - 36}" y="${y - h - 4}" width="${w}" height="${h}" rx="${r}"/><rect x="${x + 6}" y="${y - h - 4}" width="${w}" height="${h}" rx="${r}"/><path d="M${x - 6} ${y - h + 2} q6 -5 12 0"/></g>`; };
const FRAME_COLOURS = [C.navy, C.chestnut, C.slate, "#2B3F5F", C.buff, "#8C4024"];
const SHELVES = [800, 890, 980, 1070, 1160];
const frameWall = SHELVES.map((y, r) => [160, 250, 340, 430].map((x, k) => (r === 2 && k === 2) ? "" : glasses(x, y, FRAME_COLOURS[(r * 4 + k * 3) % 6], (r + k) % 3)).join("")
  + `<rect x="120" y="${y}" width="390" height="5" fill="#C9D3D8"/>`).join("");
const chartLine = (y, size, text) => `<text x="760" y="${y}" text-anchor="middle" font-family="Source Sans 3, Poppins" font-weight="600" font-size="${size}" letter-spacing="${size * 0.35}" fill="${C.navy}">${text}</text>`;

const SCENE = `
  <rect x="0" y="0" width="1080" height="600" fill="#EEE7DB"/>
  ${[0, 1, 2, 3, 4, 5].map((k) => `<path d="M${k * 216} 0 V600" stroke="${C.line}" stroke-width="3"/>`).join("")}
  ${[150, 300, 450].map((y) => `<path d="M0 ${y} H1080" stroke="${C.line}" stroke-width="3"/>`).join("")}
  <rect x="0" y="600" width="1080" height="56" fill="${C.chestnut}"/>
  <rect x="0" y="656" width="1080" height="904" fill="${C.paper}"/>
  <rect x="0" y="1560" width="1080" height="360" fill="#E6D7BF"/>
  ${[1630, 1720, 1830].map((y) => `<path d="M0 ${y} H1080" stroke="#D8C6A8" stroke-width="3"/>`).join("")}
  <rect x="520" y="150" width="560" height="16" rx="6" fill="${C.navy}"/>
  ${[620, 780].map((x) => `<rect x="${x}" y="166" width="10" height="40" fill="${C.navy}"/><rect x="${x - 18}" y="200" width="46" height="62" rx="10" fill="${C.navy}"/><circle cx="${x + 5}" cy="268" r="16" fill="#FFF6DD"/>`).join("")}
  <rect x="110" y="712" width="410" height="520" rx="6" fill="#E9EEF0" stroke="#C9D3D8" stroke-width="4"/>
  ${frameWall}
  <rect x="620" y="700" width="280" height="320" rx="6" fill="#FFFFFF" stroke="${C.navy}" stroke-width="5"/>
  ${chartLine(800, 86, "E")}${chartLine(870, 46, "FP")}${chartLine(925, 32, "TOZ")}${chartLine(965, 22, "LPED")}
  <text x="760" y="${991}" text-anchor="middle" font-family="Source Sans 3, Poppins" font-weight="600" font-size="15" letter-spacing="6" fill="${C.navy}">P E C<tspan dx="22">D</tspan></text>
  <rect x="596" y="1046" width="368" height="214" rx="6" fill="${C.navy}"/>
  <svg x="604" y="1054" width="352" height="198" overflow="hidden"><rect width="352" height="198" fill="#DCE3E6"/>
    <g id="win"></g><image href="${skyline}" x="-640" y="-40" width="1080" height="249"/></svg>
  <path d="M780 1054 V1252 M604 1150 H956" stroke="${C.navy}" stroke-width="8"/>
  <rect x="140" y="1336" width="780" height="34" rx="6" fill="${C.paper}" stroke="${C.navy}" stroke-width="5"/>
  <rect x="180" y="1370" width="22" height="200" fill="${C.navy}"/><rect x="858" y="1370" width="22" height="200" fill="${C.navy}"/>
  <rect x="808" y="1290" width="12" height="46" fill="${C.chestnut}"/><rect x="784" y="1328" width="60" height="10" rx="4" fill="${C.chestnut}"/>
  <ellipse cx="814" cy="1222" rx="64" ry="84" fill="${C.chestnut}"/>
  <ellipse cx="814" cy="1222" rx="54" ry="74" fill="#DDE6EA"/>
  <clipPath id="mclip"><ellipse cx="814" cy="1222" rx="54" ry="74"/></clipPath>
  <path d="M772 1180 l26 -26 M780 1206 l40 -40" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round" opacity=".7"/>
  <rect x="560" y="1270" width="140" height="66" rx="8" fill="${C.buff}"/><rect x="574" y="1282" width="112" height="10" rx="4" fill="${C.paper}"/>`;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>How many kestrels</title><style>
@font-face{font-family:'DM Serif Display';src:url(${font("dm-serif-display/files/dm-serif-display-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:400;src:url(${font("poppins/files/poppins-latin-400-normal.woff2")})}
@font-face{font-family:Poppins;font-weight:600;src:url(${font("poppins/files/poppins-latin-600-normal.woff2")})}
@font-face{font-family:'Source Sans 3';font-weight:600;src:url(${font("source-sans-3/files/source-sans-3-latin-600-normal.woff2")})}
body{margin:0}p{margin:0}
#f{width:1080px;height:1920px;position:relative;overflow:hidden;background:${C.cream}}
.abs{position:absolute}
.top{left:120px;right:180px;text-align:center}
#end{position:absolute;inset:0;background:${C.cream};opacity:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 180px 0 120px}
#cov{position:absolute;inset:0;background:${C.cream};display:none}
</style></head><body><div id="f">
<svg class="abs" style="left:0;top:0" width="1080" height="1920" id="scene">${SCENE}
  ${BIRDS.map((b, i) => b.mirror ? `<g clip-path="url(#mclip)" opacity=".8">${drawBird(b, i)}</g>` : i === 1 ? "" : drawBird(b, i)).join("")}
</svg>
<p class="abs top" id="h1" style="top:300px;font-family:'DM Serif Display';font-size:84px;line-height:1.05;color:${C.navy}">Can you find<br>all 8 kestrels?</p>
<p class="abs top" id="h2" style="top:490px;font-family:Poppins;font-size:36px;color:${C.slate}">Look closely.</p>
<div id="end">
<img src="${brand("kestrel-lockup-full.svg")}" alt="" style="width:780px;display:block">
<p id="e1" style="font-family:'DM Serif Display';font-size:58px;line-height:1.15;color:${C.navy};margin-top:80px">Every eye care role,<br>one place.</p>
<p id="e2" style="font-family:Poppins;font-weight:600;font-size:40px;line-height:1.45;color:${C.chestnut};margin-top:40px">Opening early 2027. Link in bio</p>
</div>
<div id="cov">
<p class="abs top" style="top:470px;font-family:'DM Serif Display';font-size:112px;line-height:1.05;color:${C.navy}">How many<br>kestrels?</p>
<svg class="abs" style="left:0;top:0" width="1080" height="1920"><g transform="translate(520 1020) scale(0.8) rotate(-14)">${strip(FLY)}</g></svg>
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
// The hovering kestrel lives inside the window, behind the skyline.
el("win").innerHTML = ${JSON.stringify(flyBird({ ...BIRDS[1], x: BIRDS[1].x - 604, y: BIRDS[1].y - 1054 }, 1))};
window.render = (t) => {
  BIRDS.forEach((b, i) => {
    const beat = 2 * Math.PI * (t / FLAP + b.ph), g = el("b" + i);
    if (b.kind === "fly") {
      const w = flyWings(Math.cos(beat));
      el("nw" + i).setAttribute("transform", w.near); el("fw" + i).setAttribute("transform", w.far);
      const x = (i === 1 ? b.x - 604 : b.x) + 6 * Math.sin(2 * Math.PI * t / 7), y = (i === 1 ? b.y - 1054 : b.y) + 8 * b.s * Math.sin(beat + 1.2);
      g.setAttribute("transform", "translate(" + x + " " + y + ")");
    } else {
      // A little bob on every other beat: squash at the feet, then stand tall.
      const k = Math.max(0, Math.sin(beat / 2)) ** 3;
      g.setAttribute("transform", "translate(" + b.x + " " + b.y + ") scale(" + (1 + 0.02 * k) + " " + (1 - 0.05 * k) + ")");
    }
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
