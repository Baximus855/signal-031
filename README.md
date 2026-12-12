# Signal 031

An interactive browser-based radio mystery and real-time audio steganography PWA set off the coast of Durban, South Africa. Published by **ONYX Digital Intelligence**.

## How It Works

Every signal in the app is processed directly in the browser from genuine 16 kHz stereo PCM audio (`dsp.js`):

1. **Receiver (`103.1 MHz`)**: Tune across three coastal transmissions and lock onto the Needle Point lighthouse call sign (two short notes, one long note).
2. **Tape Desk (`+310 ms`)**: Align the 1996 archive storm track against today's broadcast. Inverting and summing the right channel at `+310 ms` (4,960 samples at 16 kHz) cancels the identical rain below `-40 dBFS`.
3. **Signal Analysis**: Switch from waveform to linear spectrogram (1,024-sample Hann window, 10 ms hop, 780 to 5,160 Hz, 41 dB display floor) to read the hidden transmission and its signature.
4. **Signal Studio**: Synthesize your own hidden spectrogram postcards into downloadable 8-second stereo WAV files using an in-browser inverse radix-2 FFT, and decode them back locally on your device.

## Deployment

All asset, manifest, and service-worker paths are relative, so the exact same directory runs cleanly in both locations:

- **Standalone repository**: Enable GitHub Pages on the `main` branch (root `/`) or deploy directly to Netlify.
- **Subfolder under an existing site**: Drop the folder into a subdirectory such as `/signal-031/` on your static host (e.g. `https://onyxdigitalintelligence.netlify.app/signal-031/`).

## Local Preview

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080` in your browser. Everything runs offline once the service worker caches the assets.
