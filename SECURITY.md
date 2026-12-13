# Security Policy

## Architecture & Privacy Design

**Signal 031** (Parts I and II) is a static, client-side Progressive Web App (PWA) published by **ONYX Digital Intelligence**:

- **No Server Uploads:** Audio synthesis, phase cancellation, radix-2 FFT spectrogram rendering (`dsp.js`, `receiver.js`), and Part II's canvas renderer, Web Audio engine, and command parser (`part2.html`) execute locally in the browser. Uploaded WAV files remain on the user's device.
- **Local-Only Storage:** Progress and audio preferences stay strictly on-device in browser `localStorage` under three keys (`onyx.signal031.part1.v1`, `onyx.signal031.lightbelow.v1`, and `031.ii.sound`) and are never transmitted over the network.
- **No External Trackers or CDNs:** Fonts, icons, audio, and scripts are self-hosted in this repository with no third-party analytics, beacons, or external script loads. Static CI checks enforce this on every push.
- **No Runtime Dependencies:** Built in vanilla HTML, CSS, and JavaScript with no third-party npm runtime packages.

## Supported Versions

| Version | Supported |
| --- | --- |
| `main` (Parts I & II) | Yes |

## Reporting a Vulnerability

If you discover a security issue, cross-site scripting vector, command parser injection bug, service worker cache flaw, or audio parser bug, please report it privately rather than opening a public GitHub issue:

- **Contact:** `onyxdigitalintelligence85@protonmail.com`
- **Subject Line:** `[Signal 031 Security] Brief description`

Include steps to reproduce along with your browser and OS version. Initial acknowledgement is typically within 72 hours.
