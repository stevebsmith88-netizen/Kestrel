// Adds the kestrel call to each Reel at the moment the logo comes in.
// Run from design/social-and-merch: node audio/add-kestrel-call.mjs [name ...]
// The video stream is copied untouched; the call becomes the Reel's own sound,
// so Instagram plays it alongside the music Steve adds when posting.
// Kestrel call: Manuel Grosselet, xeno-canto XC610529 (see audio/CREDITS.md).
import { execFileSync } from "node:child_process";
import { renameSync } from "node:fs";

// Seconds into each Reel when the logo appears.
// Only Reels built from 29th November 2026 onward: Steve added the call by
// hand to every Reel made before then, so those files stay silent here.
export const LOGO = {
  "ironic-reel": 29.26, "buble-reel": 26.84, "photograph-reel": 23.2, "heart-of-gold-reel": 28.6, "snowman-reel": 27.11, "working-man-reel": 24.4, "taxi-reel": 12.8, "heart-go-on-reel": 30.6, "like-a-bird-reel": 13.6, "200-chart-reel": 23.92, "bingo-reel": 18.0, "drop-reel": 15.79, "cornhole-reel": 16.96, "scratch-reel": 21.08, "slots-reel": 21.44, "claw-reel": 20.67, "whack-reel": 21.0,
};

const DIR = "instagram-guides";
const CALL = "audio/kestrel-call.wav";
const only = process.argv.slice(2);
for (const [name, at] of Object.entries(LOGO)) {
  if (only.length && !only.includes(name)) continue;
  const src = `${DIR}/${name}.mp4`, tmp = `${DIR}/${name}.tmp.mp4`;
  const ms = Math.round(at * 1000);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", src, "-i", CALL,
    "-filter_complex", `[1:a]aformat=sample_rates=44100:channel_layouts=stereo,adelay=${ms}|${ms},apad[a]`,
    "-map", "0:v:0", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "128k",
    "-shortest", "-movflags", "+faststart", tmp]);
  renameSync(tmp, src);
  console.log(`${name}: call at ${at}s`);
}
