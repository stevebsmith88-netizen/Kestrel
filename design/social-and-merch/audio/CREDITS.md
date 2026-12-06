# Audio credits

**kestrel-call.wav**: American Kestrel call recorded by Manuel Grosselet, xeno-canto XC610529 (https://xeno-canto.org/610529). Licence as shown on the recording's xeno-canto page, checked by Steve on 29th November 2026. Cut to 0.56 seconds (3 notes), high pass at 900 Hz, short fades, peak at -12 dB.

`add-kestrel-call.mjs` puts it into each Reel at the moment the logo comes in. If a Reel is rebuilt, run it again for that Reel: `node audio/add-kestrel-call.mjs <name>`.

**wheel-tick.wav** and **wheel-ding.wav**: made by Kestrel from simple maths in `make-wheel-sounds.mjs` (6th December 2026), for the spin the wheel Reel. No outside recording, so nothing to credit or licence. The tick is a short click with a woody body (peak -10 dB); the ding is a soft bell (peak -14 dB). The Reel's build places a tick each time a peg passes the pointer and the ding when the wheel settles, then the kestrel call at the logo.
