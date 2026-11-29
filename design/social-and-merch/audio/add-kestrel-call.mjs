// Adds the kestrel call to each Reel at the moment the logo comes in.
// Run from design/social-and-merch: node audio/add-kestrel-call.mjs [name ...]
// The video stream is copied untouched; the call becomes the Reel's own sound,
// so Instagram plays it alongside the music Steve adds when posting.
// Kestrel call: Manuel Grosselet, xeno-canto XC610529 (see audio/CREDITS.md).
import { execFileSync } from "node:child_process";
import { renameSync } from "node:fs";

// Seconds into each Reel when the logo appears (from the build scripts where
// they say, otherwise measured from the video and brought 0.3 s earlier).
export const LOGO = {
  "questions-reel": 19.2, "guess-the-pay-1": 16.1, "guess-the-pay-2": 16.1,
  "guess-the-pay-3": 16.1, "guess-the-pay-4": 16.1, "makeover-reel": 22.0,
  "rules-reel": 19.4, "phrases-reel": 21.6, "myth-fact-reel": 20.7,
  "ways-in-reel": 18.2, "law-reel": 15.2, "pretesting-reel": 22.8,
  "new-od-reel": 20.8, "follow-feather-reel": 17.6, "find-us-reel": 8.2,
  "12-days-reel": 16.7, "wonderful-reel": 18.5, "last-christmas-reel": 16.55,
  "your-job-reel": 13.6, "christmas-reel": 14.2, "licence-reel": 15.71,
  "new-year-reel": 10.49, "complicated-reel": 24.0, "bottom-reel": 19.93,
  "100-thanks-reel": 10.8,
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
