# Signal 031

An interactive, two-part browser mystery and offline-first Progressive Web App (PWA) set off the coast of Durban, South Africa. Published by **ONYX Digital Intelligence**.

- **Play Online or Install Offline (Part I):** [https://baximus855.github.io/signal-031/](https://baximus855.github.io/signal-031/)
- **Direct Link (Part II: The Light Below):** [https://baximus855.github.io/signal-031/part2.html](https://baximus855.github.io/signal-031/part2.html)
- **Publisher Hub:** [https://onyxdigitalintelligence.netlify.app/](https://onyxdigitalintelligence.netlify.app/)
- **Updates & Audits:** [https://x.com/OnyxAudit](https://x.com/OnyxAudit)

## Part I: Signal 031 (Audio Steganography Receiver)

Every signal in Part I is processed locally in your browser from genuine 16 kHz stereo PCM audio (`dsp.js`) with no server-side uploads:

1. **Receiver (103.1 MHz):** Tune across three coastal transmissions and lock onto the Needle Point Lighthouse call sign (two short notes, one long note).
2. **Tape Deck (+310 ms):** Align the 1996 archive storm track against today's broadcast. Inverting and summing the right channel at +310 ms (4,960 samples at 16 kHz) cancels the identical rain below -40 dBFS.
3. **Signal Analysis:** Switch from waveform to linear spectrogram (1,024-sample Hann window, 10 ms hop, 780 to 5,160 Hz (FFT bins 50–330: 781–5,156 Hz), 41 dB display floor) to read the hidden transmission and its signature.
4. **Signal Studio:** Synthesize your own hidden spectrogram postcards into downloadable 8-second stereo WAV files using an in-browser inverse radix-2 FFT, and decode them back locally on your device.

## Part II: The Light Below (Pixel Adventure & Parser)

Unlocked from Part I's completion screen (and playable standalone at `part2.html`), Part II continues on foot across three rooms: the Breakwater, the Keeper's room, and the Tide cavern.

- **Controls:** Tap scene markers, hold the on-screen direction keys, use keyboard shortcuts (`A`/`D`, `E`, `I`, `/`), or play via the built-in Colossal Cave style text parser (`LOOK`, `READ`, `TAKE`, `USE`, `GO INSIDE`, and classic cave words).
- **Puzzles:** Reverse the lighthouse beacon echo lock, balance 4 litres across 5 L and 3 L rain counterweight tanks, align six of the eight mirrors on the light table, and transmit `Needle-Point.wav` from the cavern terminal.
- **Zero-Dependency Build:** Compiled from `source-part2/` into a single bundled `part2.html` (inlining CSS, JS, and `Breakwater.ttf`) alongside the repo's local `Needle-Point.wav` and `fonts/DMMono_400Regular.ttf`.

## Install on Phone (Offline Play)

Open [https://baximus855.github.io/signal-031/](https://baximus855.github.io/signal-031/) on Android (Brave/Chrome) or iPhone (Safari) and tap **Install app** on the opening screen (or **Add to Home screen** in your browser menu). Both chapters, audio files, fonts, and scripts cache locally for full offline play.

## Local Preview & Build

Serve locally over HTTP (required for Web Audio and Service Worker testing):

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Open `http://127.0.0.1:8080` (Part I) or `http://127.0.0.1:8080/part2.html` (Part II).

To rebuild `part2.html` and run the Part II puzzle test suite after editing files in `source-part2/`:

```bash
python3 source-part2/build.py part2.html
node -e "$(cat source-part2/logic.js source-part2/tests.js)"
```

## License

- Application code, `source-part2/` (including `Breakwater.ttf` generated via `source-part2/make_font.py`), and original audio/visual assets: [MIT License](./LICENSE) (Copyright (c) 2026 Clayton Bax / ONYX Digital Intelligence).
- Bundled third-party typefaces in `fonts/`: SIL Open Font License 1.1 (see individual `*-LICENSE.txt` files).
