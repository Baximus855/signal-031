# Signal 031

An interactive browser-based radio mystery and real-time audio steganography Progressive Web App (PWA) set off the coast of Durban, South Africa. Published by **ONYX Digital Intelligence**.

- **Play Online or Install Offline:** [https://baximus855.github.io/signal-031/](https://baximus855.github.io/signal-031/)
- **Publisher Hub:** [https://onyxdigitalintelligence.netlify.app/](https://onyxdigitalintelligence.netlify.app/)
- **Updates & Audits:** [https://x.com/OnyxAudit](https://x.com/OnyxAudit)

## How It Works

Every signal in the app is processed locally in your browser from genuine 16 kHz stereo PCM audio (dsp.js) with no server-side audio uploads:

1. **Receiver (103.1 MHz)**: Tune across three coastal transmissions and lock onto the Needle Point lighthouse call sign (two short notes, one long note).
2. **Tape Desk (+310 ms)**: Align the 1996 archive storm track against today's broadcast. Inverting and summing the right channel at +310 ms (4,960 samples at 16 kHz) cancels the identical rain below -40 dBFS.
3. **Signal Analysis**: Switch from waveform to linear spectrogram (1,024-sample Hann window, 10 ms hop, 780 to 5,160 Hz, 41 dB display floor) to read the hidden transmission and its signature.
4. **Signal Studio**: Synthesize your own hidden spectrogram postcards into downloadable 8-second stereo WAV files using an in-browser inverse radix-2 FFT, and decode them back locally on your device.

## Install on Phone (Offline Play)

Open [https://baximus855.github.io/signal-031/](https://baximus855.github.io/signal-031/) on Android (Brave/Chrome) or iPhone (Safari) and tap **Install app** on the opening screen (or **Add to Home Screen** in your browser menu). All audio, fonts, and DSP scripts cache locally for full offline play.

## Local Preview

    python3 -m http.server 8080

Open http://localhost:8080 in your browser.

## License

- Application code and original audio/visual assets: [MIT License](./LICENSE) (Copyright (c) 2026 Clayton Bax / ONYX Digital Intelligence).
- Bundled typefaces in fonts/: SIL Open Font License 1.1 (see individual *-LICENSE.txt files).
