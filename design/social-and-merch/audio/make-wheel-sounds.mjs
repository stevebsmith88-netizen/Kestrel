// Makes the prize wheel's sounds for the spin the wheel Reel (Steve, 6th December 2026), made here from simple maths so there is
// no licence to check: wheel-tick.wav (the pointer's flapper hitting a peg: a short click with a woody body) and wheel-ding.wav
// (a soft bell for when the wheel settles). Also wheel-demo.wav, a 7 second spin that slows down, to hear them together (not kept).
// Run from design/social-and-merch: node audio/make-wheel-sounds.mjs
import { writeFileSync } from "node:fs";

const SR = 44100;
const wav = (file, samples) => {
  const n = samples.length, buf = Buffer.alloc(44 + n * 2);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write("WAVE", 8); buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, samples[i])) * 32767), 44 + i * 2);
  writeFileSync(file, buf);
};
// A fixed seed so the files come out the same every time.
let seed = 7; const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

// The tick: a 3 ms burst of bright noise, a plastic "tk" at 2.4 kHz and a woody body at 620 Hz, all gone within 40 ms.
const tick = new Float32Array(Math.round(SR * 0.05));
let lp = 0;
for (let i = 0; i < tick.length; i++) {
  const t = i / SR;
  const noise = rand(); lp += 0.35 * (noise - lp); const bright = noise - lp; // high passed noise
  tick[i] = 0.55 * bright * Math.exp(-t / 0.0012) + 0.45 * Math.sin(2 * Math.PI * 2400 * t) * Math.exp(-t / 0.006) + 0.5 * Math.sin(2 * Math.PI * 620 * t) * Math.exp(-t / 0.012);
}
// The ding: a soft bell (a fundamental with 2 inharmonic partials), slow fade, gentle attack so it is not harsh.
const ding = new Float32Array(Math.round(SR * 1.8));
for (let i = 0; i < ding.length; i++) {
  const t = i / SR, att = Math.min(1, t / 0.004);
  ding[i] = att * (0.5 * Math.sin(2 * Math.PI * 1320 * t) * Math.exp(-t / 0.55) + 0.22 * Math.sin(2 * Math.PI * 3560 * t) * Math.exp(-t / 0.2) + 0.12 * Math.sin(2 * Math.PI * 5210 * t) * Math.exp(-t / 0.09));
}
const peak = (a, db) => { const m = a.reduce((x, y) => Math.max(x, Math.abs(y)), 0), g = Math.pow(10, db / 20) / m; return a.map((v) => v * g); };
const TICK = peak(tick, -10), DING = peak(ding, -14);
wav("audio/wheel-tick.wav", TICK);
wav("audio/wheel-ding.wav", DING);

// The demo: a wheel with 24 pegs, spun at 2 turns a second, slowing evenly to a stop over 6 seconds, then the ding.
const demo = new Float32Array(SR * 8);
const add = (src, at, gain = 1) => { const s = Math.round(at * SR); for (let i = 0; i < src.length && s + i < demo.length; i++) demo[s + i] += gain * src[i]; };
const PEGS = 24, W0 = 2, STOP = 6; // turns a second, seconds to stop
const turns = (t) => W0 * (t - (t * t) / (2 * STOP)); // even slow down
let last = 0;
for (let t = 0; t < STOP; t += 1 / SR) { const k = Math.floor(turns(t) * PEGS); if (k > last) { last = k; add(TICK, t, 0.9 + 0.1 * Math.random()); } }
add(DING, STOP + 0.15);
wav("audio/wheel-demo.wav", demo);
console.log("Made audio/wheel-tick.wav, audio/wheel-ding.wav and audio/wheel-demo.wav");
